import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  Divider,
  useTheme,
} from '@mui/material';
import {
  Receipt,
  Warning,
  CheckCircle,
  Error,
  Timer,
  Money,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { formatCurrency, formatDate } from '@/utils/formatters';

interface RefundConfirmationProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (data: any) => void;
  transfers: any[];
}

export const RefundConfirmation: React.FC<RefundConfirmationProps> = ({
  open,
  onClose,
  onConfirm,
  transfers,
}) => {
  const theme = useTheme();
  const [refundType, setRefundType] = useState('immediate');
  const [description, setDescription] = useState('');

  const handleConfirm = () => {
    if (transfers.length === 0) return;

    const totalAmount = transfers.reduce((sum, t) => sum + parseFloat(t.amount), 0);
    
    onConfirm({
      refundType,
      amount: totalAmount,
      description,
    });
  };

  const getRefundTypeLabel = (type: string) => {
    switch (type) {
      case 'immediate': return 'فوری';
      case 'scheduled': return 'زمان‌دار';
      case 'cancelled': return 'لغو بازگشت خودکار';
      default: return 'نامشخص';
    }
  };

  const getRefundTypeDescription = (type: string) => {
    switch (type) {
      case 'immediate': return 'وجه فوراً بازگشت داده می‌شود';
      case 'scheduled': return 'وجه در زمان مشخص شده بازگشت داده می‌شود';
      case 'cancelled': return 'بازگشت خودکار لغو می‌شود';
      default: return '';
    }
  };

  const totalAmount = transfers.reduce((sum, t) => sum + parseFloat(t.amount), 0);
  const isMultiple = transfers.length > 1;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Receipt color="primary" />
          <Typography variant="h6" fontWeight={600}>
            تایید بازگشت وجه
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent>
        <Grid container spacing={3}>
          {/* Left Column - Transfer Summary */}
          <Grid item xs={12} md={6}>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
              خلاصه تراکنش‌ها
            </Typography>

            {isMultiple ? (
              <Box>
                <Alert severity="info" sx={{ mb: 2 }}>
                  {transfers.length} تراکنش انتخاب شده است
                </Alert>

                <List dense>
                  {transfers.map((transfer, index) => (
                    <React.Fragment key={transfer.id}>
                      <ListItem>
                        <ListItemIcon>
                          <Money color="primary" />
                        </ListItemIcon>
                        <ListItemText
                          primary={`${formatCurrency(transfer.amount)} تومان`}
                          secondary={`شماره مرجع: ${transfer.reference_id}`}
                        />
                      </ListItem>
                      {index < transfers.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>

                <Divider sx={{ my: 2 }} />

                <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'primary.50', borderRadius: 2 }}>
                  <Typography variant="h5" fontWeight={700} color="primary.main">
                    {formatCurrency(totalAmount)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    مجموع مبلغ بازگشتی
                  </Typography>
                </Box>
              </Box>
            ) : (
              <Box>
                <Box sx={{ textAlign: 'center', p: 3, bgcolor: 'grey.50', borderRadius: 2, mb: 2 }}>
                  <Typography variant="h4" fontWeight={700} color="primary.main" sx={{ mb: 1 }}>
                    {formatCurrency(transfers[0]?.amount)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    مبلغ بازگشتی
                  </Typography>
                </Box>

                <List dense>
                  <ListItem>
                    <ListItemIcon>
                      <Money color="primary" />
                    </ListItemIcon>
                    <ListItemText
                      primary="شماره مرجع"
                      secondary={transfers[0]?.reference_id}
                    />
                  </ListItem>
                  
                  <ListItem>
                    <ListItemIcon>
                      <Timer color="warning" />
                    </ListItemIcon>
                    <ListItemText
                      primary="زمان بازگشت خودکار"
                      secondary={`${transfers[0]?.auto_refund_time} دقیقه`}
                    />
                  </ListItem>
                </List>
              </Box>
            )}
          </Grid>

          {/* Right Column - Refund Options */}
          <Grid item xs={12} md={6}>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
              تنظیمات بازگشت
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {/* Refund Type */}
              <FormControl fullWidth>
                <InputLabel>نوع بازگشت</InputLabel>
                <Select
                  value={refundType}
                  onChange={(e) => setRefundType(e.target.value)}
                  label="نوع بازگشت"
                >
                  <MenuItem value="immediate">
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CheckCircle color="success" />
                      <Box>
                        <Typography variant="body2">بازگشت فوری</Typography>
                        <Typography variant="caption" color="text.secondary">
                          وجه فوراً بازگشت داده می‌شود
                        </Typography>
                      </Box>
                    </Box>
                  </MenuItem>
                  
                  <MenuItem value="scheduled">
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Timer color="warning" />
                      <Box>
                        <Typography variant="body2">بازگشت زمان‌دار</Typography>
                        <Typography variant="caption" color="text.secondary">
                          وجه در زمان مشخص شده بازگشت داده می‌شود
                        </Typography>
                      </Box>
                    </Box>
                  </MenuItem>
                  
                  <MenuItem value="cancelled">
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Error color="error" />
                      <Box>
                        <Typography variant="body2">لغو بازگشت خودکار</Typography>
                        <Typography variant="caption" color="text.secondary">
                          بازگشت خودکار لغو می‌شود
                        </Typography>
                      </Box>
                    </Box>
                  </MenuItem>
                </Select>
              </FormControl>

              {/* Description */}
              <TextField
                fullWidth
                label="توضیحات (اختیاری)"
                multiline
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="دلیل بازگشت وجه را وارد کنید..."
              />

              {/* Refund Type Info */}
              <Box sx={{ p: 2, bgcolor: 'info.50', borderRadius: 2 }}>
                <Typography variant="subtitle2" fontWeight={600} color="info.main" sx={{ mb: 1 }}>
                  {getRefundTypeLabel(refundType)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {getRefundTypeDescription(refundType)}
                </Typography>
              </Box>

              {/* Warnings */}
              {refundType === 'immediate' && (
                <Alert severity="warning" icon={<Warning />}>
                  بازگشت فوری ممکن است با کارمزد همراه باشد
                </Alert>
              )}

              {refundType === 'cancelled' && (
                <Alert severity="error" icon={<Error />}>
                  با لغو بازگشت خودکار، وجه در حساب مقصد باقی می‌ماند
                </Alert>
              )}
            </Box>
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions sx={{ p: 3 }}>
        <Button onClick={onClose} variant="outlined">
          لغو
        </Button>
        <Button
          onClick={handleConfirm}
          variant="contained"
          startIcon={<Receipt />}
          sx={{ minWidth: 120 }}
        >
          تایید بازگشت
        </Button>
      </DialogActions>
    </Dialog>
  );
};