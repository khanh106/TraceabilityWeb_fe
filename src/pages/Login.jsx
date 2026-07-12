import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Box,
  Typography,
  Card,
  CardContent,
  TextField,
  Button,
  Alert,
  Stack,
  InputAdornment,
  IconButton,
  CircularProgress,
  ThemeProvider,
  createTheme,
  CssBaseline
} from '@mui/material';
import {
  Email,
  Lock,
  Visibility,
  VisibilityOff,
  AccountTree,
  ArrowBack
} from '@mui/icons-material';
import API from '../services/api';

// Re-use the same styling theme
const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#2e7d32', // Forest Green
      light: '#4caf50',
      dark: '#1b5e20',
    },
    secondary: {
      main: '#00b0ff', // Vivid Blue for Blockchain/AI
      light: '#33c9dc',
      dark: '#005b9f',
    },
    background: {
      default: '#0a192f', // Deep dark blue-gray
      paper: '#112240', // Lighter container bg
    },
    text: {
      primary: '#f8fafc',
      secondary: '#94a3b8',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
  },
});

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // UI states
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    // Basic frontend validation
    if (!email || !password) {
      setErrorMsg('Vui lòng điền đầy đủ Email và Mật khẩu.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setErrorMsg('Email không hợp lệ. Vui lòng kiểm tra lại.');
      return;
    }

    setLoading(true);

    try {
      const response = await API.post('/api/auth/login', {
        email,
        password
      });

      // Save token and user details to localStorage
      const { token, user } = response.data;
      localStorage.setItem('token', token);
      
      // Fallback user if backend didn't return full object
      const userData = user || {
        email: email,
        fullName: email === 'admin@example.com' ? 'Administrator' : 'User',
        role: email === 'admin@example.com' ? 'Admin' : 'User'
      };
      
      localStorage.setItem('user', JSON.stringify(userData));
      
      setSuccessMsg(response.data.message || 'Đăng nhập thành công! Đang chuyển hướng...');
      
      // Redirect to dashboard after a short delay
      setTimeout(() => {
        navigate('/dashboard');
      }, 1000);

    } catch (err) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.message) {
        setErrorMsg(err.response.data.message);
      } else {
        setErrorMsg('Đăng nhập thất bại. Vui lòng kiểm tra lại kết nối mạng hoặc thông tin tài khoản.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(circle at 50% 50%, rgba(0, 176, 255, 0.1) 0%, rgba(10, 25, 47, 0) 70%)',
        py: 4
      }}>
        <Container maxWidth="xs">
          
          {/* Back button */}
          <Button 
            startIcon={<ArrowBack />} 
            onClick={() => navigate('/')} 
            sx={{ mb: 2, color: 'text.secondary' }}
          >
            Quay lại trang chủ
          </Button>

          <Card sx={{ border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 4 }}>
            <CardContent sx={{ p: 4 }}>
              
              {/* Header Title */}
              <Box sx={{ textAlign: 'center', mb: 4 }}>
                <Stack direction="row" spacing={1} justifyContent="center" alignItems="center" sx={{ mb: 2 }}>
                  <AccountTree sx={{ color: '#00b0ff', fontSize: 32 }} />
                  <Typography variant="h5" sx={{ fontWeight: 800, letterSpacing: '0.05em' }}>
                    FRUIT<span style={{ color: '#00b0ff' }}>CHAIN</span>
                  </Typography>
                </Stack>
                <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
                  Đăng nhập Hệ thống
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Nhập tài khoản để quản trị chuỗi cung ứng
                </Typography>
              </Box>

              {/* Feedback Alerts */}
              {errorMsg && (
                <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
                  {errorMsg}
                </Alert>
              )}
              {successMsg && (
                <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }}>
                  {successMsg}
                </Alert>
              )}

              {/* Form Input fields */}
              <form onSubmit={handleSubmit}>
                <Stack spacing={3}>
                  <TextField
                    label="Địa chỉ Email"
                    variant="outlined"
                    type="email"
                    fullWidth
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Email color="action" />
                        </InputAdornment>
                      ),
                    }}
                  />
                  <TextField
                    label="Mật khẩu"
                    variant="outlined"
                    type={showPassword ? 'text' : 'password'}
                    fullWidth
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Lock color="action" />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowPassword(!showPassword)}
                            edge="end"
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      )
                    }}
                  />

                  <Button
                    type="submit"
                    variant="contained"
                    color="secondary"
                    size="large"
                    fullWidth
                    disabled={loading}
                    sx={{ py: 1.5, fontSize: '1rem' }}
                  >
                    {loading ? (
                      <CircularProgress size={24} color="inherit" />
                    ) : (
                      'Đăng nhập'
                    )}
                  </Button>
                </Stack>
              </form>

              {/* Development note */}
              <Box sx={{ mt: 3, p: 2, bgcolor: 'rgba(255,255,255,0.03)', borderRadius: 2, border: '1px dashed rgba(255,255,255,0.08)' }}>
                <Typography variant="caption" display="block" color="text.secondary" align="center">
                  <b>Tài khoản thử nghiệm Admin:</b> admin@example.com / 123456
                </Typography>
              </Box>

            </CardContent>
          </Card>
        </Container>
      </Box>
    </ThemeProvider>
  );
}

export default Login;
