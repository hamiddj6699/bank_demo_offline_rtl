#!/bin/bash

# 🏦 برنامه بانکی هوشمند - نصب خودکار
# Smart Banking App - Auto Installer

set -e

# رنگ‌ه؄1�7 برای خروجی زیبا
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# تابع نمایش پیام
print_message() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_success() {
    echo -e "${CYAN}[SUCCESS]${NC} $1"
}

print_header() {
    echo -e "${PURPLE}================================${NC}"
    echo -e "${PURPLE}  $1${NC}"
    echo -e "${PURPLE}================================${NC}"
}

# بررسی سیستم عامل
check_os() {
    print_header "بررسی سیستم عامل"
    
    if [[ "$OSTYPE" == "linux-gnu"* ]]; then
        OS="linux"
        print_message "سیستم عامل: Linux"
    elif [[ "$OSTYPE" == "darwin"* ]]; then
        OS="macos"
        print_message "سیستم عامل: macOS"
    elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]]; then
        OS="windows"
        print_message "سیستم عامل: Windows"
    else
        print_error "سیستم عامل پشتیبانی نمی‌شو؄1�7"
        exit 1
    fi
}

# بررسی پیش‌نیازه؄1�7
check_prerequisites() {
    print_header "بررسی پیش‌نیازه؄1�7"
    
    # بررسی Docker
    if command -v docker &> /dev/null; then
        DOCKER_VERSION=$(docker --version)
        print_message "Docker: $DOCKER_VERSION"
    else
        print_error "Docker نصب نیست. لطفاً ابتدا Docker را نصب کنید."
        exit 1
    fi
    
    # بررسی Docker Compose
    if command -v docker-compose &> /dev/null; then
        COMPOSE_VERSION=$(docker-compose --version)
        print_message "Docker Compose: $COMPOSE_VERSION"
    else
        print_error "Docker Compose نصب نیست. لطفاً ابتدا Docker Compose را نصب کنید."
        exit 1
    fi
    
    # بررسی Git
    if command -v git &> /dev/null; then
        GIT_VERSION=$(git --version)
        print_message "Git: $GIT_VERSION"
    else
        print_error "Git نصب نیست. لطفاً ابتدا Git را نصب کنید."
        exit 1
    fi
    
    # بررسی curl
    if command -v curl &> /dev/null; then
        print_message "curl: موجود"
    else
        print_error "curl نصب نیست. لطفاً ابتدا curl را نصب کنید."
        exit 1
    fi
}

# ایجاد دایرکتوری‌هاۄ1�7 مورد نیاز
create_directories() {
    print_header "ایجاد دایرکتوری‌هاۄ1�7 مورد نیاز"
    
    DIRS=(
        "/opt/banking-app"
        "/opt/banking-app/postgres-data"
        "/opt/banking-app/redis-master-data"
        "/opt/banking-app/redis-replica-data"
        "/opt/banking-app/prometheus-data"
        "/opt/banking-app/grafana-data"
        "/opt/banking-app/elasticsearch-data"
        "/opt/banking-app/logs"
        "/opt/banking-app/backups"
    )
    
    for dir in "${DIRS[@]}"; do
        if [ ! -d "$dir" ]; then
            sudo mkdir -p "$dir"
            sudo chown $USER:$USER "$dir"
            print_message "دایرکتوری ایجاد شد: $dir"
        else
            print_message "دایرکتوری موجود است: $dir"
        fi
    done
}

# دانلود پروژه
download_project() {
    print_header "دانلود پروژه"
    
    if [ -d "smart-banking-app" ]; then
        print_warning "پروژه قبلاً دانلود شده است. به‌روزرسانۄ1�7..."
        cd smart-banking-app
        git pull origin main
    else
        print_message "دانلود پروژه از GitHub..."
        git clone https://github.com/your-username/smart-banking-app.git
        cd smart-banking-app
    fi
    
    print_success "پروژه دانلود شد"
}

# ایجاد فایل‌هاۄ1�7 محیطی
create_env_files() {
    print_header "ایجاد فایل‌هاۄ1�7 محیطی"
    
    # تولید کلیدهای امنیتی
    SECRET_KEY=$(openssl rand -hex 32)
    JWT_SECRET=$(openssl rand -hex 32)
    REDIS_PASSWORD=$(openssl rand -hex 16)
    POSTGRES_PASSWORD=$(openssl rand -hex 16)
    GRAFANA_PASSWORD=$(openssl rand -hex 16)
    
    # فایل .env برای توسعه
    cat > .env << EOF
# Database Configuration
DATABASE_URL=postgresql://postgres:${POSTGRES_PASSWORD}@db:5432/banking_app
POSTGRES_DB=banking_app
POSTGRES_USER=postgres
POSTGRES_PASSWORD=${POSTGRES_PASSWORD}

# Redis Configuration
REDIS_URL=redis://:${REDIS_PASSWORD}@redis:6379/0
REDIS_PASSWORD=${REDIS_PASSWORD}

# Security
SECRET_KEY=${SECRET_KEY}
JWT_SECRET=${JWT_SECRET}

# Application Settings
FLASK_ENV=development
DEBUG=True
LOG_LEVEL=INFO

# Rate Limiting
RATELIMIT_STORAGE_URL=redis://:${REDIS_PASSWORD}@redis:6379/0

# Monitoring
GRAFANA_PASSWORD=${GRAFANA_PASSWORD}
EOF

    # فایل .env.prod برای تولید
    cat > .env.prod << EOF
# Database Configuration
DATABASE_URL=postgresql://postgres:${POSTGRES_PASSWORD}@db:5432/banking_app
POSTGRES_DB=banking_app
POSTGRES_USER=postgres
POSTGRES_PASSWORD=${POSTGRES_PASSWORD}

# Redis Configuration
REDIS_URL=redis://:${REDIS_PASSWORD}@redis-master:6379/0
REDIS_PASSWORD=${REDIS_PASSWORD}

# Security
SECRET_KEY=${SECRET_KEY}
JWT_SECRET=${JWT_SECRET}

# Application Settings
FLASK_ENV=production
DEBUG=False
LOG_LEVEL=INFO

# Rate Limiting
RATELIMITE_STORAGE_URL=redis://:${REDIS_PASSWORD}@redis-master:6379/0

# Monitoring
GRAFANA_PASSWORD=${GRAFANA_PASSWORD}

# Scaling
APP_REPLICAS=3
FRONTEND_REPLICAS=2
CELERY_WORKERS=4
CELERY_MAX_TASKS_PER_CHILD=1000

# External Services
SENTRY_DSN=
REACT_APP_API_URL=https://your-domain.com/api
EOF

    print_success "فایل‌هاۄ1�7 محیطی ایجاد شدند"
}

# نصب Docker Compose
install_docker_compose() {
    print_header "نصب Docker Compose"
    
    if ! command -v docker-compose &> /dev/null; then
        print_message "نصب Docker Compose..."
        
        if [[ "$OS" == "linux" ]]; then
            sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
            sudo chmod +x /usr/local/bin/docker-compose
        elif [[ "$OS" == "macos" ]]; then
            brew install docker-compose
        fi
        
        print_success "Docker Compose نصب شد"
    else
        print_message "Docker Compose قبلاً نصب است"
    fi
}

# ساخت و اجرای کانتینرها
build_and_run() {
    print_header "ساخت و اجرای کانتینرها"
    
    print_message "ساخت کانتینرها..."
    docker-compose build
    
    print_message "اجرای کانتینرها..."
    docker-compose up -d
    
    print_success "کانتینرها با موفقیت اجرا شدند"
}

# انتظار برای آماده شدن سرویس‌ه؄1�7
wait_for_services() {
    print_header "انتظار برای آماده شدن سرویس‌ه؄1�7"
    
    print_message "انتظار برای پایگاه داده..."
    until docker-compose exec -T db pg_isready -U postgres; do
        sleep 2
    done
    
    print_message "انتظار برای Redis..."
    until docker-compose exec -T redis redis-cli ping; do
        sleep 2
    done
    
    print_message "انتظار برای برنامه اصلی..."
    until curl -f http://localhost:5000/api/health; do
        sleep 5
    done
    
    print_message "انتظار برای فرانت‌ان؄1�7..."
    until curl -f http://localhost:3000; do
        sleep 5
    done
    
    print_success "تمام سرویس‌ه؄1�7 آماده هستند"
}

# ایجاد کاربر اولیه
create_initial_user() {
    print_header "ایجاد کاربر اولیه"
    
    print_message "ایجاد کاربر ادمین..."
    
    # این بخش باید با API برنامه انجام شود
    # فعلاً یک پیام نمایش می‌دهیل1�7
    print_warning "لطفاً کاربر اولیه را از طریق رابط کاربری ایجاد کنید"
    print_message "آدرس: http://localhost:3000/register"
}

# نمایش اطلاعات نصب
show_installation_info() {
    print_header "اطلاعات نصب"
    
    echo -e "${CYAN}🎉 نصب با موفقیت تکمیل شد!${NC}"
    echo ""
    echo -e "${BLUE}📱 دسترسی‌ه؄1�7:${NC}"
    echo -e "   Frontend: ${GREEN}http://localhost:3000${NC}"
    echo -e "   Backend API: ${GREEN}http://localhost:5000${NC}"
    echo -e "   Grafana: ${GREEN}http://localhost:3000${NC}"
    echo -e "   Prometheus: ${GREEN}http://localhost:9090${NC}"
    echo -e "   Kibana: ${GREEN}http://localhost:5601${NC}"
    echo ""
    echo -e "${BLUE}🔑 اطلاعات ورود:${NC}"
    echo -e "   Grafana: admin / ${GRAFANA_PASSWORD}"
    echo ""
    echo -e "${BLUE}📁 دایرکتوری‌ه؄1�7:${NC}"
    echo -e "   برنامه: ${GREEN}/opt/banking-app${NC}"
    echo -e "   لاگ‌ه؄1�7: ${GREEN}/opt/banking-app/logs${NC}"
    echo -e "   پشتیبان‌ه؄1�7: ${GREEN}/opt/banking-app/backups${NC}"
    echo ""
    echo -e "${BLUE}🚀 دستورات مفید:${NC}"
    echo -e "   مشاهده لاگ‌ه؄1�7: ${GREEN}docker-compose logs -f${NC}"
    echo -e "   توقف برنامه: ${GREEN}docker-compose down${NC}"
    echo -e "   راه‌اندازۄ1�7 مجدد: ${GREEN}docker-compose restart${NC}"
    echo -e "   به‌روزرسانۄ1�7: ${GREEN}git pull && docker-compose up -d --build${NC}"
    echo ""
    echo -e "${YELLOW}⚠️  نکات مهم:${NC}"
    echo -e "   1. فایل‌هاۄ1�7 .env را در جای امنی نگهداری کنید"
    echo -e "   2. رمزهای عبور را تغییر دهید"
    echo -e "   3. فایروال را برای پورت‌هاۄ1�7 مورد نیاز باز کنید"
    echo -e "   4. پشتیبان‌گیرۄ1�7 منظم انجام دهید"
    echo ""
    echo -e "${GREEN}🎯 برای شروع:${NC}"
    echo -e "   http://localhost:3000 را در مرورگر باز کنید"
}

# تابع اصلی
main() {
    print_header "🏦 برنامه بانکی هوشمند - نصب خودکار"
    
    print_message "شروع فرآیند نصب..."
    
    # بررسی‌هاۄ1�7 اولیه
    check_os
    check_prerequisites
    
    # نصب
    install_docker_compose
    create_directories
    download_project
    create_env_files
    build_and_run
    wait_for_services
    create_initial_user
    
    # نمایش اطلاعات نهایی
    show_installation_info
    
    print_success "نصب با موفقیت تکمیل شد!"
}

# اجرای تابع اصلی
main "$@"