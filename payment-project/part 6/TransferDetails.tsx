import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Chip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Avatar,
  useTheme,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Close,
  CreditCard,
  Payment,
  Timer,
  Security,
  CheckCircle,
  Warning,
  Error,
  Receipt,
  Download,
  Print,
  Share,
  QrCode,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { QRCode } from 'react-qr-code';

interface TransferDetailsProps {
  open: boolean;
  onClose: () => void;
  transfer: any;
}

export const TransferDetails: React.FC<TransferDetailsProps> = ({
  open,
  onClose,
  transfer,
}) => {
  const theme = useTheme();

  if (!transfer) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'success';
      case 'pending': return 'warning';
      case 'failed': return 'error';
      case 'refunded': return 'info';
      default: return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle />;
      case 'pending': return <Timer />;
      case 'failed': return <Error />;
      case 'refunded': return <Receipt />;
      default: return <Warning />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'completed': return 'تکمیل شده';
      case 'pending': return 'در انتظار';
      case 'failed': return 'ناموفق';
      case 'refunded': return 'بازگشت شده';
      default: return 'نامشخص';
    }
  };

  const getTransferTypeLabel = (type: string) => {
    switch (type) {
      case 'card2card': return 'کارت به کارت';
      case 'paya': return 'پایا';
      case 'satna': return 'ساتنا';
      default: return type;
    }
  };

  const handleDownloadReceipt = () => {
    const receipt = `
      رسید انتقال وجه
      شماره مرجع: ${transfer.reference_id}
      مبلغ: ${formatCurrency(transfer.amount)}
      کارت مقصد: ${transfer.destination_card}
      نوع انتقال: ${getTransferTypeLabel(transfer.transfer_type)}
      وضعیت: ${getStatusLabel(transfer.status)}
      تاریخ: ${formatDate(transfer.created_at)}
      زمان بازگشت خودکار: ${transfer.auto_refund_time} دقیقه
    `;
    
    const blob = new Blob([receipt], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `receipt-${transfer.reference_id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'جزئیات تراکنش',
        text: `تراکنش ${transfer.reference_id} به مبلغ ${formatCurrency(transfer.amount)}`,
        url: window.location.href,
      });
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" fontWeight={600}>
            جزئیات تراکنش
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Tooltip title="دانلود رسید">
              <IconButton onClick={handleDownloadReceipt} size="small">
                <Download />
              </IconButton>
            </Tooltip>
            <Tooltip title="اشتراک‌گذاری">
              <IconButton onClick={handleShare} size="small">
                <Share />
              </IconButton>
            </Tooltip>
            <Tooltip title="چاپ">
              <IconButton onClick={handlePrint} size="small">
                <Print />
              </IconButton>
            </Tooltip>
            <IconButton onClick={onClose} size="small">
              <Close />
            </IconButton>
          </Box>
        </Box>
      </DialogTitle>

      <DialogContent>
        <Grid container spacing={3}>
          {/* Left Column - Transfer Information */}
          <Grid item xs={12} lg={8}>
            {/* Basic Information */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Card sx={{ mb: 3 }}>
                <CardContent>
                  <Typography variant="h6" fontWeight={600} sx={{ mb: 3 }}>
                    اطلاعات اصلی
                  </Typography>

                  <Grid container spacing={3}>
                    <Grid item xs={12} sm={6}>
                      <Box sx={{ textAlign: 'center', p: 2 }}>
                        <Typography variant="h4" fontWeight={700} color="primary.main" sx={{ mb: 1 }}>
                          {formatCurrency(transfer.amount)}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          مبلغ انتقال
                        </Typography>
                      </Box>
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <Box sx={{ textAlign: 'center', p: 2 }}>
                        <Typography variant="h5" fontWeight={700} color="info.main" sx={{ mb: 1 }}>
                          {transfer.reference_id}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          شماره مرجع
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>

                  <Divider sx={{ my: 3 }} />

                  <List>
                    <ListItem>
                      <ListItemIcon>
                        <CreditCard color="primary" />
                      </ListItemIcon>
                      <ListItemText
                        primary="کارت مقصد"
                        secondary={transfer.destination_card}
                      />
                    </ListItem>
                    
                    <ListItem>
                      <ListItemIcon>
                        <Payment color="success" />
                      </ListItemIcon>
                      <ListItemText
                        primary="نوع انتقال"
                        secondary={getTransferTypeLabel(transfer.transfer_type)}
                      />
                    </ListItem>

                    <ListItem>
                      <ListItemIcon>
                        <Timer color="warning" />
                      </ListItemIcon>
                      <ListItemText
                        primary="زمان بازگشت خودکار"
                        secondary={`${transfer.auto_refund_time} دقیقه`}
                      />
                    </ListItem>

                    <ListItem>
                      <ListItemIcon>
                        <Security color="info" />
                      </ListItemIcon>
                      <ListItemText
                        primary="وضعیت امنیت"
                        secondary="تایید شده و ایمن"
                      />
                    </ListItem>
                  </List>
                </CardContent>
              </Card>
            </motion.div>

            {/* Status and Timeline */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Card sx={{ mb: 3 }}>
                <CardContent>
                  <Typography variant="h6" fontWeight={600} sx={{ mb: 3 }}>
                    وضعیت و زمان‌بندی
                  </Typography>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                    <Chip
                      icon={getStatusIcon(transfer.status)}
                      label={getStatusLabel(transfer.status)}
                      color={getStatusColor(transfer.status) as any}
                      size="large"
                    />
                  </Box>

                  <List>
                    <ListItem>
                      <ListItemIcon>
                        <CheckCircle color="success" />
                      </ListItemIcon>
                      <ListItemText
                        primary="تاریخ ایجاد"
                        secondary={formatDate(transfer.created_at)}
                      />
                    </ListItem>
                    
                    {transfer.completed_at && (
                      <ListItem>
                        <ListItemIcon>
                          <CheckCircle color="success" />
                        </ListItemIcon>
                        <ListItemText
                          primary="تاریخ تکمیل"
                          secondary={formatDate(transfer.completed_at)}
                        />
                      </ListItem>
                    )}

                    {transfer.refunded_at && (
                      <ListItem>
                        <ListItemIcon>
                          <Receipt color="info" />
                        </ListItemIcon>
                        <ListItemText
                          primary="تاریخ بازگشت"
                          secondary={formatDate(transfer.refunded_at)}
                        />
                      </ListItem>
                    )}
                  </List>
                </CardContent>
              </Card>
            </motion.div>

            {/* Additional Details */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <Card>
                <CardContent>
                  <Typography variant="h6" fontWeight={600} sx={{ mb: 3 }}>
                    اطلاعات تکمیلی
                  </Typography>

                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">
                        شناسه تراکنش
                      </Typography>
                      <Typography variant="body1" fontWeight={600}>
                        {transfer.id}
                      </Typography>
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">
                        بانک مقصد
                      </Typography>
                      <Typography variant="body1" fontWeight={600}>
                        {transfer.destination_bank || 'نامشخص'}
                      </Typography>
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">
                        وضعیت بازگشت
                      </Typography>
                      <Typography variant="body1" fontWeight={600}>
                        {transfer.is_refunded ? 'بازگشت شده' : 'بازگشت نشده'}
                      </Typography>
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">
                        مبلغ بازگشتی
                      </Typography>
                      <Typography variant="body1" fontWeight={600}>
                        {transfer.refund_amount ? formatCurrency(transfer.refund_amount) : 'نامشخص'}
                      </Typography>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>

          {/* Right Column - QR Code and Actions */}
          <Grid item xs={12} lg={4}>
            {/* QR Code */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.6 }}
            >
              <Card sx={{ mb: 3 }}>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
                    کد QR تراکنش
                  </Typography>
                  
                  <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                    <QRCode
                      value={JSON.stringify({
                        reference_id: transfer.reference_id,
                        amount: transfer.amount,
                        type: 'transfer',
                        status: transfer.status,
                      })}
                      size={150}
                      level="H"
                    />
                  </Box>

                  <Typography variant="body2" color="text.secondary">
                    این کد را اسکن کنید تا جزئیات تراکنش را مشاهده کنید
                  </Typography>
                </CardContent>
              </Card>
            </motion.div>

            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.8 }}
            >
              <Card>
                <CardContent>
                  <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
                    عملیات سریع
                  </Typography>

                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Button
                      variant="outlined"
                      fullWidth
                      onClick={handleDownloadReceipt}
                      startIcon={<Download />}
                    >
                      دانلود رسید
                    </Button>

                    <Button
                      variant="outlined"
                      fullWidth
                      onClick={handleShare}
                      startIcon={<Share />}
                    >
                      اشتراک‌گذاری
                    </Button>

                    <Button
                      variant="outlined"
                      fullWidth
                      onClick={handlePrint}
                      startIcon={<Print />}
                    >
                      چاپ رسید
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions sx={{ p: 3 }}>
        <Button onClick={onClose} variant="outlined">
          بستن
        </Button>
      </DialogActions>
    </Dialog>
  );
};