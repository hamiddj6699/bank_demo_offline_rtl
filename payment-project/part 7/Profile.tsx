import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  TextField,
  Avatar,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Chip,
  Switch,
  FormControlLabel,
  Alert,
  useTheme,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Person,
  Security,
  Notifications,
  Language,
  Edit,
  Save,
  Cancel,
  Visibility,
  VisibilityOff,
  Lock,
  Shield,
  VerifiedUser,
  Warning,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useAuth } from '@/hooks/useAuth';
import { bankingApi } from '@/services/api';
import { toast } from 'react-hot-toast';

const Profile: React.FC = () => {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [showSecurityDialog, setShowSecurityDialog] = useState(false);
  
  // Form states
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });

  // Settings states
  const [settings, setSettings] = useState({
    twoFactorEnabled: user?.twoFactorEnabled || false,
    emailNotifications: true,
    smsNotifications: true,
    pushNotifications: true,
    language: 'fa',
    theme: 'auto',
  });

  // Fetch user profile
  const { data: profileData, isLoading } = useQuery(
    ['userProfile'],
    () => bankingApi.getUserProfile(),
    {
      enabled: !!user,
    }
  );

  // Update profile mutation
  const updateProfileMutation = useMutation(
    (data: any) => bankingApi.updateProfile(data),
    {
      onSuccess: (data) => {
        toast.success('پروفایل با موفقیت بروزرسانی شد!');
        setIsEditing(false);
        updateUser(data);
        queryClient.invalidateQueries(['userProfile']);
      },
      onError: (error: any) => {
        toast.error(error.response?.data?.error || 'خطا در بروزرسانی پروفایل');
      },
    }
  );

  // Update settings mutation
  const updateSettingsMutation = useMutation(
    (data: any) => bankingApi.updateSettings(data),
    {
      onSuccess: () => {
        toast.success('تنظیمات با موفقیت بروزرسانی شد!');
        queryClient.invalidateQueries(['userProfile']);
      },
      onError: (error: any) => {
        toast.error(error.response?.data?.error || 'خطا در بروزرسانی تنظیمات');
      },
    }
  );

  const handleSave = () => {
    updateProfileMutation.mutate(formData);
  };

  const handleCancel = () => {
    setFormData({
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      phone: user?.phone || '',
      address: user?.address || '',
    });
    setIsEditing(false);
  };

  const handleSettingChange = (setting: string, value: any) => {
    const newSettings = { ...settings, [setting]: value };
    setSettings(newSettings);
    updateSettingsMutation.mutate(newSettings);
  };

  const getSecurityLevel = () => {
    let score = 0;
    if (settings.twoFactorEnabled) score += 40;
    if (user?.emailVerified) score += 30;
    if (user?.phoneVerified) score += 30;
    
    if (score >= 80) return { level: 'عالی', color: 'success', icon: <Shield /> };
    if (score >= 60) return { level: 'خوب', color: 'warning', icon: <Security /> };
    return { level: 'متوسط', color: 'error', icon: <Warning /> };
  };

  const securityLevel = getSecurityLevel();

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" fontWeight={700} sx={{ mb: 1 }}>
          پروفایل کاربری
        </Typography>
        <Typography variant="body1" color="text.secondary">
          مدیریت اطلاعات شخصی و تنظیمات حساب کاربری
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Left Column - Profile Information */}
        <Grid item xs={12} lg={8}>
          {/* Basic Profile */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                  <Typography variant="h6" fontWeight={600}>
                    اطلاعات شخصی
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    {isEditing ? (
                      <>
                        <Button
                          variant="contained"
                          onClick={handleSave}
                          startIcon={<Save />}
                          disabled={updateProfileMutation.isLoading}
                        >
                          ذخیره
                        </Button>
                        <Button
                          variant="outlined"
                          onClick={handleCancel}
                          startIcon={<Cancel />}
                        >
                          لغو
                        </Button>
                      </>
                    ) : (
                      <Button
                        variant="outlined"
                        onClick={() => setIsEditing(true)}
                        startIcon={<Edit />}
                      >
                        ویرایش
                      </Button>
                    )}
                  </Box>
                </Box>

                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="نام"
                      value={formData.firstName}
                      onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                      disabled={!isEditing}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="نام خانوادگی"
                      value={formData.lastName}
                      onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                      disabled={!isEditing}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="ایمیل"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      disabled={!isEditing}
                      InputProps={{
                        endAdornment: user?.emailVerified && (
                          <Tooltip title="ایمیل تایید شده">
                            <VerifiedUser color="success" />
                          </Tooltip>
                        ),
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="شماره تلفن"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      disabled={!isEditing}
                      InputProps={{
                        endAdornment: user?.phoneVerified && (
                          <Tooltip title="تلفن تایید شده">
                            <VerifiedUser color="success" />
                          </Tooltip>
                        ),
                      }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="آدرس"
                      multiline
                      rows={3}
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      disabled={!isEditing}
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </motion.div>

          {/* Account Statistics */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" fontWeight={600} sx={{ mb: 3 }}>
                  آمار حساب
                </Typography>

                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6} md={3}>
                    <Box sx={{ textAlign: 'center', p: 2 }}>
                      <Typography variant="h4" fontWeight={700} color="primary.main" sx={{ mb: 1 }}>
                        {profileData?.totalTransfers || 0}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        کل تراکنش‌ها
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <Box sx={{ textAlign: 'center', p: 2 }}>
                      <Typography variant="h4" fontWeight={700} color="success.main" sx={{ mb: 1 }}>
                        {profileData?.successfulTransfers || 0}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        تراکنش‌های موفق
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <Box sx={{ textAlign: 'center', p: 2 }}>
                      <Typography variant="h4" fontWeight={700} color="warning.main" sx={{ mb: 1 }}>
                        {profileData?.totalRefunds || 0}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        کل بازگشت‌ها
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <Box sx={{ textAlign: 'center', p: 2 }}>
                      <Typography variant="h4" fontWeight={700} color="info.main" sx={{ mb: 1 }}>
                        {profileData?.activeCards || 0}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        کارت‌های فعال
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        {/* Right Column - Settings & Security */}
        <Grid item xs={12} lg={4}>
          {/* Profile Avatar */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <Card sx={{ mb: 3 }}>
              <CardContent sx={{ textAlign: 'center' }}>
                <Avatar
                  sx={{
                    width: 100,
                    height: 100,
                    mx: 'auto',
                    mb: 2,
                    bgcolor: 'primary.main',
                    fontSize: '2rem',
                  }}
                >
                  {user?.firstName?.charAt(0) || user?.username?.charAt(0) || 'U'}
                </Avatar>
                <Typography variant="h6" fontWeight={600} sx={{ mb: 1 }}>
                  {user?.firstName} {user?.lastName}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {user?.email}
                </Typography>
                <Chip
                  label={`سطح امنیت: ${securityLevel.level}`}
                  color={securityLevel.color as any}
                  icon={securityLevel.icon}
                  variant="outlined"
                />
              </CardContent>
            </Card>
          </motion.div>

          {/* Security Settings */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
          >
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
                  امنیت
                </Typography>

                <List>
                  <ListItem>
                    <ListItemIcon>
                      <Security />
                    </ListItemIcon>
                    <ListItemText
                      primary="احراز هویت دو مرحله‌ای"
                      secondary="افزایش امنیت حساب"
                    />
                    <Switch
                      checked={settings.twoFactorEnabled}
                      onChange={(e) => handleSettingChange('twoFactorEnabled', e.target.checked)}
                    />
                  </ListItem>
                  
                  <ListItem>
                    <ListItemIcon>
                      <Lock />
                    </ListItemIcon>
                    <ListItemText
                      primary="تغییر رمز عبور"
                      secondary="به‌روزرسانی رمز عبور"
                    />
                    <Button
                      size="small"
                      onClick={() => setShowPasswordDialog(true)}
                    >
                      تغییر
                    </Button>
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </motion.div>

          {/* Notification Settings */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.8 }}
          >
            <Card>
              <CardContent>
                <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
                  اعلان‌ها
                </Typography>

                <List>
                  <ListItem>
                    <ListItemIcon>
                      <Notifications />
                    </ListItemIcon>
                    <ListItemText
                      primary="اعلان‌های ایمیل"
                      secondary="دریافت اعلان از طریق ایمیل"
                    />
                    <Switch
                      checked={settings.emailNotifications}
                      onChange={(e) => handleSettingChange('emailNotifications', e.target.checked)}
                    />
                  </ListItem>
                  
                  <ListItem>
                    <ListItemIcon>
                      <Notifications />
                    </ListItemIcon>
                    <ListItemText
                      primary="اعلان‌های پیامک"
                      secondary="دریافت اعلان از طریق پیامک"
                    />
                    <Switch
                      checked={settings.smsNotifications}
                      onChange={(e) => handleSettingChange('smsNotifications', e.target.checked)}
                    />
                  </ListItem>
                  
                  <ListItem>
                    <ListItemIcon>
                      <Notifications />
                    </ListItemIcon>
                    <ListItemText
                      primary="اعلان‌های درون برنامه"
                      secondary="دریافت اعلان در برنامه"
                    />
                    <Switch
                      checked={settings.pushNotifications}
                      onChange={(e) => handleSettingChange('pushNotifications', e.target.checked)}
                    />
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>
      </Grid>

      {/* Password Change Dialog */}
      <Dialog
        open={showPasswordDialog}
        onClose={() => setShowPasswordDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>تغییر رمز عبور</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            برای تغییر رمز عبور، رمز عبور فعلی و رمز عبور جدید را وارد کنید.
          </Typography>
          {/* Password change form would go here */}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowPasswordDialog(false)}>لغو</Button>
          <Button variant="contained">تایید</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Profile;