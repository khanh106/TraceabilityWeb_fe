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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Alert,
  Snackbar,
  ThemeProvider,
  createTheme,
  CssBaseline,
  Tooltip,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Chip,
  Grid
} from '@mui/material';
import {
  AccountTree,
  ArrowBack,
  Delete,
  Refresh,
  Person,
  Done,
  HourglassEmpty,
  NotificationsActive,
  People
} from '@mui/icons-material';
import API from '../services/api';

// Theme configuration matching the system design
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

function PendingApprovals() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [pendingList, setPendingList] = useState([]);
  const [loading, setLoading] = useState(false);

  // Reject Confirmation State
  const [openRejectDialog, setOpenRejectDialog] = useState(false);
  const [userToReject, setUserToReject] = useState(null);

  // Alert/Notification State
  const [notification, setNotification] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  useEffect(() => {
    // Check authentication and role
    const loggedUserStr = localStorage.getItem('user');
    if (!loggedUserStr) {
      navigate('/login');
      return;
    }

    const u = JSON.parse(loggedUserStr);
    setUser(u);

    if (u.role?.toLowerCase() !== 'admin') {
      navigate('/dashboard');
      return;
    }

    loadPendingUsers();
  }, [navigate]);

  const loadPendingUsers = async () => {
    setLoading(true);
    try {
      const response = await API.get('/api/users');
      // Filter only users with status = false (pending approvals)
      const pending = response.data.filter(u => !u.status);
      setPendingList(pending);
    } catch (err) {
      console.error(err);
      showSnackbar('Không thể tải danh sách tài khoản chờ duyệt.', 'error');
    } finally {
      setLoading(false);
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

  const handleApproveUser = async (userId) => {
    try {
      await API.patch(`/api/users/${userId}/approve`);
      showSnackbar('Phê duyệt kích hoạt tài khoản thành công!');
      loadPendingUsers();
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.message || 'Có lỗi xảy ra khi phê duyệt tài khoản.';
      showSnackbar(errMsg, 'error');
    }
  };

  // Open Reject Confirmation
  const handleOpenReject = (userItem) => {
    setUserToReject(userItem);
    setOpenRejectDialog(true);
  };

  // Execute Reject (Delete the pending registration)
  const handleRejectUser = async () => {
    if (!userToReject) return;
    try {
      await API.delete(`/api/users/${userToReject.userId}`);
      showSnackbar('Đã từ chối và xóa tài khoản đăng ký.');
      setOpenRejectDialog(false);
      setUserToReject(null);
      loadPendingUsers();
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.message || 'Có lỗi xảy ra khi xóa tài khoản.';
      showSnackbar(errMsg, 'error');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Chưa rõ';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('vi-VN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return dateString;
    }
  };

  const getRoleBadgeColor = (roleName) => {
    switch (roleName?.toLowerCase()) {
      case 'admin': return 'error';
      case 'farmer': return 'primary';
      case 'cooperative': return 'info';
      case 'enterprise': return 'secondary';
      default: return 'default';
    }
  };

  const getRoleLabel = (roleName) => {
    switch (roleName?.toLowerCase()) {
      case 'admin': return 'Quản trị viên';
      case 'farmer': return 'Nông dân';
      case 'cooperative': return 'Hợp tác xã';
      case 'enterprise': return 'Doanh nghiệp';
      default: return roleName;
    }
  };

  const filteredUsers = pendingList.filter(u => {
    const fullName = u.fullName || '';
    const email = u.email || '';
    const phone = u.phone || '';
    const roleName = u.roleName || '';
    
    const matchesSearch = fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          phone.includes(searchQuery);
    const matchesRole = roleFilter === 'all' || roleName.toLowerCase() === roleFilter.toLowerCase();
    return matchesSearch && matchesRole;
  });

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
        
        {/* Top App Bar */}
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

        {/* Main Content */}
        <Container maxWidth="lg" sx={{ py: 6 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <NotificationsActive color="warning" sx={{ fontSize: 35 }} /> Phê duyệt tài khoản đăng ký
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Duyệt kích hoạt hoạt động hoặc từ chối các yêu cầu tài khoản mới đăng ký tham gia hệ thống.
              </Typography>
            </Box>
            <Stack direction="row" spacing={2}>
              <IconButton onClick={loadPendingUsers} disabled={loading} color="inherit" sx={{ border: '1px solid rgba(27, 94, 32, 0.08)' }}>
                <Refresh />
              </IconButton>
              <Button
                variant="outlined"
                color="secondary"
                startIcon={<People />}
                onClick={() => navigate('/admin/accounts')}
                sx={{ borderRadius: 2, fontWeight: 600, textTransform: 'none' }}
              >
                Quản lý tài khoản hiện có
              </Button>
            </Stack>
          </Box>

          {/* Pending Stats */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} sm={6}>
              <Card sx={{ border: '1px solid rgba(27, 94, 32, 0.08)', bgcolor: 'background.paper', borderRadius: 3 }}>
                <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 3 }}>
                  <Box>
                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 700, mb: 1, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.75rem' }}>
                      Tổng số chờ duyệt
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 800, color: '#ffb74d' }}>
                      {pendingList.length}
                    </Typography>
                  </Box>
                  <Box sx={{ p: 1.5, borderRadius: 2.5, bgcolor: 'rgba(255,183,77,0.1)', color: '#ffb74d', display: 'flex' }}>
                    <HourglassEmpty />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Card sx={{ border: '1px solid rgba(27, 94, 32, 0.08)', bgcolor: 'background.paper', borderRadius: 3 }}>
                <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 3 }}>
                  <Box>
                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 700, mb: 1, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.75rem' }}>
                      Nông dân đang chờ
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 800, color: 'secondary.main' }}>
                      {pendingList.filter(u => u.roleName?.toLowerCase() === 'farmer').length}
                    </Typography>
                  </Box>
                  <Box sx={{ p: 1.5, borderRadius: 2.5, bgcolor: 'rgba(255, 152, 0, 0.08)', color: 'secondary.main', display: 'flex' }}>
                    <Person />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Search & Filter Panel */}
          <Card sx={{ border: '1px solid rgba(27, 94, 32, 0.08)', bgcolor: 'background.paper', borderRadius: 3, p: 2.5, mb: 4 }}>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={7}>
                <TextField
                  fullWidth
                  variant="outlined"
                  placeholder="Tìm kiếm tài khoản chờ duyệt theo họ tên, email hoặc số điện thoại..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  size="small"
                />
              </Grid>
              <Grid item xs={12} md={5}>
                <FormControl fullWidth size="small">
                  <InputLabel id="role-filter-label">Bộ lọc vai trò yêu cầu</InputLabel>
                  <Select
                    labelId="role-filter-label"
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    label="Bộ lọc vai trò yêu cầu"
                  >
                    <MenuItem value="all">Tất cả vai trò</MenuItem>
                    <MenuItem value="farmer">Nông dân (Farmer)</MenuItem>
                    <MenuItem value="cooperative">Hợp tác xã (Cooperative)</MenuItem>
                    <MenuItem value="enterprise">Doanh nghiệp (Enterprise)</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </Card>

          {/* Pending List Table */}
          <Card sx={{ border: '1px solid rgba(27, 94, 32, 0.08)', bgcolor: 'background.paper', borderRadius: 3 }}>
            <TableContainer component={Paper} elevation={0} sx={{ bgcolor: 'transparent' }}>
              <Table sx={{ minWidth: 650 }}>
                <TableHead sx={{ bgcolor: 'rgba(255, 255, 255, 0.01)' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Họ tên</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Email</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Số điện thoại</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Vai trò yêu cầu</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Ngày đăng ký</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)', pr: 4 }}>Duyệt / Từ chối</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredUsers.length > 0 ? (
                    filteredUsers.map((u) => (
                      <TableRow 
                        key={u.userId}
                        sx={{ 
                          '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.01)' },
                          '& td': { borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }
                        }}
                      >
                        <TableCell sx={{ color: 'text.primary', fontWeight: 600 }}>{u.fullName}</TableCell>
                        <TableCell sx={{ color: 'secondary.light' }}>{u.email}</TableCell>
                        <TableCell sx={{ color: 'text.secondary' }}>{u.phone || '-'}</TableCell>
                        <TableCell>
                          <Chip 
                            label={getRoleLabel(u.roleName)} 
                            color={getRoleBadgeColor(u.roleName)} 
                            size="small" 
                            sx={{ fontWeight: 600, minWidth: 100 }} 
                          />
                        </TableCell>
                        <TableCell sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>{formatDate(u.createdAt)}</TableCell>
                        <TableCell align="right" sx={{ pr: 3 }}>
                          <Stack direction="row" spacing={1.5} justifyContent="flex-end">
                            <Button
                              variant="contained"
                              color="success"
                              size="small"
                              startIcon={<Done />}
                              onClick={() => handleApproveUser(u.userId)}
                              sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 1.5 }}
                            >
                              Phê duyệt
                            </Button>
                            <Button
                              variant="outlined"
                              color="error"
                              size="small"
                              startIcon={<Delete />}
                              onClick={() => handleOpenReject(u)}
                              sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 1.5 }}
                            >
                              Từ chối
                            </Button>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                        {loading ? 'Đang tải danh sách chờ duyệt...' : 'Hiện không có tài khoản nào cần phê duyệt.'}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Container>

        {/* Dialog: Reject Confirmation */}
        <Dialog 
          open={openRejectDialog} 
          onClose={() => setOpenRejectDialog(false)}
          PaperProps={{
            sx: { bgcolor: 'background.paper', border: '1px solid rgba(0, 0, 0, 0.08)', borderRadius: 3 }
          }}
        >
          <DialogTitle sx={{ fontWeight: 800 }}>Xác nhận từ chối tài khoản</DialogTitle>
          <DialogContent>
            <Typography variant="body2" color="text.secondary">
              Bạn có chắc chắn muốn **từ chối và xóa** yêu cầu đăng ký của <b>{userToReject?.fullName}</b> ({userToReject?.email})? 
              Hành động này sẽ xóa hoàn toàn thông tin đăng ký của họ và không thể khôi phục lại.
            </Typography>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button color="inherit" onClick={() => setOpenRejectDialog(false)}>
              Hủy
            </Button>
            <Button variant="contained" color="error" onClick={handleRejectUser}>
              Từ chối & Xóa
            </Button>
          </DialogActions>
        </Dialog>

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

export default PendingApprovals;
