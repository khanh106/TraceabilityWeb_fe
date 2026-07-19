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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Snackbar,
  Alert,
  ThemeProvider,
  createTheme,
  CssBaseline,
  Chip
} from '@mui/material';
import {
  AccountTree,
  ArrowBack,
  Refresh,
  Business,
  Add,
  HourglassEmpty,
  Done,
  Block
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

function FarmerEnterprises() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [links, setLinks] = useState([]);
  const [enterprisesList, setEnterprisesList] = useState([]);
  const [loading, setLoading] = useState(false);

  // Dialog State
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedEnterpriseId, setSelectedEnterpriseId] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);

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
      if (u.role?.toLowerCase() !== 'farmer') {
        navigate('/dashboard');
        return;
      }
      setUser(u);
      fetchLinks();
      fetchEnterprises();
    } catch (e) {
      console.error(e);
      navigate('/login');
    }
  }, [navigate]);

  const fetchLinks = async () => {
    setLoading(true);
    try {
      const response = await API.get('/api/users/my-enterprise-links');
      setLinks(response.data);
    } catch (err) {
      console.error(err);
      showSnackbar('Không thể tải danh sách liên kết đối tác.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchEnterprises = async () => {
    try {
      const response = await API.get('/api/auth/enterprises');
      setEnterprisesList(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenDialog = () => {
    setSelectedEnterpriseId('');
    setOpenDialog(true);
  };

  const handleSendLinkRequest = async () => {
    if (!selectedEnterpriseId) {
      showSnackbar('Vui lòng chọn doanh nghiệp đóng gói.', 'warning');
      return;
    }

    setSubmitLoading(true);
    try {
      await API.post('/api/users/link-enterprise', {
        enterpriseId: parseInt(selectedEnterpriseId)
      });
      showSnackbar('Gửi yêu cầu liên kết thành công! Chờ doanh nghiệp phê duyệt.');
      fetchLinks();
      setOpenDialog(false);
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.message || 'Có lỗi xảy ra khi gửi yêu cầu liên kết.';
      showSnackbar(errMsg, 'error');
    } finally {
      setSubmitLoading(false);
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

  const getStatusChip = (status) => {
    switch (status) {
      case 'Approved':
        return <Chip icon={<Done />} label="Đã liên kết" color="success" variant="filled" sx={{ fontWeight: 700 }} />;
      case 'Rejected':
        return <Chip icon={<Block />} label="Bị từ chối" color="error" variant="outlined" sx={{ fontWeight: 700 }} />;
      default:
        return <Chip icon={<HourglassEmpty />} label="Chờ duyệt" color="warning" variant="outlined" sx={{ fontWeight: 700 }} />;
    }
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
                <Business color="secondary" sx={{ fontSize: 35 }} /> Liên kết doanh nghiệp đóng gói
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Bạn chỉ có thể chọn các đối tác Doanh nghiệp đã được thiết lập liên kết thành công để giao nhận và đóng gói sản phẩm.
              </Typography>
            </Box>
            <Stack direction="row" spacing={1.5}>
              <IconButton onClick={fetchLinks} disabled={loading} color="inherit" sx={{ border: '1px solid rgba(27, 94, 32, 0.08)' }}>
                <Refresh />
              </IconButton>
              <Button
                variant="contained"
                color="primary"
                startIcon={<Add />}
                onClick={handleOpenDialog}
                sx={{ fontWeight: 600, borderRadius: 2 }}
              >
                Gửi yêu cầu liên kết
              </Button>
            </Stack>
          </Box>

          <Card sx={{ border: '1px solid rgba(27, 94, 32, 0.08)', bgcolor: 'background.paper', borderRadius: 3 }}>
            <TableContainer component={Paper} elevation={0} sx={{ bgcolor: 'transparent' }}>
              <Table sx={{ minWidth: 650 }}>
                <TableHead sx={{ bgcolor: 'rgba(255, 255, 255, 0.01)' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Tên doanh nghiệp</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Địa chỉ Email</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Số điện thoại</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Trạng thái liên kết</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Ngày yêu cầu</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {links.length > 0 ? (
                    links.map((link) => (
                      <TableRow 
                        key={link.linkId}
                        sx={{ 
                          '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.01)' },
                          '& td': { borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }
                        }}
                      >
                        <TableCell sx={{ color: 'text.primary', fontWeight: 600 }}>
                          {link.enterpriseName}
                        </TableCell>
                        <TableCell sx={{ color: 'text.secondary' }}>{link.enterpriseEmail}</TableCell>
                        <TableCell sx={{ color: 'text.secondary' }}>{link.enterprisePhone || 'Chưa cập nhật'}</TableCell>
                        <TableCell>{getStatusChip(link.status)}</TableCell>
                        <TableCell sx={{ color: 'text.secondary' }}>
                          {link.createdAt ? new Date(link.createdAt).toLocaleDateString('vi-VN') : 'Chưa rõ'}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                        {loading ? 'Đang tải danh sách...' : 'Chưa có yêu cầu liên kết doanh nghiệp nào.'}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Container>

        {/* Send Link Request Dialog */}
        <Dialog
          open={openDialog}
          onClose={() => setOpenDialog(false)}
          fullWidth
          maxWidth="xs"
          PaperProps={{
            sx: { bgcolor: 'background.paper', border: '1px solid rgba(0, 0, 0, 0.08)', borderRadius: 3 }
          }}
        >
          <DialogTitle sx={{ fontWeight: 800, borderBottom: '1px solid rgba(27, 94, 32, 0.08)', pb: 2 }}>
            🏢 Chọn doanh nghiệp để liên kết
          </DialogTitle>
          <DialogContent sx={{ mt: 3 }}>
            <FormControl fullWidth variant="outlined">
              <InputLabel id="enterprise-select-label">Doanh nghiệp đóng gói *</InputLabel>
              <Select
                labelId="enterprise-select-label"
                value={selectedEnterpriseId}
                onChange={(e) => setSelectedEnterpriseId(e.target.value)}
                label="Doanh nghiệp đóng gói *"
              >
                {enterprisesList.length > 0 ? (
                  enterprisesList.map((ent) => (
                    <MenuItem key={ent.id} value={ent.id}>
                      {ent.fullName} ({ent.email})
                    </MenuItem>
                  ))
                ) : (
                  <MenuItem disabled>Không có doanh nghiệp nào</MenuItem>
                )}
              </Select>
            </FormControl>
          </DialogContent>
          <DialogActions sx={{ p: 2.5, borderTop: '1px solid rgba(27, 94, 32, 0.08)' }}>
            <Button onClick={() => setOpenDialog(false)} color="inherit" sx={{ color: 'text.secondary', fontWeight: 600 }} disabled={submitLoading}>
              Hủy
            </Button>
            <Button onClick={handleSendLinkRequest} variant="contained" color="primary" sx={{ fontWeight: 600 }} disabled={submitLoading}>
              {submitLoading ? 'Đang gửi...' : 'Gửi yêu cầu'}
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

export default FarmerEnterprises;
