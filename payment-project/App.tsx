import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline, Box } from '@mui/material';
import { QueryClient, QueryClientProvider } from 'react-query';
import { Toaster } from 'react-hot-toast';

// Components
import Layout from './components/Layout/Layout';
import Dashboard from './pages/Dashboard/Dashboard';
import TransferMoney from './pages/TransferMoney/TransferMoney';
import RefundPage from './pages/RefundPage/RefundPage';
import CardManagement from './pages/CardManagement/CardManagement';
import Profile from './pages/Profile/Profile';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';

// Hooks
import { useAuth } from './hooks/useAuth';

// Theme
import { lightTheme, darkTheme } from './theme';

// Styles
import './styles/global.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

function App() {
  const { isAuthenticated, themeMode } = useAuth();
  const theme = createTheme(themeMode === 'dark' ? darkTheme : lightTheme);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Box className="app-container">
          <Router>
            <Routes>
              {!isAuthenticated ? (
                <>
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="*" element={<Login />} />
                </>
              ) : (
                <Route path="/" element={<Layout />}>
                  <Route index element={<Dashboard />} />
                  <Route path="transfer" element={<TransferMoney />} />
                  <Route path="refund" element={<RefundPage />} />
                  <Route path="cards" element={<CardManagement />} />
                  <Route path="profile" element={<Profile />} />
                </Route>
              )}
            </Routes>
          </Router>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: theme.palette.background.paper,
                color: theme.palette.text.primary,
                border: `1px solid ${theme.palette.divider}`,
              },
            }}
          />
        </Box>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;