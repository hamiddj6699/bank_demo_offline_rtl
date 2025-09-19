<pre><code class="language-typescript">import React, { useState, useEffect } from 'react';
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
  Checkbox,
  FormControlLabel,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  useTheme,
  LinearProgress,
  Pagination,
  InputAdornment,
} from '@mui/material';
import {
  Receipt,
  Refresh,
  Delete,
  Timer,
  CheckCircle,
  Warning,
  Error,
  Search,
  FilterList,
  Download,
  Print,
  Share,
  QrCode,
  Visibility,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { bankingApi } from '@/services/api';
import { toast } from 'react-hot-toast';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { RefundConfirmation } from '@/components/RefundConfirmation/RefundConfirmation';
import { TransferDetails } from '@/components/TransferDetails/TransferDetails';

const RefundPage: React.FC = () => {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const [selectedTransfers, setSelectedTransfers] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [page, setPage] = useState(1);
  const [rowsPerPage] = useState(10);
  const [showRefundDialog, setShowRefundDialog] = useState(false);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [selectedTransfer, setSelectedTransfer] = useState<any>(null);

  // Fetch transfers
  const { data: transfersData, isLoading, refetch } = useQuery(
    ['transfers', page, searchTerm, filterStatus, filterType],
    () => bankingApi.getTransfers({ page, search: searchTerm, status: filterStatus, type: filterType }),
    {
      keepPreviousData: true,
    }
  );

  // Refund mutation
  const refundMutation = useMutation(
    (data: any) => bankingApi.processRefund(data),
    {
      onSuccess: () => {
        toast.success('بازگشت وجه با موفقیت انجام شد!');
        setShowRefundDialog(false);
        setSelectedTransfers([]);
        queryClient.invalidateQueries(['transfers']);
        queryClient.invalidateQueries(['dashboard']);
      },
      onError: (error: any) => {
        toast.error(error.response?.data?.error || 'خطا در بازگشت وجه');
      },
    }
  );

  const transfers = transfersData?.transfers || [];
  const totalPages = Math.ceil((transfersData?.total || 0) / rowsPerPage);

  const handleSelectTransfer = (transferId: string) => {
    setSelectedTransfers(prev =>
      prev.includes(transferId)
        ? prev.filter(id => id !== transferId)
        : [...prev, transferId]
    );
  };

  const handleSelectAll = () => {
    if (selectedTransfers.length === transfers.length) {
      setSelectedTransfers([]);
    } else {
      setSelectedTransfers(transfers.map((t: any) => t.id));
    }
  };

  const handleRefundSelected = () => {
    if (selectedTransfers.length === 0) {
      toast.error('لطفاً تراکنش‌هایی را انتخاب کنید');
      return;
    }
    setShowRefundDialog(true);
  };

  const handleRefundSingle = (transfer: any) => {
    setSelectedTransfer(transfer);
    setShowRefundDialog(true);
  };

  const handleViewDetails = (transfer: any) => {
    setSelectedTransfer(transfer);
    setShowDetailsDialog(true);
  };

  const handleRefund = (refundData: any) => {
    const data = {
      transferIds: selectedTransfers.length > 0 ? selectedTransfers : [selectedTransfer.id],
      refundType: refundData.refundType,
      amount: refundData.amount,
      description: refundData.description,
    };
    refundMutation.mutate(data);
  };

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

  const filteredTransfers = transfers.filter((transfer: any) => {
    const matchesSearch = transfer.reference_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         transfer.destination_card.includes(searchTerm);
    const matchesStatus = filterStatus === 'all' || transfer.status === filterStatus;
    const matchesType = filterType === 'all' || transfer.transfer_type === filterType;
    return matchesSearch && matchesStatus && matchesType;
  });

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" fontWeight={700} sx={{ mb: 1 }}>
          مدیریت استرداد وجه
        </Typography>
        <Typography variant="body1" color="text.secondary">
          مشاهده، مدیریت و بازگشت وجه تراکنش‌های انجام شده
        </Typography>
      </Box>

      {/* Filters and Search */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                placeholder="جستجو در تراکنش‌ها..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            <Grid item xs={12} md={2}>
              <FormControl fullWidth>
                <InputLabel>وضعیت</InputLabel>
                <Select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  label="وضعیت"
                >
                  <MenuItem value="all">همه</MenuItem>
                  <MenuItem value="completed">تکمیل شده</MenuItem>
                  <MenuItem value="pending">در انتظار</MenuItem>
                  <MenuItem value="failed">ناموفق</MenuItem>
                  <MenuItem value="refunded">بازگشت شده</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={2}>
              <FormControl fullWidth>
                <InputLabel>نوع</InputLabel>
                <Select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  label="نوع"
                >
                  <MenuItem value="all">همه</MenuItem>
                  <MenuItem value="card2card">کارت به کارت</MenuItem>
                  <MenuItem value="paya">پایا</MenuItem>
                  <MenuItem value="satna">ساتنا</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={2}>
              <Button
                variant="outlined"
                fullWidth
                onClick={() => refetch()}
                startIcon={<Refresh />}
              >
                بروزرسانی
              </Button>
            </Grid>

            <Grid item xs={12} md={2}>
              <Button
                variant="contained"
                fullWidth
                onClick={handleRefundSelected}
                disabled={selectedTransfers.length === 0}
                startIcon={<Receipt />}
              >
                بازگشت انتخاب شده‌ها
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Transfers Table */}
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" fontWeight={600}>
              تراکنش‌ها
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={selectedTransfers.length === transfers.length && transfers.length > 0}
                    indeterminate={selectedTransfers.length > 0 && selectedTransfers.length < transfers.length}
                    onChange={handleSelectAll}
                  />
                }
                label="انتخاب همه"
              />
            </Box>
          </Box>

          {isLoading ? (
            <LinearProgress />
          ) : (
            <>
              <TableContainer component={Paper} sx={{ maxHeight: 600 }}>
                <Table stickyHeader>
                  <TableHead>
                    <TableRow>
                      <TableCell padding="checkbox">
                        <Checkbox
                          checked={selectedTransfers.length === transfers.length && transfers.length > 0}
                          indeterminate={selectedTransfers.length > 0 && selectedTransfers.length < transfers.length}
                          onChange={handleSelectAll}
                        />
                      </TableCell>
                      <TableCell>شماره مرجع</TableCell>
                      <TableCell>کارت مقصد</TableCell>
                      <TableCell>مبلغ</TableCell>
                      <TableCell>نوع</TableCell>
                      <TableCell>وضعیت</TableCell>
                      <TableCell>تاریخ</TableCell>
                      <TableCell>بازگشت خودکار</TableCell>
                      <TableCell>عملیات</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    <AnimatePresence>
                      {filteredTransfers.map((transfer: any, index: number) => (
                        <motion.tr
                          key={transfer.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -20 }}
                          transition={{ duration: 0.3, delay: index * 0.05 }}
                        >
                          <TableCell padding="checkbox">
                            <Checkbox
                              checked={selectedTransfers.includes(transfer.id)}
                              onChange={() => handleSelectTransfer(transfer.id)}
                            />
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" fontWeight={600}>
                              {transfer.reference_id}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {transfer.destination_card}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" fontWeight={600} color="primary.main">
                              {formatCurrency(transfer.amount)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={transfer.transfer_type === 'card2card' ? 'کارت به کارت' :
                                     transfer.transfer_type === 'paya' ? 'پایا' : 'ساتنا'}
                              size="small"
                              variant="outlined"
                            />
                          </TableCell>
                          <TableCell>
                            <Chip
                              icon={getStatusIcon(transfer.status)}
                              label={getStatusLabel(transfer.status)}
                              color={getStatusColor(transfer.status) as any}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {formatDate(transfer.created_at)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Timer fontSize="small" color="action" />
                              <Typography variant="body2">
                                {transfer.auto_refund_time} دقیقه
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', gap: 1 }}>
                              <Tooltip title="مشاهده جزئیات">
                                <IconButton
                                  size="small"
                                  onClick={() => handleViewDetails(transfer)}
                                >
                                  <Visibility />
                                </IconButton>
                              </Tooltip>
                              
                              {transfer.status === 'completed' && !transfer.is_refunded && (
                                <Tooltip title="بازگشت وجه">
                                  <IconButton
                                    size="small"
                                    color="primary"
                                    onClick={() => handleRefundSingle(transfer)}
                                  >
                                    <Receipt />
                                  </IconButton>
                                </Tooltip>
                              )}
                            </Box>
                          </TableCell>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  </TableBody>
                </Table>
              </TableContainer>

              {/* Pagination */}
              {totalPages > 1 && (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                  <Pagination
                    count={totalPages}
                    page={page}
                    onChange={(_, value) => setPage(value)}
                    color="primary"
                    showFirstButton
                    showLastButton
                  />
                </Box>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Refund Dialog */}
      <RefundConfirmation
        open={showRefundDialog}
        onClose={() => setShowRefundDialog(false)}
        onConfirm={handleRefund}
        transfers={selectedTransfers.length > 0 ? 
          transfers.filter((t: any) => selectedTransfers.includes(t.id)) : 
          selectedTransfer ? [selectedTransfer] : []}
      />

      {/* Details Dialog */}
      <TransferDetails
        open={showDetailsDialog}
        onClose={() => setShowDetailsDialog(false)}
        transfer={selectedTransfer}
      />
    </Box>
  );
};

export default RefundPage;