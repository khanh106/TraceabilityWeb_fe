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
  Snackbar,
  Alert,
  ThemeProvider,
  createTheme,
  CssBaseline,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Grid,
  Chip,
  Avatar
} from '@mui/material';
import {
  AccountTree,
  ArrowBack,
  Refresh,
  Person,
  Check,
  Close as CloseIcon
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

function EnterpriseFarmerLinks() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(false);

  // Farmer detail states
  const [openFarmerDetail, setOpenFarmerDetail] = useState(false);
  const [farmerDetailData, setFarmerDetailData] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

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
      if (u.role?.toLowerCase() !== 'enterprise') {
        navigate('/dashboard');
        return;
      }
      setUser(u);
      fetchPendingLinks();
    } catch (e) {
      console.error(e);
      navigate('/login');
    }
  }, [navigate]);

  const fetchPendingLinks = async () => {
    setLoading(true);
    try {
      const response = await API.get('/api/users/pending-farmer-links');
      setLinks(response.data);
    } catch (err) {
      console.error(err);
      showSnackbar('Không thể tải danh sách nông dân chờ liên kết.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenFarmerDetail = async (farmerId) => {
    if (!farmerId) return;
    setLoadingDetail(true);
    setOpenFarmerDetail(true);
    try {
      const response = await API.get(`/api/users/${farmerId}/detail`);
      setFarmerDetailData(response.data);
    } catch (err) {
      console.error(err);
      showSnackbar('Không thể tải thông tin chi tiết tài khoản nông dân.', 'error');
      setOpenFarmerDetail(false);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleProcessLink = async (linkId, status) => {
    try {
      await API.patch(`/api/users/approve-farmer-link/${linkId}`, {
        status: status // "Approved" or "Rejected"
      });
      showSnackbar(status === 'Approved' ? 'Đã phê duyệt liên kết nông dân thành công!' : 'Đã từ chối liên kết nông dân.');
      fetchPendingLinks();
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.message || 'Có lỗi xảy ra khi cập nhật liên kết.';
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
                <Person color="primary" sx={{ fontSize: 35 }} /> Phê duyệt yêu cầu liên kết của Nông dân
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Duyệt các nông dân gieo trồng muốn liên kết chuyển giao trái cây sạch đến doanh nghiệp của bạn.
              </Typography>
            </Box>
            <IconButton onClick={fetchPendingLinks} disabled={loading} color="inherit" sx={{ border: '1px solid rgba(27, 94, 32, 0.08)' }}>
              <Refresh />
            </IconButton>
          </Box>

          <Card sx={{ border: '1px solid rgba(27, 94, 32, 0.08)', bgcolor: 'background.paper', borderRadius: 3 }}>
            <TableContainer component={Paper} elevation={0} sx={{ bgcolor: 'transparent' }}>
              <Table sx={{ minWidth: 650 }}>
                <TableHead sx={{ bgcolor: 'rgba(255, 255, 255, 0.01)' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Họ và tên nông dân</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Địa chỉ Email</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Số điện thoại</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Ngày gửi yêu cầu</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Thao tác duyệt</TableCell>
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
                          <Button
                            variant="text"
                            color="primary"
                            size="small"
                            onClick={() => handleOpenFarmerDetail(link.farmerId)}
                            sx={{ textTransform: 'none', fontWeight: 600, p: 0 }}
                          >
                            {link.farmerName}
                          </Button>
                        </TableCell>
                        <TableCell sx={{ color: 'text.secondary' }}>{link.farmerEmail}</TableCell>
                        <TableCell sx={{ color: 'text.secondary' }}>{link.farmerPhone || 'Chưa cập nhật'}</TableCell>
                        <TableCell sx={{ color: 'text.secondary' }}>
                          {link.createdAt ? new Date(link.createdAt).toLocaleDateString('vi-VN') : 'Chưa rõ'}
                        </TableCell>
                        <TableCell align="right">
                          <Stack direction="row" spacing={1.5} justifyContent="flex-end">
                            <Button
                              variant="contained"
                              color="success"
                              size="small"
                              startIcon={<Check />}
                              onClick={() => handleProcessLink(link.linkId, 'Approved')}
                              sx={{ fontWeight: 600, textTransform: 'none' }}
                            >
                              Đồng ý
                            </Button>
                            <Button
                              variant="outlined"
                              color="error"
                              size="small"
                              startIcon={<CloseIcon />}
                              onClick={() => handleProcessLink(link.linkId, 'Rejected')}
                              sx={{ fontWeight: 600, textTransform: 'none' }}
                            >
                              Từ chối
                            </Button>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                        {loading ? 'Đang tải danh sách...' : 'Không có yêu cầu liên kết nông dân nào đang chờ duyệt.'}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Container>

        {/* Dialog: Farmer Info Detail */}
        <Dialog 
          open={openFarmerDetail} 
          onClose={() => setOpenFarmerDetail(false)}
          fullWidth
          maxWidth="sm"
          PaperProps={{
            sx: { bgcolor: 'background.paper', border: '1px solid rgba(0, 0, 0, 0.08)', borderRadius: 3 }
          }}
        >
          <DialogTitle sx={{ borderBottom: '1px solid rgba(27, 94, 32, 0.08)', pb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" sx={{ fontWeight: 800 }}>
              Thông tin chi tiết tài khoản canh tác
            </Typography>
            <IconButton onClick={() => setOpenFarmerDetail(false)} color="inherit" size="small">
              <CloseIcon />
            </IconButton>
          </DialogTitle>
          <DialogContent sx={{ py: 3 }}>
            {loadingDetail ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 6 }}>
                <CircularProgress color="primary" size={40} sx={{ mb: 2 }} />
                <Typography variant="body2" color="text.secondary">Đang nạp thông tin chi tiết...</Typography>
              </Box>
            ) : farmerDetailData ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                
                {/* Header Profile */}
                <Box sx={{ display: 'flex', gap: 2.5, alignItems: 'center', p: 2, bgcolor: 'rgba(255, 255, 255, 0.01)', borderRadius: 3, border: '1px solid rgba(27, 94, 32, 0.08)' }}>
                  <Avatar 
                    src={`https://api.dicebear.com/7.x/identicon/svg?seed=${encodeURIComponent(farmerDetailData.email || '')}`}
                    sx={{ width: 70, height: 70, bgcolor: 'rgba(255, 255, 255, 0.03)', border: '2px solid rgba(27, 94, 32, 0.15)' }}
                  />
                  <Box>
                    <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary' }}>
                      {farmerDetailData.fullName}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                      Email: {farmerDetailData.email}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      SĐT: {farmerDetailData.phone || 'Chưa cung cấp'}
                    </Typography>
                  </Box>
                </Box>

                {/* Grid stats */}
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Paper sx={{ p: 2, bgcolor: 'rgba(255,255,255,0.01)', border: '1px solid rgba(27, 94, 32, 0.08)' }}>
                      <Typography variant="caption" color="text.secondary" display="block">TỔNG SỐ LÔ HÀNG ĐÃ XUẤT</Typography>
                      <Typography variant="h5" sx={{ fontWeight: 800, mt: 0.5, color: 'primary.light' }}>{farmerDetailData.totalBatches} lô hàng</Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={6}>
                    <Paper sx={{ p: 2, bgcolor: 'rgba(255,255,255,0.01)', border: '1px solid rgba(27, 94, 32, 0.08)', display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
                      <Box>
                        <Typography variant="caption" color="text.secondary" display="block">ĐƠN VỊ KIỂM ĐỊNH (HTX)</Typography>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700, mt: 0.5, color: 'success.light' }}>
                          {farmerDetailData.cooperativeName || 'Chưa liên kết'}
                        </Typography>
                      </Box>
                      {farmerDetailData.cooperativeName && (
                        <Box sx={{ mt: 1 }}>
                          <Chip 
                            label={farmerDetailData.cooperativeApproved ? 'Đã duyệt liên kết' : 'Chờ HTX phê duyệt'} 
                            size="small" 
                            color={farmerDetailData.cooperativeApproved ? 'success' : 'warning'} 
                            sx={{ fontWeight: 700, height: 20, fontSize: '0.7rem' }} 
                          />
                        </Box>
                      )}
                    </Paper>
                  </Grid>
                </Grid>

                <Divider sx={{ bgcolor: 'rgba(255, 255, 255, 0.03)' }} />

                {/* Farms */}
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                    🌾 Danh sách trang trại sở hữu ({farmerDetailData.farms?.length || 0})
                  </Typography>
                  {farmerDetailData.farms?.length > 0 ? (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      {farmerDetailData.farms.map((f, i) => (
                        <Box key={i} sx={{ p: 1.5, bgcolor: 'rgba(255, 255, 255, 0.01)', borderRadius: 2, display: 'flex', justifyContent: 'space-between', border: '1px solid rgba(27, 94, 32, 0.08)' }}>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>{f.farmName}</Typography>
                          <Typography variant="caption" color="text.secondary">{f.address} | Area: {f.area} ha</Typography>
                        </Box>
                      ))}
                    </Box>
                  ) : (
                    <Typography variant="body2" color="text.secondary">Chưa đăng ký thông tin trang trại nào.</Typography>
                  )}
                </Box>

                {/* Packing enterprises */}
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                    🏢 Doanh nghiệp đóng gói liên kết ({farmerDetailData.enterprises?.length || 0})
                  </Typography>
                  {farmerDetailData.enterprises?.length > 0 ? (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {farmerDetailData.enterprises.map((e, i) => (
                        <Chip key={i} label={`${e.fullName} (${e.phone || 'Không có SĐT'})`} color="secondary" variant="outlined" size="small" sx={{ fontWeight: 600 }} />
                      ))}
                    </Box>
                  ) : (
                    <Typography variant="body2" color="text.secondary">Chưa ghi nhận liên kết với doanh nghiệp nào.</Typography>
                  )}
                </Box>

                {/* Fruits */}
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                    🍏 Trái cây đang gieo trồng ({farmerDetailData.fruits?.length || 0})
                  </Typography>
                  {farmerDetailData.fruits?.length > 0 ? (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {farmerDetailData.fruits.map((fr, i) => (
                        <Chip key={i} label={fr} color="success" size="small" sx={{ fontWeight: 600 }} />
                      ))}
                    </Box>
                  ) : (
                    <Typography variant="body2" color="text.secondary">Chưa có thông tin cây trồng nào.</Typography>
                  )}
                </Box>

              </Box>
            ) : (
              <Typography variant="body2" color="text.secondary" align="center">Lỗi tải dữ liệu.</Typography>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 2.5, borderTop: '1px solid rgba(27, 94, 32, 0.08)' }}>
            <Button variant="contained" color="inherit" onClick={() => setOpenFarmerDetail(false)}>
              Đóng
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

export default EnterpriseFarmerLinks;
