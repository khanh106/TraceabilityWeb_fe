import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  AppBar,
  Toolbar,
  Stack,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Snackbar,
  Alert,
  ThemeProvider,
  createTheme,
  CssBaseline
} from '@mui/material';
import {
  AccountTree,
  ArrowBack,
  Refresh,
  Agriculture,
  Add,
  HomeWork
} from '@mui/icons-material';
import API from '../services/api';

// Create a light theme that matches the Landing and Login pages
// Create a light theme that matches the Landing and Login pages
// Create a dark theme that matches the main Dashboard page
// Light Organic Theme matching the Landing Page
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
      default: '#f5f7f2', // Pale cream green
      paper: '#ffffff', // Clean white
    },
    text: {
      primary: '#1e293b',
      secondary: '#64748b',
    },
  },
  typography: {
    fontFamily: '"Lexend", "Inter", sans-serif',
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          textTransform: 'none',
          fontWeight: 700,
          transition: 'all 0.3s ease',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 20,
          backgroundImage: 'none',
          backgroundColor: '#ffffff',
          border: '1px solid rgba(27, 94, 32, 0.08)',
          boxShadow: '0 4px 20px -5px rgba(0, 0, 0, 0.03)',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 20,
          backgroundImage: 'none',
          backgroundColor: '#ffffff',
          border: '1px solid rgba(27, 94, 32, 0.08)',
          boxShadow: '0 4px 20px -5px rgba(0, 0, 0, 0.03)',
        },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          backgroundColor: '#f1f5f0',
          '& .MuiTableCell-head': {
            color: '#1b5e20',
            fontWeight: 800,
            textTransform: 'uppercase',
            fontSize: '0.75rem',
            letterSpacing: '0.05em'
          }
        }
      }
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: '1px solid rgba(27, 94, 32, 0.05)',
          padding: '16px',
          color: '#1e293b'
        }
      }
    }
  },
});

function FarmerFarms() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(false);

  // Dialog State
  const [openFarmDialog, setOpenFarmDialog] = useState(false);
  const [newFarm, setNewFarm] = useState({ farmName: '', address: '', area: '' });
  const [farmErrors, setFarmErrors] = useState({});

  // Notification State
  const [notification, setNotification] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');

    if (!token || !userStr) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/login');
      return;
    }

    try {
      const u = JSON.parse(userStr);
      if (u.role?.toLowerCase() !== 'farmer' && u.role?.toLowerCase() !== 'admin') {
        navigate('/dashboard');
        return;
      }
      setUser(u);
      fetchFarms(u.id);
    } catch (e) {
      console.error(e);
      navigate('/login');
    }
  }, [navigate]);

  const fetchFarms = async (userId) => {
    setLoading(true);
    try {
      const response = await API.get('/api/farms');
      const myFarms = response.data.filter(f => f.ownerId === userId);
      setFarms(myFarms);
    } catch (err) {
      console.error(err);
      showSnackbar('Không thể tải danh sách trang trại.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenFarmDialog = () => {
    setNewFarm({ farmName: '', address: '', area: '' });
    setFarmErrors({});
    setOpenFarmDialog(true);
  };

  const handleRegisterFarm = async () => {
    const errors = {};
    if (!newFarm.farmName.trim()) errors.farmName = 'Tên trang trại không được để trống';
    if (!newFarm.address.trim()) errors.address = 'Địa chỉ không được để trống';
    if (!newFarm.area) {
      errors.area = 'Diện tích không được để trống';
    } else if (isNaN(Number(newFarm.area)) || Number(newFarm.area) <= 0) {
      errors.area = 'Diện tích phải là số lớn hơn 0';
    }

    if (Object.keys(errors).length > 0) {
      setFarmErrors(errors);
      return;
    }

    try {
      const payload = {
        farmName: newFarm.farmName,
        address: newFarm.address,
        area: parseFloat(newFarm.area),
        ownerId: user.id
      };
      await API.post('/api/farms', payload);
      showSnackbar('Đăng ký trang trại sở hữu thành công!');
      fetchFarms(user.id);
      setOpenFarmDialog(false);
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.message || 'Có lỗi xảy ra khi đăng ký trang trại.';
      showSnackbar(errMsg, 'error');
    }
  };

  const showSnackbar = (message, severity = 'success') => {
    setNotification({
      open: true,
      message,
      severity
    });
  };

  const handleCloseSnackbar = () => {
    setNotification(prev => ({ ...prev, open: false }));
  };

  if (!user) return null;

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ 
        minHeight: '100vh', 
        display: 'flex', 
        flexDirection: 'column', 
        bgcolor: 'background.default',
        position: 'relative'
      }}>
      {/* Background Dotted Grids */}
      <Box sx={{
        position: 'absolute',
        left: '2%',
        top: '10%',
        width: '120px',
        height: '240px',
        backgroundImage: 'radial-gradient(rgba(27, 94, 32, 0.06) 1.5px, transparent 1.5px)',
        backgroundSize: '18px 18px',
        zIndex: 1,
        pointerEvents: 'none',
        display: { xs: 'none', md: 'block' }
      }} />
      <Box sx={{
        position: 'absolute',
        right: '2%',
        bottom: '10%',
        width: '120px',
        height: '240px',
        backgroundImage: 'radial-gradient(rgba(27, 94, 32, 0.06) 1.5px, transparent 1.5px)',
        backgroundSize: '18px 18px',
        zIndex: 1,
        pointerEvents: 'none',
        display: { xs: 'none', md: 'block' }
      }} />
      {/* Background Dotted Grids */}
      <Box sx={{
        position: 'absolute',
        left: '2%',
        top: '10%',
        width: '120px',
        height: '240px',
        backgroundImage: 'radial-gradient(rgba(46, 125, 50, 0.1) 1.5px, transparent 1.5px)',
        backgroundSize: '18px 18px',
        zIndex: 1,
        pointerEvents: 'none',
        display: { xs: 'none', md: 'block' }
      }} />
      <Box sx={{
        position: 'absolute',
        right: '2%',
        bottom: '10%',
        width: '120px',
        height: '240px',
        backgroundImage: 'radial-gradient(rgba(46, 125, 50, 0.1) 1.5px, transparent 1.5px)',
        backgroundSize: '18px 18px',
        zIndex: 1,
        pointerEvents: 'none',
        display: { xs: 'none', md: 'block' }
      }} />
      {/* Background Dotted Grids */}
      <Box sx={{
        position: 'absolute',
        left: '2%',
        top: '10%',
        width: '120px',
        height: '240px',
        backgroundImage: 'radial-gradient(rgba(46, 125, 50, 0.1) 1.5px, transparent 1.5px)',
        backgroundSize: '18px 18px',
        zIndex: 1,
        pointerEvents: 'none',
        display: { xs: 'none', md: 'block' }
      }} />
      <Box sx={{
        position: 'absolute',
        right: '2%',
        bottom: '10%',
        width: '120px',
        height: '240px',
        backgroundImage: 'radial-gradient(rgba(46, 125, 50, 0.1) 1.5px, transparent 1.5px)',
        backgroundSize: '18px 18px',
        zIndex: 1,
        pointerEvents: 'none',
        display: { xs: 'none', md: 'block' }
      }} />
        
        {/* Navigation Header */}
        <AppBar position="static" elevation={0} sx={{ bgcolor: '#2e7d32', borderBottom: '1px solid rgba(27, 94, 32, 0.08)', color: '#ffffff', zIndex: 10 }}>
          <Container maxWidth="lg">
            <Toolbar sx={{ justifyContent: 'space-between', px: { xs: 0 } }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ cursor: 'pointer' }} onClick={() => navigate('/')}>
                <Box component="img" src="/logo.png" alt="FruitChain Logo" sx={{ height: 40, width: 'auto', filter: 'brightness(0) invert(1)' }} />
              </Stack>
              <Button 
                variant="text" 
                color="inherit" 
                startIcon={<ArrowBack sx={{ color: '#ffffff' }} />} 
                onClick={() => navigate('/dashboard')}
                sx={{ color: '#ffffff', fontWeight: 700, textTransform: 'none', '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.08)' } }}
              >
                Quay lại Dashboard
              </Button>
            </Toolbar>
          </Container>
        </AppBar>

        {/* Content */}
        <Container maxWidth="lg" sx={{ py: 6 }}>
          
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <HomeWork color="success" sx={{ fontSize: 35 }} /> Danh sách trang trại sở hữu
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Quản lý các cơ sở gieo trồng trái cây sạch thuộc quyền khai thác của bạn.
              </Typography>
            </Box>
            <Stack direction="row" spacing={1.5}>
              <IconButton onClick={() => fetchFarms(user.id)} disabled={loading} color="inherit" sx={{ border: '1px solid rgba(27, 94, 32, 0.08)' }}>
                <Refresh />
              </IconButton>
              <Button
                variant="contained"
                color="success"
                startIcon={<Add />}
                onClick={handleOpenFarmDialog}
                sx={{ fontWeight: 600, borderRadius: 2 }}
              >
                Đăng ký trang trại mới
              </Button>
            </Stack>
          </Box>

          <Card sx={{ border: '1px solid rgba(27, 94, 32, 0.08)', bgcolor: 'background.paper', borderRadius: 3 }}>
            <TableContainer component={Paper} elevation={0} sx={{ bgcolor: 'transparent' }}>
              <Table sx={{ minWidth: 650 }}>
                <TableHead sx={{ bgcolor: 'rgba(255, 255, 255, 0.01)' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Tên trang trại</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Địa chỉ gieo trồng</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Diện tích (ha)</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Ngày đăng ký</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {farms.length > 0 ? (
                    farms.map((farm) => (
                      <TableRow 
                        key={farm.farmId}
                        sx={{ 
                          '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.01)' },
                          '& td': { borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }
                        }}
                      >
                        <TableCell sx={{ color: 'text.primary', fontWeight: 600 }}>
                          {farm.farmName}
                        </TableCell>
                        <TableCell sx={{ color: 'text.secondary' }}>{farm.address}</TableCell>
                        <TableCell sx={{ color: 'primary.light', fontWeight: 700 }}>{farm.area} ha</TableCell>
                        <TableCell sx={{ color: 'text.secondary' }}>
                          {farm.createdAt ? new Date(farm.createdAt).toLocaleDateString('vi-VN') : 'Chưa rõ'}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                        {loading ? 'Đang tải danh sách...' : 'Chưa đăng ký thông tin trang trại nào.'}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Container>

        {/* Register Farm Dialog */}
        <Dialog
          open={openFarmDialog}
          onClose={() => setOpenFarmDialog(false)}
          fullWidth
          maxWidth="xs"
          PaperProps={{
            sx: { bgcolor: 'background.paper', border: '1px solid rgba(0, 0, 0, 0.08)', borderRadius: 3 }
          }}
        >
          <DialogTitle sx={{ fontWeight: 800, borderBottom: '1px solid rgba(27, 94, 32, 0.08)', pb: 2 }}>
            🏡 Đăng ký trang trại mới
          </DialogTitle>
          <DialogContent sx={{ mt: 2 }}>
            <Stack spacing={2.5}>
              <TextField
                label="Tên trang trại *"
                value={newFarm.farmName}
                onChange={(e) => {
                  setNewFarm(prev => ({ ...prev, farmName: e.target.value }));
                  if (farmErrors.farmName) setFarmErrors(prev => ({ ...prev, farmName: '' }));
                }}
                error={!!farmErrors.farmName}
                helperText={farmErrors.farmName}
                fullWidth
                variant="outlined"
                placeholder="Ví dụ: Trang trại Gia đình Minh"
              />
              <TextField
                label="Địa chỉ trang trại *"
                value={newFarm.address}
                onChange={(e) => {
                  setNewFarm(prev => ({ ...prev, address: e.target.value }));
                  if (farmErrors.address) setFarmErrors(prev => ({ ...prev, address: '' }));
                }}
                error={!!farmErrors.address}
                helperText={farmErrors.address}
                fullWidth
                variant="outlined"
                placeholder="Ví dụ: Thôn 4, Xã Hòa Khánh, Buôn Ma Thuột"
              />
              <TextField
                label="Diện tích (ha) *"
                value={newFarm.area}
                onChange={(e) => {
                  setNewFarm(prev => ({ ...prev, area: e.target.value }));
                  if (farmErrors.area) setFarmErrors(prev => ({ ...prev, area: '' }));
                }}
                error={!!farmErrors.area}
                helperText={farmErrors.area}
                fullWidth
                variant="outlined"
                placeholder="Ví dụ: 2.5"
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 2.5, borderTop: '1px solid rgba(27, 94, 32, 0.08)' }}>
            <Button onClick={() => setOpenFarmDialog(false)} color="inherit" sx={{ color: 'text.secondary', fontWeight: 600 }}>
              Hủy
            </Button>
            <Button onClick={handleRegisterFarm} variant="contained" color="success" sx={{ fontWeight: 600 }}>
              Đăng ký
            </Button>
          </DialogActions>
        </Dialog>

        {/* Footer */}
        <Box sx={{ mt: 'auto', py: 3, borderTop: '1px solid rgba(27, 94, 32, 0.08)', bgcolor: 'background.paper', textAlign: 'center' }}>
          <Container maxWidth="lg">
            <Typography variant="body2" color="text.secondary">
              © {new Date().getFullYear()} FruitChain Platform. Cổng quản trị chuỗi cung ứng.
            </Typography>
          </Container>
        </Box>

        {/* Snackbar Notification */}
        <Snackbar 
          open={notification.open} 
          autoHideDuration={4000} 
          onClose={handleCloseSnackbar}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert onClose={handleCloseSnackbar} severity={notification.severity} variant="filled" sx={{ width: '100%' }}>
            {notification.message}
          </Alert>
        </Snackbar>

      </Box>
    </ThemeProvider>
  );
}

export default FarmerFarms;
