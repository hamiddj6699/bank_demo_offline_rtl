from flask import Flask, request, jsonify, render_template
    from flask_sqlalchemy import SQLAlchemy
    from flask_cors import CORS
    from flask_limiter import Limiter
    from flask_limiter.util import get_remote_address
    import datetime
    import hashlib
    import jwt
    import redis
    import requests
    import logging
    from celery import Celery
    import os
    from dotenv import load_dotenv

    # Load environment variables
    load_dotenv()

    app = Flask(__name__)
    app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'your-secret-key-here')
    app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', 'postgresql://postgres:password@db:5432/banking_app')
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

    # Initialize extensions
    db = SQLAlchemy(app)
    CORS(app)

    # Rate limiting
    limiter = Limiter(
    app=app,
    key_func=get_remote_address,
    default_limits=["200 per day", "50 per hour"]
    )

    # Redis for caching and session management
    redis_client = redis.Redis(
    host=os.getenv('REDIS_HOST', 'redis'),
    port=6379,
    decode_responses=True
    )

    # Celery for background tasks
    celery = Celery('banking_app', broker=os.getenv('REDIS_URL', 'redis://redis:6379/0'))

    # Logging configuration
    logging.basicConfig(level=logging.INFO)
    logger = logging.getLogger(__name__)

    # Database Models
    class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(256), nullable=False)
    phone = db.Column(db.String(20))
    created_at = db.Column(db.DateTime, default=datetime.datetime.utcnow)
    is_active = db.Column(db.Boolean, default=True)
    two_factor_enabled = db.Column(db.Boolean, default=False)
    security_level = db.Column(db.String(20), default='standard')

    class BankAccount(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    account_number = db.Column(db.String(26), unique=True, nullable=False)
    bank_name = db.Column(db.String(100), nullable=False)
    account_type = db.Column(db.String(50), default='checking')
    balance = db.Column(db.Numeric(15, 2), default=0)
    currency = db.Column(db.String(3), default='IRR')
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.datetime.utcnow)

    class BankCard(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    card_number = db.Column(db.String(16), nullable=False)
    masked_number = db.Column(db.String(19), nullable=False)
    expiry_date = db.Column(db.String(5), nullable=False)
    cvv_hash = db.Column(db.String(256), nullable=False)
    bank_name = db.Column(db.String(100), nullable=False)
    card_type = db.Column(db.String(20), default='debit')
    daily_limit = db.Column(db.Numeric(15, 2), default=10000000)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.datetime.utcnow)

    class Transfer(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    source_card_id = db.Column(db.Integer, db.ForeignKey('bank_card.id'), nullable=False)
    destination_card = db.Column(db.String(19), nullable=False)
    destination_bank = db.Column(db.String(100), nullable=False)
    amount = db.Column(db.Numeric(15, 2), nullable=False)
    transfer_type = db.Column(db.String(20), nullable=False) # card2card, paya, satna
    status = db.Column(db.String(20), default='pending')
    reference_id = db.Column(db.String(100), unique=True)
    auto_refund_time = db.Column(db.Integer, default=30) # minutes
    refund_scheduled_at = db.Column(db.DateTime)
    is_refunded = db.Column(db.Boolean, default=False)
    refund_amount = db.Column(db.Numeric(15, 2))
    created_at = db.Column(db.DateTime, default=datetime.datetime.utcnow)
    completed_at = db.Column(db.DateTime)
    refunded_at = db.Column(db.DateTime)

    class RefundLog(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    transfer_id = db.Column(db.Integer, db.ForeignKey('transfer.id'), nullable=False)
    refund_type = db.Column(db.String(20), nullable=False) # auto, manual, scheduled
    amount = db.Column(db.Numeric(15, 2), nullable=False)
    status = db.Column(db.String(20), default='pending')
    reference_id = db.Column(db.String(100), unique=True)
    created_at = db.Column(db.DateTime, default=datetime.datetime.utcnow)
    completed_at = db.Column(db.DateTime)

    # Security and Utility Functions
    def hash_password(password):
    return hashlib.sha256(password.encode()).hexdigest()

    def verify_password(password, password_hash):
    return hash_password(password) == password_hash

    def generate_reference_id():
    import uuid
    return str(uuid.uuid4()).replace('-', '')[:16]

    def create_jwt_token(user_id):
    payload = {
    'user_id': user_id,
    'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24)
    }
    return jwt.encode(payload, app.config['SECRET_KEY'], algorithm='HS256')

    def verify_jwt_token(token):
    try:
    payload = jwt.decode(token, app.config['SECRET_KEY'], algorithms=['HS256'])
    return payload['user_id']
    except jwt.ExpiredSignatureError:
    return None
    except jwt.InvalidTokenError:
    return None

    # Authentication decorator
    def require_auth(f):
    def decorated_function(*args, **kwargs):
    token = request.headers.get('Authorization')
    if not token:
    return jsonify({'error': 'No token provided'}), 401

    token = token.replace('Bearer ', '')
    user_id = verify_jwt_token(token)
    if not user_id:
    return jsonify({'error': 'Invalid token'}), 401

    return f(user_id, *args, **kwargs)
    return decorated_function

    # API Routes
    @app.route('/api/health', methods=['GET'])
    def health_check():
    return jsonify({
    'status': 'healthy',
    'timestamp': datetime.datetime.utcnow().isoformat(),
    'version': '1.0.0'
    })

    @app.route('/api/auth/register', methods=['POST'])
    @limiter.limit("5 per minute")
    def register():
    data = request.get_json()

    if not all(key in data for key in ['username', 'email', 'password']):
    return jsonify({'error': 'Missing required fields'}), 400

    if User.query.filter_by(username=data['username']).first():
    return jsonify({'error': 'Username already exists'}), 409

    if User.query.filter_by(email=data['email']).first():
    return jsonify({'error': 'Email already exists'}), 409

    user = User(
    username=data['username'],
    email=data['email'],
    password_hash=hash_password(data['password']),
    phone=data.get('phone')
    )

    db.session.add(user)
    db.session.commit()

    token = create_jwt_token(user.id)

    return jsonify({
    'message': 'User registered successfully',
    'token': token,
    'user_id': user.id
    }), 201

    @app.route('/api/auth/login', methods=['POST'])
    @limiter.limit("10 per minute")
    def login():
    data = request.get_json()

    if not all(key in data for key in ['username', 'password']):
    return jsonify({'error': 'Missing required fields'}), 400

    user = User.query.filter_by(username=data['username']).first()

    if not user or not verify_password(data['password'], user.password_hash):
    return jsonify({'error': 'Invalid credentials'}), 401

    if not user.is_active:
    return jsonify({'error': 'Account is deactivated'}), 403

    token = create_jwt_token(user.id)

    return jsonify({
    'message': 'Login successful',
    'token': token,
    'user_id': user.id
    })

    @app.route('/api/cards', methods=['GET'])
    @require_auth
    def get_cards(user_id):
    cards = BankCard.query.filter_by(user_id=user_id, is_active=True).all()

    return jsonify({
    'cards': [{
    'id': card.id,
    'masked_number': card.masked_number,
    'bank_name': card.bank_name,
    'card_type': card.card_type,
    'daily_limit': float(card.daily_limit),
    'is_active': card.is_active
    } for card in cards]
    })

    @app.route('/api/transfer', methods=['POST'])
    @require_auth
    @limiter.limit("20 per hour")
    def create_transfer(user_id):
    data = request.get_json()

    if not all(key in data for key in ['source_card_id', 'destination_card', 'amount', 'transfer_type']):
    return jsonify({'error': 'Missing required fields'}), 400

    # Validate source card
    source_card = BankCard.query.filter_by(id=data['source_card_id'], user_id=user_id, is_active=True).first()
    if not source_card:
    return jsonify({'error': 'Invalid source card'}), 400

    # Validate amount
    try:
    amount = float(data['amount'])
    if amount <= 0: return jsonify({'error': 'Invalid amount' }), 400 except ValueError: return jsonify({'error': 'Invalid amount format' }), 400 # Check daily limit daily_transfers=Transfer.query.filter_by( source_card_id=source_card.id, created_at>=datetime.datetime.utcnow().date()
        ).all()

        daily_total = sum(float(t.amount) for t in daily_transfers)
        if daily_total + amount > float(source_card.daily_limit):
        return jsonify({'error': 'Daily limit exceeded'}), 400

        # Create transfer
        transfer = Transfer(
        user_id=user_id,
        source_card_id=source_card.id,
        destination_card=data['destination_card'],
        destination_bank=data.get('destination_bank', 'Unknown'),
        amount=amount,
        transfer_type=data['transfer_type'],
        reference_id=generate_reference_id(),
        auto_refund_time=data.get('auto_refund_time', 30)
        )

        # Calculate refund time
        refund_time = data.get('auto_refund_time', 30)
        transfer.refund_scheduled_at = datetime.datetime.utcnow() + datetime.timedelta(minutes=refund_time)

        db.session.add(transfer)
        db.session.commit()

        # Schedule auto refund
        schedule_auto_refund.delay(transfer.id, refund_time)

        logger.info(f"Transfer created: {transfer.reference_id} for amount {amount}")

        return jsonify({
        'message': 'Transfer created successfully',
        'transfer_id': transfer.id,
        'reference_id': transfer.reference_id,
        'refund_scheduled_at': transfer.refund_scheduled_at.isoformat(),
        'auto_refund_time': refund_time
        }), 201

        @app.route('/api/transfer/<int:transfer_id>/refund', methods=['POST'])
            @require_auth
            @limiter.limit("30 per hour")
            def manual_refund(user_id, transfer_id):
            transfer = Transfer.query.filter_by(id=transfer_id, user_id=user_id).first()

            if not transfer:
            return jsonify({'error': 'Transfer not found'}), 404

            if transfer.is_refunded:
            return jsonify({'error': 'Transfer already refunded'}), 400

            if transfer.status != 'completed':
            return jsonify({'error': 'Transfer not completed'}), 400

            # Process refund
            refund_amount = float(transfer.amount)
            transfer.is_refunded = True
            transfer.refund_amount = refund_amount
            transfer.refunded_at = datetime.datetime.utcnow()

            # Create refund log
            refund_log = RefundLog(
            transfer_id=transfer.id,
            refund_type='manual',
            amount=refund_amount,
            status='completed',
            reference_id=generate_reference_id(),
            completed_at=datetime.datetime.utcnow()
            )

            db.session.add(refund_log)
            db.session.commit()

            logger.info(f"Manual refund processed: {refund_log.reference_id} for transfer {transfer.reference_id}")

            return jsonify({
            'message': 'Refund processed successfully',
            'refund_id': refund_log.id,
            'refund_reference_id': refund_log.reference_id,
            'amount': refund_amount
            })

            @app.route('/api/transfer/<int:transfer_id>/cancel-refund', methods=['POST'])
                @require_auth
                def cancel_auto_refund(user_id, transfer_id):
                transfer = Transfer.query.filter_by(id=transfer_id, user_id=user_id).first()

                if not transfer:
                return jsonify({'error': 'Transfer not found'}), 404

                if transfer.is_refunded:
                return jsonify({'error': 'Transfer already refunded'}), 400

                # Cancel auto refund by updating scheduled time
                transfer.refund_scheduled_at = None
                db.session.commit()

                logger.info(f"Auto refund cancelled for transfer: {transfer.reference_id}")

                return jsonify({
                'message': 'Auto refund cancelled successfully',
                'transfer_id': transfer.id
                })

                @app.route('/api/transfers', methods=['GET'])
                @require_auth
                def get_transfers(user_id):
                transfers = Transfer.query.filter_by(user_id=user_id).order_by(Transfer.created_at.desc()).all()

                return jsonify({
                'transfers': [{
                'id': t.id,
                'destination_card': t.destination_card,
                'amount': float(t.amount),
                'transfer_type': t.transfer_type,
                'status': t.status,
                'reference_id': t.reference_id,
                'auto_refund_time': t.auto_refund_time,
                'refund_scheduled_at': t.refund_scheduled_at.isoformat() if t.refund_scheduled_at else None,
                'is_refunded': t.is_refunded,
                'created_at': t.created_at.isoformat()
                } for t in transfers]
                })

                # Celery Tasks
                @celery.task
                def schedule_auto_refund(transfer_id, refund_time_minutes):
                """Schedule auto refund for a transfer"""
                import time

                # Wait for the specified time
                time.sleep(refund_time_minutes * 60)

                # Process auto refund
                process_auto_refund.delay(transfer_id)

                @celery.task
                def process_auto_refund(transfer_id):
                """Process automatic refund for a transfer"""
                transfer = Transfer.query.get(transfer_id)

                if not transfer or transfer.is_refunded:
                return

                # Process refund
                refund_amount = float(transfer.amount)
                transfer.is_refunded = True
                transfer.refund_amount = refund_amount
                transfer.refunded_at = datetime.datetime.utcnow()

                # Create refund log
                refund_log = RefundLog(
                transfer_id=transfer.id,
                refund_type='auto',
                amount=refund_amount,
                status='completed',
                reference_id=generate_reference_id(),
                completed_at=datetime.datetime.utcnow()
                )

                db.session.add(refund_log)
                db.session.commit()

                logger.info(f"Auto refund processed: {refund_log.reference_id} for transfer {transfer.reference_id}")

                # Error handlers
                @app.errorhandler(404)
                def not_found(error):
                return jsonify({'error': 'Resource not found'}), 404

                @app.errorhandler(500)
                def internal_error(error):
                db.session.rollback()
                logger.error(f"Internal server error: {error}")
                return jsonify({'error': 'Internal server error'}), 500

                @app.errorhandler(429)
                def ratelimit_handler(error):
                return jsonify({'error': 'Rate limit exceeded'}), 429

                if __name__ == '__main__':
                with app.app_context():
                db.create_all()

                app.run(host='0.0.0.0', port=5000, debug=False)