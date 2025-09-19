import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  Divider,
  Chip,
  Avatar,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Alert,
  useTheme,
  Paper,
} from '@mui/material';
import {
  Payment,
  CreditCard,
  AccountBalance,
  Speed,
  Security,
  CheckCircle,
  Warning,
  Info,
  ArrowBack,
  ArrowForward,
  Timer,
  Money,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { formatCurrency } from '@/utils/formatters';

interface TransferPreviewProps {
  data: any;
  securityScore: number;
  onConfirm: () => void;
  onBack: () => void;
}

export const TransferPreview: React.FC<TransferPreviewProps> = ({
  data,
  securityScore,
  onConfirm,
  onBack,
}) => {
  const theme = useTheme();
  const [isConfirming, setIsConfirming] = useState(false);

  const transferTypes = {
    card2card: { label: 'کارت به کارت', icon: <CreditCard />, color: 'primary' },
    paya: { label: 'پایا', icon: <AccountBalance />, color: 'success' },
    satna: { label: 'ساتنا', icon: <Payment />, color: 'warning' },
  };

  const refundTimes = {
    5: { label: '۵ دقیقه', description: 'بازگشت فوق سریع' },
    15: { label: '۱۵ دقیقه', description: 'بازگشت سریع' },
    30: { label: '۳۰ دقیقه', description: 'بازگشت استاندارد' },
    60: { label: '۱ ساعت', description: 'بازگشت تاخیری' },
  };

  const selectedType = transferTypes[data.transferType as keyof typeof transferTypes];
  const selectedRefundTime = refundTimes[data.autoRefundTime as keyof typeof refundTimes];

  const handleConfirm = async () => {
    setIsConfirming(true);
    try {
      await onConfirm();
    } finally {
      setIsConfirming(false);
    }
  };

  const getSecurityColor = (score: number) => {
    if (score >= 80) return 'success';
    if (score >= 60) return 'warning';
    return 'error';
  };

  const getSecurityMessage = (score: number) => {
    if (score >= 80) return 'امنیت بالا - تراکنش ایمن';
    if (score >= 60) return 'امنیت متوسط - احتیاط کنید';
    return 'امنیت پایین - توصیه نمی‌شود';
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4, textAlign: 'center' }}>
        <Typography variant="h5" fontWeight={700} sx={{ mb: 1 }}>
          بررسی و تایید انتقال وجه
        </Typography>
        <Typography variant="body1" color="text.secondary">
          لطفاً اطلاعات زیر را بررسی کرده و در صورت صحت، تایید کنید
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Left Column - Transfer Details */}
        <Grid item xs={12} lg={8}>
          {/* Transfer Summary */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" fontWeight={600} sx={{ mb: 3 }}>
                  خلاصه انتقال
                </Typography>

                <Grid container spacing={3}>
                  {/* Transfer Type */}
                  <Grid item xs={12} sm={6}>
                    <Box sx={{ textAlign: 'center', p: 2 }}>
                      <Avatar
                        sx={{
                          bgcolor: `${selectedType.color}.main`,
                          width: 64,
                          height: 64,
                          mx: 'auto',
                          mb: 2,
                        }}
                      >
                        {selectedType.icon}
                      </Avatar>
                      <Typography variant="h6" fontWeight={600} sx={{ mb: 1 }}>
                        {selectedType.label}
                      </Typography>
                      <Chip
                        label={selectedType.label}
                        color={selectedType.color as any}
                        variant="outlined"
                      />
                    </Box>
                  </Grid>

                  {/* Amount */}
                  <Grid item xs={12} sm={6}>
                    <Box sx={{ textAlign: 'center', p: 2 }}>
                      <Avatar
                        sx={{
                          bgcolor: 'success.main',
                          width: 64,
                          height: 64,
                          mx: 'auto',
                          mb: 2,
                        }}
                      >
                        <Money />
                      </Avatar>
                      <Typography variant="h4" fontWeight={700} color="success.main" sx={{ mb: 1 }}>
                        {formatCurrency(data.amount)}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        تومان
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>

                <Divider sx={{ my: 3 }} />

                {/* Transfer Details */}
                <List>
                  <ListItem>
                    <ListItemIcon>
                      <CreditCard color="primary" />
                    </ListItemIcon>
                    <ListItemText
                      primary="کارت مقصد"
                      secondary={data.destinationCard}
                    />
                  </ListItem>
                  
                  <ListItem>
                    <ListItemIcon>
                      <Timer color="warning" />
                    </ListItemIcon>
                    <ListItemText
                      primary="زمان بازگشت خودکار"
                      secondary={`${selectedRefundTime.label} - ${selectedRefundTime.description}`}
                    />
                  </ListItem>

                  {data.description && (
                    <ListItem>
                      <ListItemIcon>
                        <Info color="info" />
                      </ListItemIcon>
                      <ListItemText
                        primary="توضیحات"
                        secondary={data.description}
                      />
                    </ListItem>
                  )}
                </List>
              </CardContent>
            </Card>
          </motion.div>

          {/* Security Information */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
                  وضعیت امنیت
                </Typography>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Avatar
                    sx={{
                      bgcolor: `${getSecurityColor(securityScore)}.main`,
                      width: 48,
                      height: 48,
                    }}
                  >
                    <Security />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" fontWeight={700} color={`${getSecurityColor(securityScore)}.main`}>
                      {securityScore}/100
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {getSecurityMessage(securityScore)}
                    </Typography>
                  </Box>
                </Box>

                <Alert 
                  severity={getSecurityColor(securityScore) as any}
                  sx={{ mt: 2 }}
                >
                  {getSecurityMessage(securityScore)}
                </Alert>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        {/* Right Column - Actions & Info */}
        <Grid item xs={12} lg={4}>
          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" fontWeight={600} sx={{ mb: 3 }}>
                  عملیات
                </Typography>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Button
                    variant="contained"
                    size="large"
                    fullWidth
                    onClick={handleConfirm}
                    disabled={isConfirming || securityScore < 50}
                    startIcon={<ArrowForward />}
                    sx={{
                      py: 1.5,
                      fontSize: '1.1rem',
                      fontWeight: 600,
                    }}
                  >
                    {isConfirming ? 'در حال تایید...' : 'تایید و انتقال'}
                  </Button>

                  <Button
                    variant="outlined"
                    size="large"
                    fullWidth
                    onClick={onBack}
                    startIcon={<ArrowBack />}
                    sx={{
                      py: 1.5,
                      fontSize: '1.1rem',
                    }}
                  >
                    بازگشت و ویرایش
                  </Button>
                </Box>

                {securityScore < 50 && (
                  <Alert severity="error" sx={{ mt: 2 }}>
                    به دلیل امنیت پایین، امکان تایید وجود ندارد
                  </Alert>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Important Notes */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
          >
            <Card>
              <CardContent>
                <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
                  نکات مهم
                </Typography>

                <List dense>
                  <ListItem>
                    <ListItemIcon>
                      <CheckCircle color="success" fontSize="small" />
                    </ListItemIcon>
                    <ListItemText
                      primary="بازگشت خودکار"
                      secondary="وجه در زمان مشخص شده خودکار بازمی‌گردد"
                    />
                  </ListItem>
                  
                  <ListItem>
                    <ListItemIcon>
                      <CheckCircle color="success" fontSize="small" />
                    </ListItemIcon>
                    <ListItemText
                      primary="امنیت بالا"
                      secondary="تمام تراکنش‌ها رمزنگاری شده‌اند"
                    />
                  </ListItem>
                  
                  <ListItem>
                    <ListItemIcon>
                      <CheckCircle color="success" fontSize="small" />
                    </ListItemIcon>
                    <ListItemText
                      primary="لاگ کامل"
                      secondary="تمام عملیات ثبت و قابل پیگیری است"
                    />
                  </ListItem>
                  
                  <ListItem>
                    <ListItemIcon>
                      <Warning color="warning" fontSize="small" />
                    </ListItemIcon>
                    <ListItemText
                      primary="تایید نهایی"
                      secondary="پس از تایید، امکان لغو وجود ندارد"
                    />
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>
      </Grid>
    </Box>
  );
};