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
  Chip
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
  LockOpen
} from '@mui/icons-material';
import API from '../services/api';

// Theme configuration matching the Dashboard
const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#2e7d32', // Forest Green
      light: '#4caf50',
      dark: '#1b5e20',
    },
    secondary: {
      main: '#00b0ff', // Vivid Blue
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

  // Errors for fields
  const [fieldErrors, setFieldErrors] = useState({});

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

  if (!user) return null;

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
        
        {/* Top App Bar */}
        <AppBar position="static" elevation={0} sx={{ background: '#112240', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <Container maxWidth="lg">
            <Toolbar sx={{ justifyContent: 'space-between', px: { xs: 0 } }}>
              <Stack direction="row" spacing={1} alignItems="center">
                <AccountTree sx={{ color: '#00b0ff', fontSize: 26 }} />
                <Typography variant="h6" sx={{ fontWeight: 800, letterSpacing: '0.05em', cursor: 'pointer' }} onClick={() => navigate('/dashboard')}>
                  FRUIT<span style={{ color: '#00b0ff' }}>CHAIN</span>
                </Typography>
                <Divider orientation="vertical" flexItem sx={{ mx: 2, bgcolor: 'rgba(255,255,255,0.1)' }} />
                <Typography variant="subtitle1" sx={{ color: 'text.secondary', display: { xs: 'none', sm: 'block' } }}>
                  Quản lý tài khoản
                </Typography>
              </Stack>
              <Button 
                variant="text" 
                color="inherit" 
                startIcon={<ArrowBack />} 
                onClick={() => navigate('/dashboard')}
                sx={{ color: '#94a3b8' }}
              >
                Quay lại Dashboard
              </Button>
            </Toolbar>
          </Container>
        </AppBar>

        {/* Main Content */}
        <Container maxWidth="lg" sx={{ py: 6 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Person color="primary" sx={{ fontSize: 35 }} /> Quản lý tài khoản người dùng
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Thêm mới, chỉnh sửa thông tin hoặc phân quyền hoạt động cho nông dân, hợp tác xã, doanh nghiệp.
              </Typography>
            </Box>
            <Stack direction="row" spacing={2}>
              <IconButton onClick={loadUsers} disabled={loading} color="inherit" sx={{ border: '1px solid rgba(255,255,255,0.1)' }}>
                <Refresh />
              </IconButton>
              <Button
                variant="contained"
                color="primary"
                startIcon={<Add />}
                onClick={handleOpenCreate}
                sx={{ borderRadius: 2, fontWeight: 600 }}
              >
                Tạo tài khoản mới
              </Button>
            </Stack>
          </Box>

          {/* User List Table */}
          <Card sx={{ border: '1px solid rgba(255, 255, 255, 0.08)', bgcolor: '#112240', borderRadius: 3 }}>
            <TableContainer component={Paper} elevation={0} sx={{ bgcolor: 'transparent' }}>
              <Table sx={{ minWidth: 650 }}>
                <TableHead sx={{ bgcolor: 'rgba(255,255,255,0.02)' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Họ tên</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Email</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Số điện thoại</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Vai trò</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Trạng thái</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Ngày tạo</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)', pr: 4 }}>Thao tác</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {usersList.length > 0 ? (
                    usersList.map((u) => (
                      <TableRow 
                        key={u.userId}
                        sx={{ 
                          '&:hover': { bgcolor: 'rgba(255,255,255,0.02)' },
                          '& td': { borderBottom: '1px solid rgba(255,255,255,0.05)' }
                        }}
                      >
                        <TableCell sx={{ color: '#f8fafc', fontWeight: 600 }}>{u.fullName}</TableCell>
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
                          {u.status ? (
                            <Chip icon={<LockOpen />} label="Hoạt động" color="success" size="small" variant="outlined" sx={{ fontWeight: 600 }} />
                          ) : (
                            <Chip icon={<Lock />} label="Bị khóa" color="default" size="small" variant="outlined" sx={{ fontWeight: 600 }} />
                          )}
                        </TableCell>
                        <TableCell sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>{formatDate(u.createdAt)}</TableCell>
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
                                disabled={u.email.toLowerCase() === user.email.toLowerCase()}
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
                      <TableCell colSpan={7} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                        {loading ? 'Đang tải danh sách...' : 'Chưa có tài khoản nào được tạo.'}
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
            sx: { bgcolor: '#112240', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 3 }
          }}
        >
          <DialogTitle sx={{ borderBottom: '1px solid rgba(255,255,255,0.05)', pb: 2 }}>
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
          <DialogActions sx={{ p: 2.5, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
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
            sx: { bgcolor: '#112240', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 3 }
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
