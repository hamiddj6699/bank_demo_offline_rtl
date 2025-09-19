import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Grid,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Alert,
  Chip,
  Avatar,
  Divider,
  Paper,
  useTheme,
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
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useMutation, useQueryClient } from 'react-query';
import { bankingApi } from '@/services/api';
import { toast } from 'react-hot-toast';
import { TransferForm } from '@/components/TransferForm/TransferForm';
import { TransferPreview } from '@/components/TransferPreview/TransferPreview';
import { TransferConfirmation } from '@/components/TransferConfirmation/TransferConfirmation';
import { SecurityScore } from '@/components/SecurityScore/SecurityScore';

const transferTypes = [
  {
    value: 'card2card',
    label: 'کارت به کارت',
    icon: <CreditCard />,
    description: 'انتقال فوری بین کارت‌های بانکی',
    speed: 'فوری (کمتر از ۵ ثانیه)',
    fee: 'رایگان',
    limit: 'تا ۵۰ میلیون تومان',
  },
  {
    value: 'paya',
    label: 'پایا',
    icon: <AccountBalance />,
    description: 'انتقال بین حساب‌های بانکی',
    speed: 'سریع (کمتر از ۲ دقیقه)',
    fee: 'رایگان',
    limit: 'تا ۵۰۰ میلیون تومان',
  },
  {
    value: 'satna',
    label: 'ساتنا',
    icon: <Payment />,
    description: 'انتقال بین بانکی',
    speed: 'استاندارد (کمتر از ۲۴ ساعت)',
    fee: 'رایگان',
    limit: 'بدون محدودیت',
  },
];

const refundTimes = [
  { value: 5, label: '۵ دقیقه', description: 'بازگشت فوق سریع' },
  { value: 15, label: '۱۵ دقیقه', description: 'بازگشت سریع' },
  { value: 30, label: '۳۰ دقیقه', description: 'بازگشت استاندارد' },
  { value: 60, label: '۱ ساعت', description: 'بازگشت تاخیری' },
];

const validationSchema = Yup.object({
  sourceCardId: Yup.string().required('کارت مبدا الزامی است'),
  destinationCard: Yup.string()
    .matches(/^\d{16}$/, 'شماره کارت باید ۱۶ رقم باشد')
    .required('شماره کارت مقصد الزامی است'),
  amount: Yup.number()
    .positive('مبلغ باید مثبت باشد')
    .min(1000, 'حداقل مبلغ ۱۰۰۰ تومان است')
    .max(50000000, 'حداکثر مبلغ ۵۰ میلیون تومان است')
    .required('مبلغ الزامی است'),
  transferType: Yup.string().required('نوع انتقال الزامی است'),
  autoRefundTime: Yup.number().required('زمان بازگشت خودکار الزامی است'),
  description: Yup.string().max(200, 'توضیحات حداکثر ۲۰۰ کاراکتر'),
});

const TransferMoney: React.FC = () => {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const [activeStep, setActiveStep] = useState(0);
  const [transferData, setTransferData] = useState<any>(null);
  const [securityScore, setSecurityScore] = useState(85);

  // Transfer mutation
  const transferMutation = useMutation(
    (data: any) => bankingApi.createTransfer(data),
    {
      onSuccess: (data) => {
        setTransferData(data);
        setActiveStep(2);
        toast.success('تراکنش با موفقیت ایجاد شد!');
        queryClient.invalidateQueries(['dashboard']);
      },
      onError: (error: any) => {
        toast.error(error.response?.data?.error || 'خطا در ایجاد تراکنش');
      },
    }
  );

  const formik = useFormik({
    initialValues: {
      sourceCardId: '',
      destinationCard: '',
      amount: '',
      transferType: 'card2card',
      autoRefundTime: 30,
      description: '',
    },
    validationSchema,
    onSubmit: (values) => {
      // Calculate security score
      const score = calculateSecurityScore(values);
      setSecurityScore(score);
      
      if (score < 50) {
        toast.error('امنیت تراکنش پایین است. لطفاً اطلاعات را بررسی کنید.');
        return;
      }

      setActiveStep(1);
    },
  });

  const calculateSecurityScore = (values: any) => {
    let score = 100;
    
    // Amount check
    if (values.amount > 10000000) score -= 20;
    if (values.amount > 20000000) score -= 15;
    
    // Time check
    if (values.autoRefundTime < 15) score -= 10;
    
    // Card pattern check
    if (values.destinationCard.startsWith('6037')) score += 5; // Bank Melli
    if (values.destinationCard.startsWith('5892')) score += 5; // Bank Sepah
    
    return Math.max(0, Math.min(100, score));
  };

  const handleTransfer = () => {
    transferMutation.mutate(formik.values);
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleReset = () => {
    setActiveStep(0);
    formik.resetForm();
    setTransferData(null);
  };

  const steps = [
    {
      label: 'اطلاعات انتقال',
      content: (
        <TransferForm
          formik={formik}
          transferTypes={transferTypes}
          refundTimes={refundTimes}
          securityScore={securityScore}
        />
      ),
    },
    {
      label: 'بررسی و تایید',
      content: (
        <TransferPreview
          data={formik.values}
          securityScore={securityScore}
          onConfirm={handleTransfer}
          onBack={handleBack}
        />
      ),
    },
    {
      label: 'تایید نهایی',
      content: (
        <TransferConfirmation
          data={transferData}
          onReset={handleReset}
        />
      ),
    },
  ];

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" fontWeight={700} sx={{ mb: 1 }}>
          انتقال وجه
        </Typography>
        <Typography variant="body1" color="text.secondary">
          انتقال وجه به صورت کارت به کارت، پایا و ساتنا با امکان بازگشت خودکار
        </Typography>
      </Box>

      {/* Security Alert */}
      <AnimatePresence>
        {securityScore < 70 && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Alert severity="warning" sx={{ mb: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Security />
                <Typography variant="body2">
                  امتیاز امنیت: {securityScore}/100 - لطفاً اطلاعات را بررسی کنید
                </Typography>
              </Box>
            </Alert>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <Grid container spacing={3}>
        {/* Left Column - Transfer Form */}
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                <Avatar sx={{ bgcolor: 'primary.main' }}>
                  <Payment />
                </Avatar>
                <Typography variant="h6" fontWeight={600}>
                  فرم انتقال وجه
                </Typography>
              </Box>

              <Stepper activeStep={activeStep} orientation="vertical">
                {steps.map((step, index) => (
                  <Step key={step.label}>
                    <StepLabel>
                      <Typography variant="subtitle1" fontWeight={600}>
                        {step.label}
                      </Typography>
                    </StepLabel>
                    <StepContent>
                      <Box sx={{ mb: 2 }}>
                        {step.content}
                      </Box>
                    </StepContent>
                  </Step>
                ))}
              </Stepper>

              {activeStep === steps.length && (
                <Paper square elevation={0} sx={{ p: 3, bgcolor: 'grey.50' }}>
                  <Typography>تمام مراحل تکمیل شد!</Typography>
                  <Button onClick={handleReset} sx={{ mt: 1 }}>
                    انتقال جدید
                  </Button>
                </Paper>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Right Column - Info & Security */}
        <Grid item xs={12} lg={4}>
          {/* Security Score */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
                  امتیاز امنیت
                </Typography>
                <SecurityScore score={securityScore} />
              </CardContent>
            </Card>
          </motion.div>

          {/* Transfer Info */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card>
              <CardContent>
                <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
                  اطلاعات انتقال
                </Typography>
                
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    نوع انتقال انتخاب شده:
                  </Typography>
                  <Chip
                    icon={transferTypes.find(t => t.value === formik.values.transferType)?.icon}
                    label={transferTypes.find(t => t.value === formik.values.transferType)?.label}
                    color="primary"
                    variant="outlined"
                  />
                </Box>

                <Divider sx={{ my: 2 }} />

                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    زمان بازگشت خودکار:
                  </Typography>
                  <Chip
                    label={`${refundTimes.find(t => t.value === formik.values.autoRefundTime)?.label}`}
                    color="success"
                    variant="outlined"
                  />
                </Box>

                <Divider sx={{ my: 2 }} />

                <Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    ویژگی‌های انتخاب شده:
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CheckCircle color="success" fontSize="small" />
                      <Typography variant="body2">بازگشت خودکار</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Speed color="primary" fontSize="small" />
                      <Typography variant="body2">انتقال فوری</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Security color="warning" fontSize="small" />
                      <Typography variant="body2">امنیت بالا</Typography>
                    </Box>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>
      </Grid>
    </Box>
  );
};

export default TransferMoney;