import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  LinearProgress,
  IconButton,
  Tooltip,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Divider,
} from '@mui/material';
import {
  AccountBalance,
  Payment,
  Receipt,
  TrendingUp,
  TrendingDown,
  Refresh,
  MoreVert,
  CreditCard,
  Security,
  Speed,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useQuery } from 'react-query';
import { bankingApi } from '@/services/api';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { StatCard } from '@/components/StatCard/StatCard';
import { RecentTransactions } from '@/components/RecentTransactions/RecentTransactions';
import { QuickActions } from '@/components/QuickActions/QuickActions';
import { SecurityStatus } from '@/components/SecurityStatus/SecurityStatus';

const Dashboard: React.FC = () => {
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch dashboard data
  const { data: dashboardData, isLoading, refetch } = useQuery(
    ['dashboard', refreshKey],
    () => bankingApi.getDashboardData(),
    {
      refetchInterval: 30000, // Refresh every 30 seconds
      staleTime: 10000,
    }
  );

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
    refetch();
  };

  const stats = [
    {
      title: 'موجودی کل',
      value: formatCurrency(dashboardData?.totalBalance || 0),
      icon: <AccountBalance />,
      color: 'primary',
      change: '+12.5%',
      changeType: 'positive',
    },
    {
      title: 'تراکنش‌های امروز',
      value: dashboardData?.todayTransactions || 0,
      icon: <Payment />,
      color: 'success',
      change: '+8.2%',
      changeType: 'positive',
    },
    {
      title: 'بازگشت وجه',
      value: formatCurrency(dashboardData?.totalRefunds || 0),
      icon: <Receipt />,
      color: 'warning',
      change: '+15.3%',
      changeType: 'positive',
    },
    {
      title: 'کارت‌های فعال',
      value: dashboardData?.activeCards || 0,
      icon: <CreditCard />,
      color: 'info',
      change: '+2.1%',
      changeType: 'positive',
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5,
      },
    },
  };

  if (isLoading) {
    return (
      <Box sx={{ width: '100%' }}>
        <LinearProgress />
      </Box>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h4" component="h1" fontWeight={700}>
            داشبورد
          </Typography>
          <Tooltip title="بروزرسانی">
            <IconButton onClick={handleRefresh} color="primary">
              <Refresh />
            </IconButton>
          </Tooltip>
        </Box>
        <Typography variant="body1" color="text.secondary">
          خوش آمدید! وضعیت حساب و تراکنش‌های شما را مشاهده کنید.
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {stats.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={stat.title}>
            <motion.div variants={itemVariants}>
              <StatCard {...stat} />
            </motion.div>
          </Grid>
        ))}
      </Grid>

      {/* Main Content Grid */}
      <Grid container spacing={3}>
        {/* Left Column */}
        <Grid item xs={12} lg={8}>
          {/* Recent Transactions */}
          <motion.div variants={itemVariants}>
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6" fontWeight={600}>
                    آخرین تراکنش‌ها
                  </Typography>
                  <IconButton size="small">
                    <MoreVert />
                  </IconButton>
                </Box>
                <RecentTransactions transactions={dashboardData?.recentTransactions || []} />
              </CardContent>
            </Card>
          </motion.div>

          {/* Quick Actions */}
          <motion.div variants={itemVariants}>
            <Card>
              <CardContent>
                <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
                  عملیات سریع
                </Typography>
                <QuickActions />
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        {/* Right Column */}
        <Grid item xs={12} lg={4}>
          {/* Security Status */}
          <motion.div variants={itemVariants}>
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
                  وضعیت امنیت
                </Typography>
                <SecurityStatus />
              </CardContent>
            </Card>
          </motion.div>

          {/* Account Summary */}
          <motion.div variants={itemVariants}>
            <Card>
              <CardContent>
                <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
                  خلاصه حساب
                </Typography>
                <List>
                  <ListItem>
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: 'primary.main' }}>
                        <AccountBalance />
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary="موجودی قابل برداشت"
                      secondary={formatCurrency(dashboardData?.availableBalance || 0)}
                    />
                  </ListItem>
                  <Divider />
                  <ListItem>
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: 'success.main' }}>
                        <TrendingUp />
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary="درآمد ماهانه"
                      secondary={formatCurrency(dashboardData?.monthlyIncome || 0)}
                    />
                  </ListItem>
                  <Divider />
                  <ListItem>
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: 'warning.main' }}>
                        <TrendingDown />
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary="هزینه ماهانه"
                      secondary={formatCurrency(dashboardData?.monthlyExpenses || 0)}
                    />
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>
      </Grid>

      {/* Performance Metrics */}
      <motion.div variants={itemVariants}>
        <Card sx={{ mt: 3 }}>
          <CardContent>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
              عملکرد سیستم
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="primary" fontWeight={700}>
                    99.9%
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    در دسترس بودن
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} md={4}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="success.main" fontWeight={700}>
                    <Speed sx={{ fontSize: 40, verticalAlign: 'middle', mr: 1 }} />
                    0.8s
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    زمان پاسخ
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} md={4}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="info.main" fontWeight={700}>
                    <Security sx={{ fontSize: 40, verticalAlign: 'middle', mr: 1 }} />
                    A+
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    سطح امنیت
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
};

export default Dashboard;