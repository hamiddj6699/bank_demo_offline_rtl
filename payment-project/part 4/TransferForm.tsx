import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Typography,
  Card,
  CardContent,
  Chip,
  Avatar,
  Divider,
  Alert,
  InputAdornment,
  IconButton,
  Tooltip,
  useTheme,
} from '@mui/material';
import {
  CreditCard,
  AccountBalance,
  Payment,
  Speed,
  Security,
  Info,
  QrCodeScanner,
  CameraAlt,
  ContentCopy,
  Refresh,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useQuery } from 'react-query';
import { bankingApi } from '@/services/api';
import { SecurityScore } from '@/components/SecurityScore/SecurityScore';
import { CardScanner } from '@/components/CardScanner/CardScanner';

interface TransferFormProps {
  formik: any;
  transferTypes: any[];
  refundTimes: any[];
  securityScore: number;
}

export const TransferForm: React.FC<TransferFormProps> = ({
  formik,
  transferTypes,
  refundTimes,
  securityScore,
}) => {
  const theme = useTheme();
  const [showCardScanner, setShowCardScanner] = useState(false);
  const [scannedCard, setScannedCard] = useState('');

  // Fetch user cards
  const { data: userCards } = useQuery(['userCards'], () => bankingApi.getUserCards());

  // Fetch bank info for destination card
  const { data: bankInfo } = useQuery(
    ['bankInfo', formik.values.destinationCard],
    () => bankingApi.getBankInfo(formik.values.destinationCard),
    {
      enabled: formik.values.destinationCard.length === 16,
    }
  );

  useEffect(() => {
    if (scannedCard) {
      formik.setFieldValue('destinationCard', scannedCard);
      setScannedCard('');
    }
  }, [scannedCard, formik]);

  const handleCardScan = (cardNumber: string) => {
    setScannedCard(cardNumber);
    setShowCardScanner(false);
  };

  const handleCopyCard = () => {
    navigator.clipboard.writeText(formik.values.destinationCard);
  };

  const handleRefreshCards = () => {
    // Refresh user cards
  };

  const selectedTransferType = transferTypes.find(t => t.value === formik.values.transferType);
  const selectedRefundTime = refundTimes.find(t => t.value === formik.values.autoRefundTime);

  return (
    <Box>
      {/* Transfer Type Selection */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
          نوع انتقال
        </Typography>
        <Grid container spacing={2}>
          {transferTypes.map((type) => (
            <Grid item xs={12} sm={4} key={type.value}>
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Card
                  sx={{
                    cursor: 'pointer',
                    border: formik.values.transferType === type.value 
                      ? `2px solid ${theme.palette.primary.main}` 
                      : '2px solid transparent',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      borderColor: theme.palette.primary.light,
                      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    },
                  }}
                  onClick={() => formik.setFieldValue('transferType', type.value)}
                >
                  <CardContent sx={{ textAlign: 'center', p: 2 }}>
                    <Avatar
                      sx={{
                        bgcolor: formik.values.transferType === type.value 
                          ? 'primary.main' 
                          : 'grey.300',
                        color: formik.values.transferType === type.value 
                          ? 'white' 
                          : 'grey.600',
                        width: 48,
                        height: 48,
                        mx: 'auto',
                        mb: 2,
                      }}
                    >
                      {type.icon}
                    </Avatar>
                    <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1 }}>
                      {type.label}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {type.description}
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <Chip
                        label={type.speed}
                        size="small"
                        color="primary"
                        variant="outlined"
                      />
                      <Chip
                        label={type.fee}
                        size="small"
                        color="success"
                        variant="outlined"
                      />
                      <Chip
                        label={type.limit}
                        size="small"
                        color="info"
                        variant="outlined"
                      />
                    </Box>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Form Fields */}
      <Grid container spacing={3}>
        {/* Source Card */}
        <Grid item xs={12} md={6}>
          <FormControl fullWidth error={formik.touched.sourceCardId && Boolean(formik.errors.sourceCardId)}>
            <InputLabel>کارت مبدا</InputLabel>
            <Select
              name="sourceCardId"
              value={formik.values.sourceCardId}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              startAdornment={
                <InputAdornment position="start">
                  <CreditCard />
                </InputAdornment>
              }
              endAdornment={
                <InputAdornment position="end">
                  <Tooltip title="بروزرسانی کارت‌ها">
                    <IconButton size="small" onClick={handleRefreshCards}>
                      <Refresh />
                    </IconButton>
                  </Tooltip>
                </InputAdornment>
              }
            >
              {userCards?.map((card: any) => (
                <MenuItem key={card.id} value={card.id}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Avatar sx={{ width: 24, height: 24, bgcolor: 'primary.main' }}>
                      {card.bank_name.charAt(0)}
                    </Avatar>
                    <Box>
                      <Typography variant="body2">{card.masked_number}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {card.bank_name} - {card.card_type}
                      </Typography>
                    </Box>
                  </Box>
                </MenuItem>
              ))}
            </Select>
            {formik.touched.sourceCardId && formik.errors.sourceCardId && (
              <FormHelperText>{formik.errors.sourceCardId}</FormHelperText>
            )}
          </FormControl>
        </Grid>

        {/* Destination Card */}
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            name="destinationCard"
            label="شماره کارت مقصد"
            value={formik.values.destinationCard}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.destinationCard && Boolean(formik.errors.destinationCard)}
            helperText={formik.touched.destinationCard && formik.errors.destinationCard}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <CreditCard />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <Tooltip title="اسکن کارت">
                    <IconButton 
                      size="small" 
                      onClick={() => setShowCardScanner(true)}
                    >
                      <QrCodeScanner />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="کپی شماره کارت">
                    <IconButton 
                      size="small" 
                      onClick={handleCopyCard}
                      disabled={!formik.values.destinationCard}
                    >
                      <ContentCopy />
                    </IconButton>
                  </Tooltip>
                </InputAdornment>
              ),
            }}
          />
        </Grid>

        {/* Amount */}
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            name="amount"
            label="مبلغ (تومان)"
            type="number"
            value={formik.values.amount}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.amount && Boolean(formik.errors.amount)}
            helperText={formik.touched.amount && formik.errors.amount}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Typography variant="body2" color="text.secondary">
                    تومان
                  </Typography>
                </InputAdornment>
              ),
            }}
          />
        </Grid>

        {/* Auto Refund Time */}
        <Grid item xs={12} md={6}>
          <FormControl fullWidth>
            <InputLabel>زمان بازگشت خودکار</InputLabel>
            <Select
              name="autoRefundTime"
              value={formik.values.autoRefundTime}
              onChange={formik.handleChange}
              startAdornment={
                <InputAdornment position="start">
                  <Speed />
                </InputAdornment>
              }
            >
              {refundTimes.map((time) => (
                <MenuItem key={time.value} value={time.value}>
                  <Box>
                    <Typography variant="body2">{time.label}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {time.description}
                    </Typography>
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {/* Description */}
        <Grid item xs={12}>
          <TextField
            fullWidth
            name="description"
            label="توضیحات (اختیاری)"
            multiline
            rows={3}
            value={formik.values.description}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.description && Boolean(formik.errors.description)}
            helperText={`${formik.values.description.length}/200 کاراکتر`}
            inputProps={{ maxLength: 200 }}
          />
        </Grid>
      </Grid>

      {/* Bank Information */}
      {bankInfo && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card sx={{ mt: 3, bgcolor: 'grey.50' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <Avatar sx={{ bgcolor: 'primary.main' }}>
                  {bankInfo.icon || <AccountBalance />}
                </Avatar>
                <Box>
                  <Typography variant="h6" fontWeight={600}>
                    {bankInfo.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    بانک {bankInfo.name} - {bankInfo.type}
                  </Typography>
                </Box>
              </Box>
              
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    نوع کارت: {bankInfo.cardType}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    محدودیت روزانه: {bankInfo.dailyLimit}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Security Information */}
      <Box sx={{ mt: 4 }}>
        <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
          اطلاعات امنیتی
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <SecurityScore score={securityScore} />
          </Grid>
          <Grid item xs={12} md={6}>
            <Card sx={{ bgcolor: 'info.50' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <Info color="info" />
                  <Typography variant="subtitle2" fontWeight={600}>
                    نکات امنیتی
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  • تمام تراکنش‌ها رمزنگاری شده‌اند
                  • بازگشت خودکار در زمان مشخص شده
                  • امکان لغو بازگشت خودکار
                  • لاگ کامل تمام عملیات
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>

      {/* Card Scanner Modal */}
      <CardScanner
        open={showCardScanner}
        onClose={() => setShowCardScanner(false)}
        onScan={handleCardScan}
      />
    </Box>
  );
};