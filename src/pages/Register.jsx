import React, { useState, useEffect } from 'react';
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
  CssBaseline,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import {
  Email,
  Lock,
  Visibility,
  VisibilityOff,
  ArrowBack,
  Person,
  Phone
} from '@mui/icons-material';
import API from '../services/api';

// Create a light theme that matches the Landing and Login pages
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
    MuiSelect: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          backgroundColor: 'rgba(255, 255, 255, 0.6)',
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: 'rgba(27, 94, 32, 0.12)',
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: '#1b5e20',
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: '#1b5e20',
          },
        },
      },
    },
  },
});

function Register() {
  const navigate = useNavigate();
  
  // Form State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [roleId, setRoleId] = useState(2); // Default to Farmer
  const [cooperativeId, setCooperativeId] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Loaded Cooperatives State
  const [cooperatives, setCooperatives] = useState([]);
  
  // Show/Hide Password State
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // UI states
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Fetch Cooperatives on mount
  useEffect(() => {
    const fetchCooperatives = async () => {
      try {
        const response = await API.get('/api/auth/cooperatives');
        setCooperatives(response.data);
      } catch (err) {
        console.error('Không thể tải danh sách hợp tác xã:', err);
      }
    };
    fetchCooperatives();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    // Basic Validation
    if (!fullName || !email || !password || !confirmPassword) {
      setErrorMsg('Vui lòng điền đầy đủ các trường thông tin bắt buộc.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setErrorMsg('Email không đúng định dạng. Vui lòng kiểm tra lại.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Mật khẩu phải chứa ít nhất 6 ký tự.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Mật khẩu xác nhận không khớp.');
      return;
    }

    if (roleId === 2 && !cooperativeId) {
      setErrorMsg('Đăng ký tài khoản Nông dân bắt buộc phải chọn Hợp tác xã kiểm định liên kết.');
      return;
    }

    setLoading(true);

    try {
      const response = await API.post('/api/auth/register', {
        fullName,
        email,
        phone,
        roleId,
        cooperativeId: roleId === 2 ? Number(cooperativeId) : null,
        password
      });

      setSuccessMsg(response.data.message || 'Đăng ký tài khoản thành công! Vui lòng chờ Quản trị viên duyệt.');
      
      // Redirect to login page after a short delay
      setTimeout(() => {
        navigate('/login');
      }, 3000);

    } catch (err) {
      console.error(err);
      if (err.response && err.response.data) {
        if (err.response.data.message) {
          setErrorMsg(err.response.data.message);
        } else if (err.response.data.errors) {
          // Model Validation errors
          const errors = Object.values(err.response.data.errors).flat();
          setErrorMsg(errors.join(' '));
        } else {
          setErrorMsg('Đăng ký thất bại. Vui lòng kiểm tra lại thông tin.');
        }
      } else {
        setErrorMsg('Đăng ký thất bại. Vui lòng kiểm tra kết nối mạng.');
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

        <Container maxWidth="sm" sx={{ zIndex: 2, position: 'relative' }}>
          
          {/* Back button */}
          <Button 
            startIcon={<ArrowBack />} 
            onClick={() => navigate('/login')} 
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
            Quay lại Đăng nhập
          </Button>

          <Card sx={{ 
            border: '1px solid rgba(27, 94, 32, 0.08)', 
            borderRadius: '24px',
            background: 'rgba(255, 255, 255, 0.85)',
            backdropFilter: 'blur(16px)',
            boxShadow: '0 20px 40px -15px rgba(27, 94, 32, 0.08)',
          }}>
            <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
              
              {/* Header Title */}
              <Box sx={{ textAlign: 'center', mb: 3 }}>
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
                  Đăng ký tài khoản mới
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                  Trở thành một phần của chuỗi cung ứng trái cây minh bạch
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
                <Stack spacing={2.5}>
                  
                  <TextField
                    label="Họ và tên *"
                    variant="outlined"
                    fullWidth
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Person sx={{ color: 'primary.main' }} />
                        </InputAdornment>
                      ),
                    }}
                  />

                  <TextField
                    label="Địa chỉ Email *"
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
                    label="Số điện thoại"
                    variant="outlined"
                    fullWidth
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Phone sx={{ color: 'primary.main' }} />
                        </InputAdornment>
                      ),
                    }}
                  />

                  <FormControl fullWidth variant="outlined">
                    <InputLabel id="role-label" sx={{ color: 'text.secondary' }}>Vai trò trong chuỗi cung ứng *</InputLabel>
                    <Select
                      labelId="role-label"
                      label="Vai trò trong chuỗi cung ứng *"
                      value={roleId}
                      onChange={(e) => setRoleId(Number(e.target.value))}
                    >
                      <MenuItem value={2}>Nông dân (Farmer)</MenuItem>
                      <MenuItem value={3}>Hợp tác xã (Cooperative)</MenuItem>
                      <MenuItem value={4}>Doanh nghiệp (Enterprise)</MenuItem>
                    </Select>
                  </FormControl>

                  {roleId === 2 && (
                    <FormControl fullWidth variant="outlined" required>
                      <InputLabel id="cooperative-label" sx={{ color: 'text.secondary' }}>Hợp tác xã kiểm định liên kết *</InputLabel>
                      <Select
                        labelId="cooperative-label"
                        label="Hợp tác xã kiểm định liên kết *"
                        value={cooperativeId}
                        onChange={(e) => setCooperativeId(e.target.value)}
                      >
                        {cooperatives.map((coop) => (
                          <MenuItem key={coop.id} value={coop.id}>
                            {coop.fullName}
                          </MenuItem>
                        ))}
                        {cooperatives.length === 0 && (
                          <MenuItem disabled value="">
                            Không có hợp tác xã nào đang hoạt động
                          </MenuItem>
                        )}
                      </Select>
                    </FormControl>
                  )}

                  <TextField
                    label="Mật khẩu *"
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

                  <TextField
                    label="Xác nhận mật khẩu *"
                    variant="outlined"
                    type={showConfirmPassword ? 'text' : 'password'}
                    fullWidth
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Lock sx={{ color: 'primary.main' }} />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            edge="end"
                          >
                            {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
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
                      mt: 1,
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
                      'Đăng ký tài khoản'
                    )}
                  </Button>
                </Stack>
              </form>

              {/* Login link */}
              <Box sx={{ mt: 3, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                  Đã có tài khoản?{' '}
                  <Button 
                    variant="text" 
                    color="primary" 
                    onClick={() => navigate('/login')}
                    sx={{ p: 0, minWidth: 'auto', fontWeight: 700, textTransform: 'none', '&:hover': { background: 'transparent', textDecoration: 'underline' } }}
                  >
                    Đăng nhập ngay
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

export default Register;
