import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Alert,
  useTheme,
  LinearProgress,
  Avatar,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import {
  CreditCard,
  Add,
  Edit,
  Delete,
  Visibility,
  Security,
  Refresh,
  QrCode,
  CameraAlt,
  ContentCopy,
  Download,
  Print,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { bankingApi } from '@/services/api';
import { toast } from 'react-hot-toast';
import { CardScanner } from '@/components/CardScanner/CardScanner';

const validationSchema = Yup.object({
  cardNumber: Yup.string()
    .matches(/^\d{16}$/, 'شماره کارت باید ۱۶ رقم باشد')
    .required('شماره کارت الزامی است'),
  expiryDate: Yup.string()
    .matches(/^(0[1-9]|1[0-2])\/([0-9]{2})$/, 'فرمت تاریخ باید MM/YY باشد')
    .required('تاریخ انقضا الزامی است'),
  cvv: Yup.string()
    .matches(/^\d{3,4}$/, 'CVV باید ۳ یا ۴ رقم باشد')
    .required('CVV الزامی است'),
  cardHolderName: Yup.string()
    .min(3, 'نام صاحب کارت حداقل ۳ کاراکتر باشد')
    .required('نام صاحب کارت الزامی است'),
  bankName: Yup.string()
    .required('نام بانک الزامی است'),
  cardType: Yup.string()
    .required('نوع کارت الزامی است'),
  dailyLimit: Yup.number()
    .positive('محدودیت روزانه باید مثبت باشد')
    .required('محدودیت روزانه الزامی است'),
});

const CardManagement: React.FC = () => {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showCardScanner, setShowCardScanner] = useState(false);
  const [selectedCard, setSelectedCard] = useState<any>(null);
  const [scannedCard, setScannedCard] = useState('');

  // Fetch user cards
  const { data: cards, isLoading, refetch } = useQuery(
    ['userCards'],
    () => bankingApi.getUserCards()
  );

  // Add card mutation
  const addCardMutation = useMutation(
    (data: any) => bankingApi.addCard(data),
    {
      onSuccess: () => {
        toast.success('کارت با موفقیت اضافه شد!');
        setShowAddDialog(false);
        queryClient.invalidateQueries(['userCards']);
        queryClient.invalidateQueries(['dashboard']);
      },
      onError: (error: any) => {
        toast.error(error.response?.data?.error || 'خطا در اضافه کردن کارت');
      },
    }
  );

  // Edit card mutation
  const editCardMutation = useMutation(
    (data: any) => bankingApi.updateCard(data),
    {
      onSuccess: () => {
        toast.success('کارت با موفقیت ویرایش شد!');
        setShowEditDialog(false);
        setSelectedCard(null);
        queryClient.invalidateQueries(['userCards']);
        queryClient.invalidateQueries(['dashboard']);
      },
      onError: (error: any) => {
        toast.error(error.response?.data?.error || 'خطا در ویرایش کارت');
      },
    }
  );

  // Delete card mutation
  const deleteCardMutation = useMutation(
    (id: string) => bankingApi.deleteCard(id),
    {
      onSuccess: () => {
        toast.success('کارت با موفقیت حذف شد!');
        queryClient.invalidateQueries(['userCards']);
        queryClient.invalidateQueries(['dashboard']);
      },
      onError: (error: any) => {
        toast.error(error.response?.data?.error || 'خطا در حذف کارت');
      },
    }
  );

  const formik = useFormik({
    initialValues: {
      cardNumber: '',
      expiryDate: '',
      cvv: '',
      cardHolderName: '',
      bankName: '',
      cardType: 'debit',
      dailyLimit: '',
    },
    validationSchema,
    onSubmit: (values) => {
      if (selectedCard) {
        editCardMutation.mutate({ id: selectedCard.id, ...values });
      } else {
        addCardMutation.mutate(values);
      }
    },
  });

  useEffect(() => {
    if (scannedCard) {
      formik.setFieldValue('cardNumber', scannedCard);
      setScannedCard('');
    }
  }, [scannedCard, formik]);

  const handleEdit = (card: any) => {
    setSelectedCard(card);
    formik.setValues({
      cardNumber: card.card_number,
      expiryDate: card.expiry_date,
      cvv: '***', // Don't show actual CVV
      cardHolderName: card.card_holder_name,
      bankName: card.bank_name,
      cardType: card.card_type,
      dailyLimit: card.daily_limit.toString(),
    });
    setShowEditDialog(true);
  };

  const handleDelete = (card: any) => {
    if (window.confirm(`آیا از حذف کارت ${card.masked_number} اطمینان دارید؟`)) {
      deleteCardMutation.mutate(card.id);
    }
  };

  const handleAddNew = () => {
    setSelectedCard(null);
    formik.resetForm();
    setShowAddDialog(true);
  };

  const handleCardScan = (cardNumber: string) => {
    setScannedCard(cardNumber);
    setShowCardScanner(false);
  };

  const handleCopyCard = (cardNumber: string) => {
    navigator.clipboard.writeText(cardNumber);
    toast.success('شماره کارت کپی شد!');
  };

  const getBankColor = (bankName: string) => {
    const colors: { [key: string]: string } = {
      'ملی': 'success',
      'ملت': 'primary',
      'صادرات': 'warning',
      'تجارت': 'info',
      'پارسیان': 'secondary',
      'آینده': 'error',
      'سامان': 'success',
      'پاسارگاد': 'primary',
    };
    return colors[bankName] || 'default';
  };

  const getCardTypeLabel = (type: string) => {
    switch (type) {
      case 'debit': return 'دبیت';
      case 'credit': return 'اعتباری';
      case 'prepaid': return 'پیش‌پرداخت';
      default: return type;
    }
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" fontWeight={700} sx={{ mb: 1 }}>
          مدیریت کارت‌های بانکی
        </Typography>
        <Typography variant="body1" color="text.secondary">
          اضافه، ویرایش و مدیریت کارت‌های بانکی خود
        </Typography>
      </Box>

      {/* Action Buttons */}
      <Box sx={{ mb: 3, display: 'flex', gap: 2 }}>
        <Button
          variant="contained"
          onClick={handleAddNew}
          startIcon={<Add />}
          sx={{ minWidth: 150 }}
        >
          اضافه کردن کارت
        </Button>
        <Button
          variant="outlined"
          onClick={() => refetch()}
          startIcon={<Refresh />}
        >
          بروزرسانی
        </Button>
      </Box>

      {/* Cards Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <AnimatePresence>
          {cards?.map((card: any, index: number) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={card.id}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <Card
                  sx={{
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 8px 25px rgba(0,0,0,0.15)',
                    },
                  }}
                >
                  <CardContent>
                    {/* Card Header */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Avatar
                        sx={{
                          bgcolor: `${getBankColor(card.bank_name)}.main`,
                          width: 40,
                          height: 40,
                        }}
                      >
                        {card.bank_name.charAt(0)}
                      </Avatar>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Tooltip title="مشاهده جزئیات">
                          <IconButton size="small">
                            <Visibility />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="ویرایش">
                          <IconButton size="small" onClick={() => handleEdit(card)}>
                            <Edit />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="حذف">
                          <IconButton 
                            size="small" 
                            color="error"
                            onClick={() => handleDelete(card)}
                          >
                            <Delete />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </Box>

                    {/* Card Number */}
                    <Typography variant="h6" fontWeight={600} sx={{ mb: 1 }}>
                      {card.masked_number}
                    </Typography>

                    {/* Bank Name */}
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      بانک {card.bank_name}
                    </Typography>

                    {/* Card Type */}
                    <Chip
                      label={getCardTypeLabel(card.card_type)}
                      size="small"
                      variant="outlined"
                      sx={{ mb: 2 }}
                    />

                    {/* Daily Limit */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2" color="text.secondary">
                        محدودیت روزانه:
                      </Typography>
                      <Typography variant="body2" fontWeight={600}>
                        {formatCurrency(card.daily_limit)}
                      </Typography>
                    </Box>

                    {/* Status */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
                      <Typography variant="body2" color="text.secondary">
                        وضعیت:
                      </Typography>
                      <Chip
                        label={card.is_active ? 'فعال' : 'غیرفعال'}
                        color={card.is_active ? 'success' : 'error'}
                        size="small"
                      />
                    </Box>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          ))}
        </AnimatePresence>
      </Grid>

      {/* Add/Edit Card Dialog */}
      <Dialog
        open={showAddDialog || showEditDialog}
        onClose={() => {
          setShowAddDialog(false);
          setShowEditDialog(false);
          setSelectedCard(null);
        }}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {selectedCard ? 'ویرایش کارت' : 'اضافه کردن کارت جدید'}
        </DialogTitle>
        <DialogContent>
          <Box component="form" onSubmit={formik.handleSubmit} sx={{ mt: 2 }}>
            <Grid container spacing={3}>
              {/* Card Number */}
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  name="cardNumber"
                  label="شماره کارت"
                  value={formik.values.cardNumber}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.cardNumber && Boolean(formik.errors.cardNumber)}
                  helperText={formik.touched.cardNumber && formik.errors.cardNumber}
                  InputProps={{
                    endAdornment: (
                      <Tooltip title="اسکن کارت">
                        <IconButton 
                          size="small" 
                          onClick={() => setShowCardScanner(true)}
                        >
                          <QrCode />
                        </IconButton>
                      </Tooltip>
                    ),
                  }}
                />
              </Grid>

              {/* Expiry Date */}
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  name="expiryDate"
                  label="تاریخ انقضا (MM/YY)"
                  value={formik.values.expiryDate}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.expiryDate && Boolean(formik.errors.expiryDate)}
                  helperText={formik.touched.expiryDate && formik.errors.expiryDate}
                  placeholder="12/25"
                />
              </Grid>

              {/* CVV */}
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  name="cvv"
                  label="CVV"
                  type="password"
                  value={formik.values.cvv}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.cvv && Boolean(formik.errors.cvv)}
                  helperText={formik.touched.cvv && formik.errors.cvv}
                />
              </Grid>

              {/* Card Holder Name */}
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  name="cardHolderName"
                  label="نام صاحب کارت"
                  value={formik.values.cardHolderName}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.cardHolderName && Boolean(formik.errors.cardHolderName)}
                  helperText={formik.touched.cardHolderName && formik.errors.cardHolderName}
                />
              </Grid>

              {/* Bank Name */}
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>نام بانک</InputLabel>
                  <Select
                    name="bankName"
                    value={formik.values.bankName}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    label="نام بانک"
                  >
                    <MenuItem value="ملی">بانک ملی</MenuItem>
                    <MenuItem value="ملت">بانک ملت</MenuItem>
                    <MenuItem value="صادرات">بانک صادرات</MenuItem>
                    <MenuItem value="تجارت">بانک تجارت</MenuItem>
                    <MenuItem value="پارسیان">بانک پارسیان</MenuItem>
                    <MenuItem value="آینده">بانک آینده</MenuItem>
                    <MenuItem value="سامان">بانک سامان</MenuItem>
                    <MenuItem value="پاسارگاد">بانک پاسارگاد</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              {/* Card Type */}
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>نوع کارت</InputLabel>
                  <Select
                    name="cardType"
                    value={formik.values.cardType}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    label="نوع کارت"
                  >
                    <MenuItem value="debit">دبیت</MenuItem>
                    <MenuItem value="credit">اعتباری</MenuItem>
                    <MenuItem value="prepaid">پیش‌پرداخت</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              {/* Daily Limit */}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  name="dailyLimit"
                  label="محدودیت روزانه (تومان)"
                  type="number"
                  value={formik.values.dailyLimit}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.dailyLimit && Boolean(formik.errors.dailyLimit)}
                  helperText={formik.touched.dailyLimit && formik.errors.dailyLimit}
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button
            onClick={() => {
              setShowAddDialog(false);
              setShowEditDialog(false);
              setSelectedCard(null);
            }}
            variant="outlined"
          >
            لغو
          </Button>
          <Button
            onClick={() => formik.handleSubmit()}
            variant="contained"
            disabled={addCardMutation.isLoading || editCardMutation.isLoading}
          >
            {addCardMutation.isLoading || editCardMutation.isLoading
              ? 'در حال پردازش...'
              : selectedCard
              ? 'ویرایش'
              : 'اضافه کردن'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Card Scanner */}
      <CardScanner
        open={showCardScanner}
        onClose={() => setShowCardScanner(false)}
        onScan={handleCardScan}
      />
    </Box>
  );
};

export default CardManagement;