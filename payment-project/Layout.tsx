import React, { useState } from 'react';
    import { Outlet, useNavigate, useLocation } from 'react-router-dom';
    import {
    AppBar,
    Toolbar,
    Typography,
    Drawer,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    IconButton,
    Box,
    Avatar,
    Menu,
    MenuItem,
    useTheme,
    useMediaQuery,
    Badge,
    Tooltip,
    } from '@mui/material';
    import {
    Menu as MenuIcon,
    Dashboard,
    AccountBalance,
    Payment,
    Receipt,
    CreditCard,
    Person,
    Notifications,
    Brightness4,
    Brightness7,
    Logout,
    Settings,
    } from '@mui/icons-material';
    import { motion, AnimatePresence } from 'framer-motion';
    import { useAuth } from '@/hooks/useAuth';
    import { useNotifications } from '@/hooks/useNotifications';

    const drawerWidth = 280;

    const Layout: React.FC = () => {
    const [mobileOpen, setMobileOpen] = useState(false);
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
        const theme = useTheme();
        const isMobile = useMediaQuery(theme.breakpoints.down('md'));
        const navigate = useNavigate();
        const location = useLocation();
        const { user, logout, toggleTheme, themeMode } = useAuth();
        const { unreadCount } = useNotifications();

        const menuItems = [
        { text: 'داشبورد', icon:
        <Dashboard />, path: '/' },
        { text: 'انتقال وجه', icon:
        <Payment />, path: '/transfer' },
        { text: 'استرداد وجه', icon:
        <Receipt />, path: '/refund' },
        { text: 'مدیریت کارت‌ها', icon:
        <CreditCard />, path: '/cards' },
        { text: 'حساب‌های بانکی', icon:
        <AccountBalance />, path: '/accounts' },
        { text: 'پروفایل', icon:
        <Person />, path: '/profile' },
        ];

        const handleDrawerToggle = () => {
        setMobileOpen(!mobileOpen);
        };

        const handleProfileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
            setAnchorEl(event.currentTarget);
            };

            const handleProfileMenuClose = () => {
            setAnchorEl(null);
            };

            const handleLogout = () => {
            logout();
            handleProfileMenuClose();
            navigate('/login');
            };

            const handleNavigation = (path: string) => {
            navigate(path);
            if (isMobile) {
            setMobileOpen(false);
            }
            };

            const drawer = (
            <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                {/* Logo Section */}
                <Box sx={{
          p: 3,
          textAlign: 'center',
          borderBottom: `1px solid ${theme.palette.divider}`,
        }}>
                    <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5 }}>
                        <Typography variant="h4" component="h1" sx={{
              fontWeight: 700,
              background: 'linear-gradient(45deg, #1976d2, #42a5f5)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
                            بانک هوشمند
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                            سیستم انتقال وجه پیشرفته
                        </Typography>
                    </motion.div>
                </Box>

                {/* Navigation Menu */}
                <List sx={{ flex: 1, px: 2, py: 1 }}>
                    {menuItems.map((item, index) => (
                    <motion.div key={item.text} initial={{ x: -50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.3, delay: index * 0.1 }}>
                        <ListItem button onClick={()=> handleNavigation(item.path)}
                            sx={{
                mb: 1,
                borderRadius: 2,
                backgroundColor: location.pathname === item.path 
                  ? theme.palette.primary.main 
                  : 'transparent',
                color: location.pathname === item.path 
                  ? theme.palette.primary.contrastText 
                  : theme.palette.text.primary,
                '&:hover': {
                  backgroundColor: location.pathname === item.path 
                    ? theme.palette.primary.dark 
                    : theme.palette.action.hover,
                },
                transition: 'all 0.3s ease',
              }}
                            >
                            <ListItemIcon sx={{
                  color: location.pathname === item.path 
                    ? theme.palette.primary.contrastText 
                    : theme.palette.text.secondary,
                }}>
                                {item.icon}
                            </ListItemIcon>
                            <ListItemText primary={item.text} primaryTypographyProps={{
                  fontWeight: location.pathname === item.path ? 600 : 400,
                }} />
                        </ListItem>
                    </motion.div>
                    ))}
                </List>

                {/* User Info */}
                <Box sx={{
          p: 2,
          borderTop: `1px solid ${theme.palette.divider}`,
        }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <Avatar sx={{
              width: 40,
              height: 40,
              bgcolor: theme.palette.primary.main,
              mr: 2,
            }}>
                            {user?.username?.charAt(0).toUpperCase()}
                        </Avatar>
                        <Box sx={{ flex: 1 }}>
                            <Typography variant="subtitle2" fontWeight={600}>
                                {user?.username}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                کاربر فعال
                            </Typography>
                        </Box>
                    </Box>
                </Box>
            </Box>
            );

            return (
            <Box sx={{ display: 'flex', minHeight: '100vh' }}>
                {/* App Bar */}
                <AppBar position="fixed" sx={{
          width: { md: `calc(100% - ${drawerWidth}px)` },
          ml: { md: `${drawerWidth}px` },
          backgroundColor: theme.palette.background.paper,
          color: theme.palette.text.primary,
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        }}>
                    <Toolbar>
                        <IconButton color="inherit" aria-label="open drawer" edge="start" onClick={handleDrawerToggle} sx={{ mr: 2, display: { md: 'none' } }}>
                            <MenuIcon />
                        </IconButton>

                        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
                            {menuItems.find(item => item.path === location.pathname)?.text || 'بانک هوشمند'}
                        </Typography>

                        {/* Right Side Actions */}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {/* Theme Toggle */}
                            <Tooltip title="تغییر تم">
                                <IconButton onClick={toggleTheme} color="inherit">
                                    {themeMode === 'dark' ?
                                    <Brightness7 /> :
                                    <Brightness4 />}
                                </IconButton>
                            </Tooltip>

                            {/* Notifications */}
                            <Tooltip title="اعلان‌ها">
                                <IconButton color="inherit">
                                    <Badge badgeContent={unreadCount} color="error">
                                        <Notifications />
                                    </Badge>
                                </IconButton>
                            </Tooltip>

                            {/* Profile Menu */}
                            <Tooltip title="پروفایل">
                                <IconButton onClick={handleProfileMenuOpen} sx={{ ml: 1 }}>
                                    <Avatar sx={{
                    width: 32,
                    height: 32,
                    bgcolor: theme.palette.primary.main,
                  }}>
                                        {user?.username?.charAt(0).toUpperCase()}
                                    </Avatar>
                                </IconButton>
                            </Tooltip>
                        </Box>
                    </Toolbar>
                </AppBar>

                {/* Drawer */}
                <Box component="nav" sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}>
                    <Drawer variant={isMobile ? 'temporary' : 'permanent' } open={isMobile ? mobileOpen : true} onClose={handleDrawerToggle} ModalProps={{
            keepMounted: true,
          }} sx={{
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: drawerWidth,
              backgroundColor: theme.palette.background.paper,
              borderRight: `1px solid ${theme.palette.divider}`,
            },
          }}>
                        {drawer}
                    </Drawer>
                </Box>

                {/* Main Content */}
                <Box component="main" sx={{
          flexGrow: 1,
          width: { md: `calc(100% - ${drawerWidth}px)` },
          mt: '64px',
          p: 3,
        }}>
                    <AnimatePresence mode="wait">
                        <motion.div key={location.pathname} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
                            <Outlet />
                        </motion.div>
                    </AnimatePresence>
                </Box>

                {/* Profile Menu */}
                <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleProfileMenuClose} anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }} transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}>
                    <MenuItem onClick={()=> navigate('/profile')}>
                    <ListItemIcon>
                        <Person fontSize="small" />
                    </ListItemIcon>
                    پروفایل
                    </MenuItem>
                    <MenuItem onClick={()=> navigate('/settings')}>
                    <ListItemIcon>
                        <Settings fontSize="small" />
                    </ListItemIcon>
                    تنظیمات
                    </MenuItem>
                    <MenuItem onClick={handleLogout}>
                    <ListItemIcon>
                        <Logout fontSize="small" />
                    </ListItemIcon>
                    خروج
                    </MenuItem>
                </Menu>
            </Box>
            );
            };

            export default Layout;