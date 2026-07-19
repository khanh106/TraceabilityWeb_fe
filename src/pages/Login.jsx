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
  ArrowBack
} from '@mui/icons-material';
import API from '../services/api';

// Create a light theme that matches the Landing page's organic design
const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1b5e20', // Forest Green
      light: '#2e7d32',
      dark: '#0e3a0e',
    },
    secondary: {
      main: '#ff9800', // Fruit Orange
      light: '#ffb74d',
      dark: '#f57c00',
    },
    background: {
      default: '#fcfdf9', // Organic light cream
      paper: '#ffffff',
    },
    text: {
      primary: '#1e293b',
      secondary: '#64748b',
    },
  },
  typography: {
    fontFamily: "'Lexend', 'Inter', sans-serif",
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 30,
          textTransform: 'none',
          fontWeight: 700,
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'translateY(-2px)',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 16,
            backgroundColor: 'rgba(255, 255, 255, 0.6)',
            '& fieldset': {
              borderColor: 'rgba(27, 94, 32, 0.12)',
            },
            '&:hover fieldset': {
              borderColor: '#1b5e20',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#1b5e20',
            },
          },
        },
      },
    },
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
        backgroundImage: "linear-gradient(rgba(254, 252, 245, 0.9), rgba(254, 252, 245, 0.9)), url('/hero_background.png')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
        py: 6,
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Subtle background glow decoration */}
        <Box sx={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          width: '600px',
          height: '600px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(200, 230, 201, 0.25) 0%, rgba(200, 230, 201, 0) 70%)',
          filter: 'blur(100px)',
          zIndex: 1,
          pointerEvents: 'none'
        }} />

        {/* Dotted grids decorations */}
        <Box sx={{
          position: 'absolute',
          left: '5%',
          top: '15%',
          width: '120px',
          height: '240px',
          backgroundImage: 'radial-gradient(rgba(46, 125, 50, 0.15) 1.5px, transparent 1.5px)',
          backgroundSize: '18px 18px',
          zIndex: 1,
          display: { xs: 'none', md: 'block' }
        }} />
        <Box sx={{
          position: 'absolute',
          right: '5%',
          bottom: '15%',
          width: '120px',
          height: '240px',
          backgroundImage: 'radial-gradient(rgba(46, 125, 50, 0.15) 1.5px, transparent 1.5px)',
          backgroundSize: '18px 18px',
          zIndex: 1,
          display: { xs: 'none', md: 'block' }
        }} />

        <Container maxWidth="xs" sx={{ zIndex: 2, position: 'relative' }}>
          
          {/* Back button */}
          <Button 
            startIcon={<ArrowBack />} 
            onClick={() => navigate('/')} 
            sx={{ 
              mb: 3, 
              color: 'text.secondary',
              fontWeight: 700,
              fontSize: '0.9rem',
              '&:hover': {
                color: 'primary.main',
                background: 'rgba(27, 94, 32, 0.04)',
                transform: 'translateX(-4px)'
              }
            }}
          >
            Quay lại trang chủ
          </Button>

          <Card sx={{ 
            border: '1px solid rgba(27, 94, 32, 0.08)', 
            borderRadius: '24px',
            background: 'rgba(255, 255, 255, 0.85)',
            backdropFilter: 'blur(16px)',
            boxShadow: '0 20px 40px -15px rgba(27, 94, 32, 0.08)',
          }}>
            <CardContent sx={{ p: 4 }}>
              
              {/* Header Title */}
              <Box sx={{ textAlign: 'center', mb: 4 }}>
                <Box
                  component="img"
                  src="/logo.png"
                  alt="FruitChain Logo"
                  sx={{
                    height: { xs: 44, sm: 50 },
                    width: 'auto',
                    objectFit: 'contain',
                    mb: 2.5,
                    mx: 'auto',
                    display: 'block'
                  }}
                />
                <Typography variant="h5" sx={{ fontWeight: 800, color: 'primary.main', mb: 1, fontFamily: "'Lexend', sans-serif" }}>
                  Đăng nhập Hệ thống
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                  Nhập tài khoản để quản trị chuỗi cung ứng
                </Typography>
              </Box>

              {/* Feedback Alerts */}
              {errorMsg && (
                <Alert severity="error" sx={{ mb: 3, borderRadius: '12px', fontWeight: 600 }}>
                  {errorMsg}
                </Alert>
              )}
              {successMsg && (
                <Alert severity="success" sx={{ mb: 3, borderRadius: '12px', fontWeight: 600 }}>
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
                          <Email sx={{ color: 'primary.main' }} />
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
                          <Lock sx={{ color: 'primary.main' }} />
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
                    size="large"
                    fullWidth
                    disabled={loading}
                    sx={{ 
                      py: 1.75, 
                      fontSize: '1rem',
                      bgcolor: '#ff9800',
                      color: '#ffffff',
                      boxShadow: '0 4px 14px rgba(255, 152, 0, 0.4)',
                      '&:hover': {
                        bgcolor: '#f57c00',
                        boxShadow: '0 6px 20px rgba(255, 152, 0, 0.6)'
                      }
                    }}
                  >
                    {loading ? (
                      <CircularProgress size={24} color="inherit" />
                    ) : (
                      'Đăng nhập'
                    )}
                  </Button>
                </Stack>
              </form>

              {/* Register link */}
              <Box sx={{ mt: 3, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                  Chưa có tài khoản?{' '}
                  <Button 
                    variant="text" 
                    color="primary" 
                    onClick={() => navigate('/register')}
                    sx={{ p: 0, minWidth: 'auto', fontWeight: 700, textTransform: 'none', '&:hover': { background: 'transparent', textDecoration: 'underline' } }}
                  >
                    Đăng ký ngay
                  </Button>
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
