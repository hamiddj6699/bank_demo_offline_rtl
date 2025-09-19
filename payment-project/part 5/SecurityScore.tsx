import React from 'react';
import {
  Box,
  Typography,
  LinearProgress,
  Chip,
  Avatar,
  useTheme,
} from '@mui/material';
import {
  Security,
  CheckCircle,
  Warning,
  Error,
} from '@mui/icons-material';
import { motion } from 'framer-motion';

interface SecurityScoreProps {
  score: number;
  showDetails?: boolean;
}

export const SecurityScore: React.FC<SecurityScoreProps> = ({
  score,
  showDetails = true,
}) => {
  const theme = useTheme();

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'success';
    if (score >= 60) return 'warning';
    return 'error';
  };

  const getScoreIcon = (score: number) => {
    if (score >= 80) return <CheckCircle />;
    if (score >= 60) return <Warning />;
    return <Error />;
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'عالی';
    if (score >= 60) return 'خوب';
    if (score >= 40) return 'متوسط';
    return 'ضعیف';
  };

  const getScoreDescription = (score: number) => {
    if (score >= 80) return 'امنیت بسیار بالا - تراکنش کاملاً ایمن';
    if (score >= 60) return 'امنیت خوب - تراکنش ایمن';
    if (score >= 40) return 'امنیت متوسط - احتیاط کنید';
    return 'امنیت پایین - توصیه نمی‌شود';
  };

  const color = getScoreColor(score);
  const icon = getScoreIcon(score);
  const label = getScoreLabel(score);
  const description = getScoreDescription(score);

  return (
    <Box>
      {/* Main Score Display */}
      <Box sx={{ textAlign: 'center', mb: 2 }}>
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Avatar
            sx={{
              bgcolor: `${color}.main`,
              width: 80,
              height: 80,
              mx: 'auto',
              mb: 2,
            }}
          >
            {icon}
          </Avatar>
        </motion.div>

        <Typography variant="h3" fontWeight={700} color={`${color}.main`} sx={{ mb: 1 }}>
          {score}/100
        </Typography>

        <Chip
          label={label}
          color={color as any}
          variant="outlined"
          size="large"
          sx={{ mb: 1 }}
        />

        <Typography variant="body2" color="text.secondary">
          {description}
        </Typography>
      </Box>

      {/* Progress Bar */}
      <Box sx={{ mb: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
          <Typography variant="body2" color="text.secondary">
            سطح امنیت
          </Typography>
          <Typography variant="body2" fontWeight={600}>
            {Math.round((score / 100) * 100)}%
          </Typography>
        </Box>
        
        <LinearProgress
          variant="determinate"
          value={score}
          sx={{
            height: 10,
            borderRadius: 5,
            backgroundColor: theme.palette.grey[200],
            '& .MuiLinearProgress-bar': {
              borderRadius: 5,
            },
          }}
        />
      </Box>

      {/* Score Breakdown */}
      {showDetails && (
        <Box>
          <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
            جزئیات امتیاز
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {/* Amount Score */}
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2">امنیت مبلغ</Typography>
                <Typography variant="body2" fontWeight={600}>
                  {score >= 80 ? 'عالی' : score >= 60 ? 'خوب' : 'متوسط'}
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={Math.min(100, score + 10)}
                sx={{ height: 6, borderRadius: 3 }}
                color={score >= 80 ? 'success' : score >= 60 ? 'warning' : 'error'}
              />
            </Box>

            {/* Time Score */}
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2">امنیت زمان</Typography>
                <Typography variant="body2" fontWeight={600}>
                  {score >= 70 ? 'عالی' : 'خوب'}
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={Math.min(100, score + 15)}
                sx={{ height: 6, borderRadius: 3 }}
                color="success"
              />
            </Box>

            {/* Pattern Score */}
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2">الگوی کارت</Typography>
                <Typography variant="body2" fontWeight={600}>
                  {score >= 75 ? 'عالی' : 'خوب'}
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={Math.min(100, score + 20)}
                sx={{ height: 6, borderRadius: 3 }}
                color="success"
              />
            </Box>
          </Box>
        </Box>
      )}

      {/* Security Tips */}
      {score < 80 && (
        <Box sx={{ mt: 3, p: 2, bgcolor: 'warning.50', borderRadius: 2 }}>
          <Typography variant="subtitle2" fontWeight={600} color="warning.main" sx={{ mb: 1 }}>
            نکات امنیتی:
          </Typography>
          <Typography variant="body2" color="text.secondary">
            • مبلغ تراکنش را بررسی کنید
            • شماره کارت مقصد را دوباره چک کنید
            • در صورت شک، تراکنش را لغو کنید
          </Typography>
        </Box>
      )}
    </Box>
  );
};