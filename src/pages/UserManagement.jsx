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
  FormControlLabel,
  Switch,
  Chip,
  Grid,
  Badge,
  Avatar,
  CircularProgress
} from '@mui/material';
import {
  AccountTree,
  ArrowBack,
  Edit,
  Delete,
  Add,
  Refresh,
  Person,
  Lock,
  LockOpen,
  Done,
  HourglassEmpty,
  Agriculture,
  NotificationsActive,
  Visibility,
  Close
} from '@mui/icons-material';
import API from '../services/api';

// Theme configuration matching the Dashboard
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

function UserManagement() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(false);

  // Modal Dialog Form State
  const [openDialog, setOpenDialog] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentUser, setCurrentUser] = useState({
    userId: 0,
    fullName: '',
    email: '',
    phone: '',
    roleId: 2, // Default Farmer
    status: true,
    password: ''
  });

  // Delete Confirmation State
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  // Alert/Notification State
  const [notification, setNotification] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  // View Account Detail Modal State
  const [openDetailDialog, setOpenDetailDialog] = useState(false);
  const [detailUser, setDetailUser] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Errors for fields
  const [fieldErrors, setFieldErrors] = useState({});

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

    loadUsers();
  }, [navigate]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const response = await API.get('/api/users');
      setUsersList(response.data);
    } catch (err) {
      console.error(err);
      showSnackbar('Không thể tải danh sách tài khoản người dùng.', 'error');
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

  const handleOpenDetail = async (userId) => {
    setLoadingDetail(true);
    setOpenDetailDialog(true);
    try {
      const response = await API.get(`/api/users/${userId}/detail`);
      setDetailUser(response.data);
    } catch (err) {
      console.error(err);
      showSnackbar('Không thể tải thông tin chi tiết tài khoản.', 'error');
      setOpenDetailDialog(false);
    } finally {
      setLoadingDetail(false);
    }
  };

  // Open Dialog for Create
  const handleOpenCreate = () => {
    setEditMode(false);
    setCurrentUser({
      userId: 0,
      fullName: '',
      email: '',
      phone: '',
      roleId: 2,
      status: true,
      password: ''
    });
    setFieldErrors({});
    setOpenDialog(true);
  };

  // Open Dialog for Edit
  const handleOpenEdit = (userItem) => {
    setEditMode(true);
    setCurrentUser({
      userId: userItem.userId,
      fullName: userItem.fullName,
      email: userItem.email,
      phone: userItem.phone || '',
      roleId: userItem.roleId,
      status: userItem.status,
      password: '' // blank by default
    });
    setFieldErrors({});
    setOpenDialog(false); // Close potential other instances
    setOpenDialog(true);
  };

  // Handle Form Change
  const handleFormChange = (e) => {
    const { name, value, checked, type } = e.target;
    setCurrentUser(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    // Clear error
    if (fieldErrors[name]) {
      setFieldErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  // Validate form
  const validateForm = () => {
    const errors = {};
    if (!currentUser.fullName.trim()) errors.fullName = 'Họ tên không được để trống';
    if (!editMode) {
      if (!currentUser.email.trim()) errors.email = 'Email không được để trống';
      else if (!/\S+@\S+\.\S+/.test(currentUser.email)) errors.email = 'Email không đúng định dạng';
      if (!currentUser.password) errors.password = 'Mật khẩu là bắt buộc khi tạo tài khoản mới';
      else if (currentUser.password.length < 6) errors.password = 'Mật khẩu phải từ 6 ký tự trở lên';
    } else {
      if (currentUser.password && currentUser.password.length < 6) {
        errors.password = 'Mật khẩu mới phải từ 6 ký tự trở lên';
      }
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Save changes
  const handleSaveUser = async () => {
    if (!validateForm()) return;

    try {
      if (editMode) {
        // Update user
        await API.put(`/api/users/${currentUser.userId}`, {
          fullName: currentUser.fullName,
          phone: currentUser.phone,
          roleId: currentUser.roleId,
          status: currentUser.status,
          password: currentUser.password || null
        });
        showSnackbar('Cập nhật tài khoản thành công!');
      } else {
        // Create user
        await API.post('/api/users', {
          fullName: currentUser.fullName,
          email: currentUser.email,
          phone: currentUser.phone,
          roleId: currentUser.roleId,
          password: currentUser.password
        });
        showSnackbar('Tạo tài khoản mới thành công!');
      }
      setOpenDialog(false);
      loadUsers();
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.message || 'Có lỗi xảy ra khi lưu thông tin.';
      showSnackbar(errMsg, 'error');
    }
  };

  const handleApproveUser = async (userId) => {
    try {
      await API.patch(`/api/users/${userId}/approve`);
      showSnackbar('Phê duyệt kích hoạt tài khoản thành công!');
      loadUsers();
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.message || 'Có lỗi xảy ra khi phê duyệt.';
      showSnackbar(errMsg, 'error');
    }
  };

  // Open Delete Confirmation
  const handleOpenDelete = (userItem) => {
    setUserToDelete(userItem);
    setOpenDeleteDialog(true);
  };

  // Execute Delete
  const handleDeleteUser = async () => {
    if (!userToDelete) return;
    try {
      await API.delete(`/api/users/${userToDelete.userId}`);
      showSnackbar('Xóa tài khoản thành công!');
      setOpenDeleteDialog(false);
      setUserToDelete(null);
      loadUsers();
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

  const filteredUsers = usersList.filter(u => u.status).filter(u => {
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
                <Person color="primary" sx={{ fontSize: 35 }} /> Quản lý tài khoản người dùng
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Thêm mới, chỉnh sửa thông tin hoặc phân quyền hoạt động cho nông dân, hợp tác xã, doanh nghiệp.
              </Typography>
            </Box>
            <Stack direction="row" spacing={2} alignItems="center">
              <IconButton onClick={loadUsers} disabled={loading} color="inherit" sx={{ border: '1px solid rgba(27, 94, 32, 0.08)' }}>
                <Refresh />
              </IconButton>
            </Stack>
          </Box>

          {/* Dashboard Stats */}
          <Grid container spacing={3} sx={{ mb: 4 }} className="fade-in-up-anim">
            {[
              { label: 'Tổng Tài Khoản', value: usersList.length, color: 'secondary.main', icon: <Person /> },
              { label: 'Yêu Cầu Chờ Duyệt', value: usersList.filter(u => !u.status).length, color: '#ffb74d', icon: <HourglassEmpty />, clickPath: '/admin/approvals' },
              { label: 'Nông Dân Hoạt Động', value: usersList.filter(u => u.status && u.roleName?.toLowerCase() === 'farmer').length, color: '#4caf50', icon: <Agriculture /> },
              { label: 'HTX & Doanh Nghiệp', value: usersList.filter(u => u.status && (u.roleName?.toLowerCase() === 'cooperative' || u.roleName?.toLowerCase() === 'enterprise')).length, color: '#81c784', icon: <AccountTree /> }
            ].map((stat, idx) => (
              <Grid item xs={12} sm={6} md={3} key={idx}>
                <Card 
                  onClick={() => stat.clickPath && navigate(stat.clickPath)}
                  sx={{ 
                    border: '1px solid rgba(27, 94, 32, 0.08)', 
                    bgcolor: 'background.paper', 
                    borderRadius: 3, 
                    cursor: stat.clickPath ? 'pointer' : 'default',
                    transition: 'all 0.3s ease', 
                    '&:hover': { transform: stat.clickPath ? 'translateY(-3px)' : 'none', borderColor: stat.color, boxShadow: stat.clickPath ? `0 10px 20px -10px ${stat.color}33` : 'none' } 
                  }}
                >
                  <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 3 }}>
                    <Box>
                      <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 700, mb: 1, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.75rem' }}>
                        {stat.label}
                      </Typography>
                      <Typography variant="h4" sx={{ fontWeight: 800 }}>
                        {stat.value}
                      </Typography>
                    </Box>
                    <Box 
                      sx={{ 
                        p: 1.5, 
                        borderRadius: 2.5, 
                        bgcolor: 'rgba(27, 94, 32, 0.03)', 
                        border: '1px solid rgba(27, 94, 32, 0.08)',
                        color: stat.color, 
                        display: 'flex' 
                      }}
                    >
                      {stat.icon}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* Search & Filter Panel */}
          <Card sx={{ border: '1px solid rgba(27, 94, 32, 0.08)', bgcolor: 'background.paper', borderRadius: 3, p: 2.5, mb: 4 }} className="fade-in-up-anim">
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={7}>
                <TextField
                  fullWidth
                  variant="outlined"
                  placeholder="Tìm kiếm theo họ tên, email hoặc số điện thoại..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  size="small"
                />
              </Grid>
              <Grid item xs={12} md={5}>
                <FormControl fullWidth size="small">
                  <InputLabel id="role-filter-label">Bộ lọc vai trò</InputLabel>
                  <Select
                    labelId="role-filter-label"
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    label="Bộ lọc vai trò"
                  >
                    <MenuItem value="all">Tất cả vai trò</MenuItem>
                    <MenuItem value="admin">Quản trị viên (Admin)</MenuItem>
                    <MenuItem value="farmer">Nông dân (Farmer)</MenuItem>
                    <MenuItem value="cooperative">Hợp tác xã (Cooperative)</MenuItem>
                    <MenuItem value="enterprise">Doanh nghiệp (Enterprise)</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </Card>

          {/* User List Table */}
          <Card sx={{ border: '1px solid rgba(27, 94, 32, 0.08)', bgcolor: 'background.paper', borderRadius: 3 }}>
            <TableContainer component={Paper} elevation={0} sx={{ bgcolor: 'transparent' }}>
              <Table sx={{ minWidth: 650 }}>
                <TableHead sx={{ bgcolor: 'rgba(255, 255, 255, 0.01)' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Họ tên</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Email</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Số điện thoại</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Vai trò</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Trạng thái</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Ngày tạo</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Chi tiết</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)', pr: 4 }}>Thao tác</TableCell>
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
                        <TableCell>
                          <Chip icon={<LockOpen />} label="Hoạt động" color="success" size="small" variant="outlined" sx={{ fontWeight: 600 }} />
                        </TableCell>
                        <TableCell sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>{formatDate(u.createdAt)}</TableCell>
                        <TableCell>
                          <Button 
                            size="small" 
                            variant="outlined" 
                            color="secondary"
                            startIcon={<Visibility />}
                            onClick={() => handleOpenDetail(u.userId)}
                            sx={{ textTransform: 'none', borderRadius: 1.5, fontWeight: 600 }}
                          >
                            Xem chi tiết
                          </Button>
                        </TableCell>
                        <TableCell align="right" sx={{ pr: 3 }}>
                          <Stack direction="row" spacing={1} justifyContent="flex-end">
                            <Tooltip title="Chỉnh sửa tài khoản">
                              <IconButton color="secondary" size="small" onClick={() => handleOpenEdit(u)}>
                                <Edit fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Xóa tài khoản">
                              <IconButton 
                                color="error" 
                                size="small" 
                                onClick={() => handleOpenDelete(u)}
                                disabled={(u.email || '').toLowerCase() === (user.email || '').toLowerCase()}
                              >
                                <Delete fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={8} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                        {loading ? 'Đang tải danh sách...' : 'Không tìm thấy kết quả phù hợp.'}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Container>

        {/* Dialog: Create/Edit User */}
        <Dialog 
          open={openDialog} 
          onClose={() => setOpenDialog(false)}
          fullWidth
          maxWidth="xs"
          PaperProps={{
            sx: { bgcolor: 'background.paper', border: '1px solid rgba(0, 0, 0, 0.08)', borderRadius: 3 }
          }}
        >
          <DialogTitle sx={{ borderBottom: '1px solid rgba(27, 94, 32, 0.08)', pb: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 800 }}>
              {editMode ? 'Chỉnh sửa tài khoản' : 'Tạo tài khoản mới'}
            </Typography>
          </DialogTitle>
          <DialogContent sx={{ py: 3, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            
            <TextField
              name="fullName"
              label="Họ tên đầy đủ"
              value={currentUser.fullName}
              onChange={handleFormChange}
              fullWidth
              variant="outlined"
              error={!!fieldErrors.fullName}
              helperText={fieldErrors.fullName}
              sx={{ mt: 1 }}
            />

            <TextField
              name="email"
              label="Địa chỉ Email"
              value={currentUser.email}
              onChange={handleFormChange}
              fullWidth
              variant="outlined"
              disabled={editMode}
              error={!!fieldErrors.email}
              helperText={fieldErrors.email}
            />

            <TextField
              name="phone"
              label="Số điện thoại"
              value={currentUser.phone}
              onChange={handleFormChange}
              fullWidth
              variant="outlined"
            />

            <FormControl fullWidth>
              <InputLabel name="roleId-label">Vai trò</InputLabel>
              <Select
                name="roleId"
                label="Vai trò"
                value={currentUser.roleId}
                onChange={handleFormChange}
              >
                <MenuItem value={1}>Quản trị viên (Admin)</MenuItem>
                <MenuItem value={2}>Nông dân (Farmer)</MenuItem>
                <MenuItem value={3}>Hợp tác xã (Cooperative)</MenuItem>
                <MenuItem value={4}>Doanh nghiệp (Enterprise)</MenuItem>
              </Select>
            </FormControl>

            <TextField
              name="password"
              label={editMode ? 'Mật khẩu mới (để trống nếu không đổi)' : 'Mật khẩu ban đầu'}
              type="password"
              value={currentUser.password}
              onChange={handleFormChange}
              fullWidth
              variant="outlined"
              error={!!fieldErrors.password}
              helperText={fieldErrors.password}
            />

            {editMode && (
              <FormControlLabel
                control={
                  <Switch
                    name="status"
                    checked={currentUser.status}
                    onChange={handleFormChange}
                    color="success"
                  />
                }
                label={currentUser.status ? "Kích hoạt (Hoạt động)" : "Khóa tài khoản"}
                sx={{ mt: 1 }}
              />
            )}
          </DialogContent>
          <DialogActions sx={{ p: 2.5, borderTop: '1px solid rgba(27, 94, 32, 0.08)' }}>
            <Button color="inherit" onClick={() => setOpenDialog(false)}>
              Hủy bỏ
            </Button>
            <Button variant="contained" color="primary" onClick={handleSaveUser}>
              Lưu thay đổi
            </Button>
          </DialogActions>
        </Dialog>

        {/* Dialog: Delete Confirmation */}
        <Dialog 
          open={openDeleteDialog} 
          onClose={() => setOpenDeleteDialog(false)}
          PaperProps={{
            sx: { bgcolor: 'background.paper', border: '1px solid rgba(0, 0, 0, 0.08)', borderRadius: 3 }
          }}
        >
          <DialogTitle sx={{ fontWeight: 800 }}>Xác nhận xóa tài khoản</DialogTitle>
          <DialogContent>
            <Typography variant="body2" color="text.secondary">
              Bạn có chắc chắn muốn xóa tài khoản của người dùng <b>{userToDelete?.fullName}</b> ({userToDelete?.email})? 
              Hành động này không thể hoàn tác và có thể làm ảnh hưởng đến các nhật ký liên quan.
            </Typography>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button color="inherit" onClick={() => setOpenDeleteDialog(false)}>
              Hủy
            </Button>
            <Button variant="contained" color="error" onClick={handleDeleteUser}>
              Xóa vĩnh viễn
            </Button>
          </DialogActions>
        </Dialog>

        {/* Dialog: View Account Detail */}
        <Dialog 
          open={openDetailDialog} 
          onClose={() => setOpenDetailDialog(false)}
          fullWidth
          maxWidth="sm"
          PaperProps={{
            sx: { bgcolor: 'background.paper', border: '1px solid rgba(0, 0, 0, 0.08)', borderRadius: 3 }
          }}
        >
          <DialogTitle sx={{ borderBottom: '1px solid rgba(27, 94, 32, 0.08)', pb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" sx={{ fontWeight: 800 }}>
              Thông tin chi tiết tài khoản
            </Typography>
            <IconButton onClick={() => setOpenDetailDialog(false)} color="inherit" size="small">
              <Close />
            </IconButton>
          </DialogTitle>
          <DialogContent sx={{ py: 3 }}>
            {loadingDetail ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 6 }}>
                <CircularProgress color="primary" size={40} sx={{ mb: 2 }} />
                <Typography variant="body2" color="text.secondary">Đang tải thông tin chi tiết...</Typography>
              </Box>
            ) : detailUser ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                
                {/* Header: Avatar and Identity */}
                <Box sx={{ display: 'flex', gap: 2.5, alignItems: 'center', p: 2, bgcolor: 'rgba(255, 255, 255, 0.01)', borderRadius: 3, border: '1px solid rgba(27, 94, 32, 0.08)' }}>
                  <Avatar 
                    src={`https://api.dicebear.com/7.x/identicon/svg?seed=${encodeURIComponent(detailUser.email || '')}`}
                    sx={{ width: 70, height: 70, bgcolor: 'rgba(255, 255, 255, 0.03)', border: '2px solid rgba(27, 94, 32, 0.15)' }}
                  />
                  <Box>
                    <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary' }}>
                      {detailUser.fullName}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      {detailUser.email}
                    </Typography>
                    <Chip 
                      label={getRoleLabel(detailUser.roleName)} 
                      color={getRoleBadgeColor(detailUser.roleName)} 
                      size="small" 
                      sx={{ fontWeight: 600 }}
                    />
                  </Box>
                </Box>

                {/* Body Details dynamically rendered based on Role */}
                {detailUser.roleName?.toLowerCase() === 'farmer' && (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                    <Grid container spacing={2}>
                      <Grid item xs={6}>
                        <Paper sx={{ p: 2, bgcolor: 'rgba(255,255,255,0.01)', border: '1px solid rgba(27, 94, 32, 0.08)' }}>
                          <Typography variant="caption" color="text.secondary" display="block">TỔNG SỐ LÔ HÀNG ĐÃ XUẤT</Typography>
                          <Typography variant="h5" sx={{ fontWeight: 800, mt: 0.5, color: 'secondary.light' }}>{detailUser.totalBatches} lô hàng</Typography>
                        </Paper>
                      </Grid>
                      <Grid item xs={6}>
                        <Paper sx={{ p: 2, bgcolor: 'rgba(255,255,255,0.01)', border: '1px solid rgba(27, 94, 32, 0.08)', display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
                          <Box>
                            <Typography variant="caption" color="text.secondary" display="block">HTX KIỂM DUYỆT LIÊN KẾT</Typography>
                            <Typography variant="subtitle1" sx={{ fontWeight: 700, mt: 0.5, color: 'success.light' }}>
                              {detailUser.cooperativeName || 'Chưa liên kết'}
                            </Typography>
                          </Box>
                          {detailUser.cooperativeName && (
                            <Box sx={{ mt: 1 }}>
                              <Chip 
                                label={detailUser.cooperativeApproved ? 'Đã duyệt liên kết' : 'Chờ HTX phê duyệt'} 
                                size="small" 
                                color={detailUser.cooperativeApproved ? 'success' : 'warning'} 
                                sx={{ fontWeight: 700, height: 20, fontSize: '0.7rem' }} 
                              />
                            </Box>
                          )}
                        </Paper>
                      </Grid>
                    </Grid>

                    <Divider sx={{ bgcolor: 'rgba(255, 255, 255, 0.03)' }} />

                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                        🌾 Các trang trại thuộc sở hữu ({detailUser.farms?.length || 0})
                      </Typography>
                      {detailUser.farms?.length > 0 ? (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                          {detailUser.farms.map((f, i) => (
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

                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                        🏢 Doanh nghiệp thu mua liên kết ({detailUser.enterprises?.length || 0})
                      </Typography>
                      {detailUser.enterprises?.length > 0 ? (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                          {detailUser.enterprises.map((e, i) => (
                            <Chip key={i} label={`${e.fullName} (${e.phone || 'Không có SĐT'})`} color="secondary" variant="outlined" size="small" sx={{ fontWeight: 600 }} />
                          ))}
                        </Box>
                      ) : (
                        <Typography variant="body2" color="text.secondary">Chưa ghi nhận liên kết với doanh nghiệp nào.</Typography>
                      )}
                    </Box>

                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                        🍏 Các loại trái cây đang trồng ({detailUser.fruits?.length || 0})
                      </Typography>
                      {detailUser.fruits?.length > 0 ? (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                          {detailUser.fruits.map((fr, i) => (
                            <Chip key={i} label={fr} color="success" size="small" sx={{ fontWeight: 600 }} />
                          ))}
                        </Box>
                      ) : (
                        <Typography variant="body2" color="text.secondary">Chưa ghi nhận hoạt động gieo trồng.</Typography>
                      )}
                    </Box>
                  </Box>
                )}

                {detailUser.roleName?.toLowerCase() === 'cooperative' && (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                    <Grid container spacing={2}>
                      <Grid item xs={6}>
                        <Paper sx={{ p: 2, bgcolor: 'rgba(255,255,255,0.01)', border: '1px solid rgba(27, 94, 32, 0.08)' }}>
                          <Typography variant="caption" color="text.secondary" display="block">SỐ LÔ HÀNG ĐÃ KIỂM DUYỆT</Typography>
                          <Typography variant="h5" sx={{ fontWeight: 800, mt: 0.5, color: 'success.light' }}>{detailUser.totalInspected} lô hàng</Typography>
                        </Paper>
                      </Grid>
                      <Grid item xs={6}>
                        <Paper sx={{ p: 2, bgcolor: 'rgba(255,255,255,0.01)', border: '1px solid rgba(27, 94, 32, 0.08)' }}>
                          <Typography variant="caption" color="text.secondary" display="block">ĐỊA CHỈ TRỤ SỞ</Typography>
                          <Typography variant="body2" sx={{ fontWeight: 600, mt: 0.5, color: 'text.primary' }}>{detailUser.address}</Typography>
                        </Paper>
                      </Grid>
                    </Grid>

                    <Divider sx={{ bgcolor: 'rgba(255, 255, 255, 0.03)' }} />

                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                        👨‍🌾 Các nông dân liên kết kiểm định ({detailUser.farmers?.length || 0})
                      </Typography>
                      {detailUser.farmers?.length > 0 ? (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                          {detailUser.farmers.map((farmer, i) => (
                            <Box key={i} sx={{ p: 1.5, bgcolor: 'rgba(255, 255, 255, 0.01)', borderRadius: 2, display: 'flex', justifyContent: 'space-between', border: '1px solid rgba(27, 94, 32, 0.08)' }}>
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>{farmer.fullName}</Typography>
                              <Typography variant="caption" color="text.secondary">{farmer.email} | SĐT: {farmer.phone || 'Không có SĐT'}</Typography>
                            </Box>
                          ))}
                        </Box>
                      ) : (
                        <Typography variant="body2" color="text.secondary">Chưa có nông dân nào đăng ký thuộc Hợp tác xã kiểm định này.</Typography>
                      )}
                    </Box>
                  </Box>
                )}

                {detailUser.roleName?.toLowerCase() === 'enterprise' && (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                    <Grid container spacing={2}>
                      <Grid item xs={12}>
                        <Paper sx={{ p: 2, bgcolor: 'rgba(0,176,255,0.04)', border: '1px solid rgba(0,176,255,0.1)' }}>
                          <Typography variant="caption" color="secondary.light" display="block">TỔNG SỐ LÔ HÀNG ĐÃ HOÀN THÀNH LÊN BLOCKCHAIN</Typography>
                          <Typography variant="h5" sx={{ fontWeight: 800, mt: 0.5, color: 'text.primary', display: 'flex', alignItems: 'center', gap: 1 }}>
                            🔗 {detailUser.totalBlockchain} lô hàng
                          </Typography>
                        </Paper>
                      </Grid>
                    </Grid>

                    <Divider sx={{ bgcolor: 'rgba(255, 255, 255, 0.03)' }} />

                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                        🚜 Các trang trại đang thu mua liên kết ({detailUser.farms?.length || 0})
                      </Typography>
                      {detailUser.farms?.length > 0 ? (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                          {detailUser.farms.map((f, i) => (
                            <Box key={i} sx={{ p: 1.5, bgcolor: 'rgba(255, 255, 255, 0.01)', borderRadius: 2, display: 'flex', justifyContent: 'space-between', border: '1px solid rgba(27, 94, 32, 0.08)' }}>
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>{f.farmName}</Typography>
                              <Typography variant="caption" color="text.secondary">Chủ trang trại: {f.ownerName} | {f.address}</Typography>
                            </Box>
                          ))}
                        </Box>
                      ) : (
                        <Typography variant="body2" color="text.secondary">Chưa ghi nhận liên kết thu mua với trang trại nào.</Typography>
                      )}
                    </Box>
                  </Box>
                )}

              </Box>
            ) : (
              <Typography variant="body2" color="text.secondary" align="center">Lỗi tải dữ liệu.</Typography>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 2.5, borderTop: '1px solid rgba(27, 94, 32, 0.08)' }}>
            <Button variant="contained" color="inherit" onClick={() => setOpenDetailDialog(false)}>
              Đóng lại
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

export default UserManagement;
