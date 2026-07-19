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
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  FormHelperText
} from '@mui/material';
import {
  AccountTree,
  ArrowBack,
  Edit,
  Delete,
  Add,
  Refresh,
  Agriculture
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

function FarmManagement() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [farms, setFarms] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(false);

  // Modal Dialog Form State
  const [openDialog, setOpenDialog] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentFarm, setCurrentFarm] = useState({
    farmId: 0,
    farmName: '',
    address: '',
    area: '',
    ownerId: ''
  });

  // Delete Confirmation State
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [farmToDelete, setFarmToDelete] = useState(null);

  // Alert/Notification State
  const [notification, setNotification] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  // Errors for fields
  const [validationErrors, setValidationErrors] = useState({});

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
      if (u.role?.toLowerCase() !== 'admin') {
        navigate('/dashboard');
        return;
      }
      setUser(u);
      fetchFarms();
      fetchUsers();
    } catch (e) {
      console.error(e);
      navigate('/login');
    }
  }, [navigate]);

  const fetchFarms = async () => {
    setLoading(true);
    try {
      const response = await API.get('/api/farms');
      setFarms(response.data);
    } catch (err) {
      console.error(err);
      showSnackbar('Không thể tải danh sách trang trại.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await API.get('/api/users');
      setUsersList(response.data);
    } catch (err) {
      console.error(err);
      showSnackbar('Không thể tải danh sách tài khoản chủ trang trại.', 'error');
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

  const handleOpenAddDialog = () => {
    setEditMode(false);
    setCurrentFarm({
      farmId: 0,
      farmName: '',
      address: '',
      area: '',
      ownerId: ''
    });
    setValidationErrors({});
    setOpenDialog(true);
  };

  const handleOpenEditDialog = (farm) => {
    setEditMode(true);
    setCurrentFarm({
      farmId: farm.farmId,
      farmName: farm.farmName || '',
      address: farm.address || '',
      area: farm.area !== undefined && farm.area !== null ? farm.area.toString() : '',
      ownerId: farm.ownerId || ''
    });
    setValidationErrors({});
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentFarm(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear validation error on change
    if (validationErrors[name]) {
      setValidationErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!currentFarm.farmName.trim()) {
      errors.farmName = 'Tên trang trại không được để trống';
    }
    if (!currentFarm.address.trim()) {
      errors.address = 'Địa chỉ không được để trống';
    }
    if (!currentFarm.area) {
      errors.area = 'Diện tích không được để trống';
    } else if (isNaN(Number(currentFarm.area)) || Number(currentFarm.area) <= 0) {
      errors.area = 'Diện tích phải là số dương hợp lệ';
    }
    if (!currentFarm.ownerId) {
      errors.ownerId = 'Vui lòng chọn chủ trang trại';
    }
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveFarm = async () => {
    if (!validateForm()) return;

    const payload = {
      ...currentFarm,
      area: parseFloat(currentFarm.area),
      ownerId: parseInt(currentFarm.ownerId)
    };

    try {
      if (editMode) {
        // Update farm
        const response = await API.put(`/api/farms/${currentFarm.farmId}`, payload);
        showSnackbar('Cập nhật trang trại thành công!');
        
        // Find owner details to update local state without complete reload
        const ownerDetails = usersList.find(u => u.userId === payload.ownerId);
        const updatedFarm = {
          ...response.data,
          ownerName: ownerDetails ? ownerDetails.fullName : ''
        };
        
        setFarms(prev => prev.map(f => f.farmId === currentFarm.farmId ? updatedFarm : f));
      } else {
        // Create farm
        const response = await API.post('/api/farms', payload);
        showSnackbar('Thêm mới trang trại thành công!');
        
        const ownerDetails = usersList.find(u => u.userId === payload.ownerId);
        const newFarm = {
          ...response.data,
          ownerName: ownerDetails ? ownerDetails.fullName : ''
        };
        
        setFarms(prev => [...prev, newFarm]);
      }
      setOpenDialog(false);
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.message || 'Có lỗi xảy ra khi lưu thông tin.';
      showSnackbar(errMsg, 'error');
    }
  };

  const handleOpenDeleteDialog = (farm) => {
    setFarmToDelete(farm);
    setOpenDeleteDialog(true);
  };

  const handleCloseDeleteDialog = () => {
    setOpenDeleteDialog(false);
    setFarmToDelete(null);
  };

  const handleDeleteFarm = async () => {
    if (!farmToDelete) return;

    try {
      await API.delete(`/api/farms/${farmToDelete.farmId}`);
      showSnackbar('Xóa trang trại thành công!');
      setFarms(prev => prev.filter(f => f.farmId !== farmToDelete.farmId));
      handleCloseDeleteDialog();
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.message || 'Không thể xóa trang trại này. Trang trại có thể đã liên kết với các lô hàng.';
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
        day: '2-digit'
      });
    } catch (e) {
      return dateString;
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

        {/* Main Content */}
        <Container maxWidth="lg" sx={{ py: 6 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Agriculture color="primary" /> Danh sách trang trại thành viên
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Quản lý các cơ sở trang trại, diện tích canh tác và chủ hộ tham gia vào hệ thống.
              </Typography>
            </Box>
            
            <Stack direction="row" spacing={2}>
              <IconButton onClick={() => { fetchFarms(); fetchUsers(); }} disabled={loading} color="inherit" sx={{ border: '1px solid rgba(27, 94, 32, 0.08)' }}>
                <Refresh />
              </IconButton>
              <Button
                variant="contained"
                color="primary"
                startIcon={<Add />}
                onClick={handleOpenAddDialog}
                sx={{ fontWeight: 600, borderRadius: 2 }}
              >
                Thêm trang trại
              </Button>
            </Stack>
          </Box>

          {/* Farms Data Table */}
          <Card sx={{ border: '1px solid rgba(27, 94, 32, 0.08)', bgcolor: 'background.paper', borderRadius: 3 }}>
            <TableContainer component={Paper} elevation={0} sx={{ bgcolor: 'transparent' }}>
              <Table sx={{ minWidth: 650 }}>
                <TableHead sx={{ bgcolor: 'rgba(255, 255, 255, 0.01)' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>ID</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Tên trang trại</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Địa chỉ</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Diện tích (ha)</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Chủ trang trại</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Ngày tạo</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)', pr: 4 }}>Thao tác</TableCell>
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
                        <TableCell sx={{ color: 'text.secondary', fontWeight: 600 }}>{farm.farmId}</TableCell>
                        <TableCell sx={{ color: 'text.primary', fontWeight: 700 }}>{farm.farmName}</TableCell>
                        <TableCell sx={{ color: 'text.secondary', maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {farm.address}
                        </TableCell>
                        <TableCell sx={{ color: 'secondary.light', fontWeight: 700 }}>
                          {farm.area} ha
                        </TableCell>
                        <TableCell sx={{ color: 'text.primary' }}>
                          {farm.ownerName || `ID: ${farm.ownerId}`}
                        </TableCell>
                        <TableCell sx={{ color: 'text.secondary' }}>
                          {formatDate(farm.createdAt)}
                        </TableCell>
                        <TableCell align="right" sx={{ pr: 3 }}>
                          <Stack direction="row" spacing={1} justifyContent="flex-end">
                            <Tooltip title="Chỉnh sửa">
                              <IconButton size="small" onClick={() => handleOpenEditDialog(farm)} sx={{ color: 'secondary.main', '&:hover': { bgcolor: 'rgba(255, 152, 0, 0.08)' } }}>
                                <Edit fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Xóa">
                              <IconButton size="small" onClick={() => handleOpenDeleteDialog(farm)} sx={{ color: 'error.main', '&:hover': { bgcolor: 'rgba(211,47,47,0.1)' } }}>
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
                        {loading ? 'Đang tải dữ liệu...' : 'Chưa có trang trại nào được đăng ký.'}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Container>

        {/* Add/Edit Modal Dialog */}
        <Dialog 
          open={openDialog} 
          onClose={handleCloseDialog}
          fullWidth
          maxWidth="sm"
          PaperProps={{
            sx: { bgcolor: 'background.paper', border: '1px solid rgba(0, 0, 0, 0.08)', borderRadius: 3 }
          }}
        >
          <DialogTitle sx={{ fontWeight: 800, borderBottom: '1px solid rgba(27, 94, 32, 0.08)', pb: 2 }}>
            {editMode ? 'Chỉnh sửa trang trại' : 'Đăng ký trang trại mới'}
          </DialogTitle>
          <DialogContent sx={{ mt: 2 }}>
            <Stack spacing={3}>
              <TextField
                name="farmName"
                label="Tên trang trại *"
                value={currentFarm.farmName}
                onChange={handleInputChange}
                error={!!validationErrors.farmName}
                helperText={validationErrors.farmName}
                fullWidth
                variant="outlined"
                placeholder="Ví dụ: Trang trại Organics Đà Lạt"
              />
              <TextField
                name="address"
                label="Địa chỉ *"
                value={currentFarm.address}
                onChange={handleInputChange}
                error={!!validationErrors.address}
                helperText={validationErrors.address}
                fullWidth
                variant="outlined"
                placeholder="Ví dụ: 12 Hùng Vương, Phường 9, Đà Lạt"
              />
              <TextField
                name="area"
                label="Diện tích (Hecta - ha) *"
                value={currentFarm.area}
                onChange={handleInputChange}
                error={!!validationErrors.area}
                helperText={validationErrors.area}
                fullWidth
                variant="outlined"
                placeholder="Ví dụ: 2.5"
              />
              
              <FormControl fullWidth error={!!validationErrors.ownerId} variant="outlined">
                <InputLabel id="owner-select-label">Chủ trang trại *</InputLabel>
                <Select
                  labelId="owner-select-label"
                  name="ownerId"
                  value={currentFarm.ownerId}
                  onChange={handleInputChange}
                  label="Chủ trang trại *"
                >
                  <MenuItem value="">
                    <em>Chọn chủ trang trại</em>
                  </MenuItem>
                  {usersList.map((usr) => (
                    <MenuItem key={usr.userId} value={usr.userId}>
                      {usr.fullName} ({usr.roleName || 'Không có vai trò'} - {usr.email})
                    </MenuItem>
                  ))}
                </Select>
                {validationErrors.ownerId && (
                  <FormHelperText>{validationErrors.ownerId}</FormHelperText>
                )}
              </FormControl>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 3, borderTop: '1px solid rgba(27, 94, 32, 0.08)' }}>
            <Button onClick={handleCloseDialog} color="inherit" sx={{ color: 'text.secondary' }}>
              Hủy
            </Button>
            <Button onClick={handleSaveFarm} variant="contained" color="primary" sx={{ fontWeight: 600 }}>
              {editMode ? 'Lưu thay đổi' : 'Đăng ký'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog
          open={openDeleteDialog}
          onClose={handleCloseDeleteDialog}
          PaperProps={{
            sx: { bgcolor: 'background.paper', border: '1px solid rgba(0, 0, 0, 0.08)', borderRadius: 3 }
          }}
        >
          <DialogTitle sx={{ fontWeight: 800 }}>Xác nhận xóa</DialogTitle>
          <DialogContent>
            <Typography variant="body1" sx={{ color: 'text.primary' }}>
              Bạn có chắc chắn muốn xóa trang trại <b>{farmToDelete?.farmName}</b> khỏi hệ thống?
            </Typography>
            <Typography variant="body2" color="error" sx={{ mt: 1 }}>
              Lưu ý: Hành động này không thể hoàn tác và chỉ có thể thực hiện nếu trang trại này chưa có lô hàng (Batch) nào liên kết.
            </Typography>
          </DialogContent>
          <DialogActions sx={{ p: 2.5 }}>
            <Button onClick={handleCloseDeleteDialog} color="inherit" sx={{ color: 'text.secondary' }}>
              Hủy
            </Button>
            <Button onClick={handleDeleteFarm} variant="contained" color="error" sx={{ fontWeight: 600 }}>
              Xóa bỏ
            </Button>
          </DialogActions>
        </Dialog>

        {/* Notification Toast */}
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

        {/* Footer */}
        <Box sx={{ mt: 'auto', py: 3, borderTop: '1px solid rgba(27, 94, 32, 0.08)', bgcolor: 'background.paper', textAlign: 'center' }}>
          <Container maxWidth="lg">
            <Typography variant="body2" color="text.secondary">
              © {new Date().getFullYear()} FruitChain Platform. Cổng quản trị chuỗi cung ứng.
            </Typography>
          </Container>
        </Box>

      </Box>
    </ThemeProvider>
  );
}

export default FarmManagement;
