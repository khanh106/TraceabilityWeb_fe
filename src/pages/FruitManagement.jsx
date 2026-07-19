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
  Tooltip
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

function FruitManagement() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [fruits, setFruits] = useState([]);
  const [loading, setLoading] = useState(false);

  // Modal Dialog Form State
  const [openDialog, setOpenDialog] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentFruit, setCurrentFruit] = useState({
    fruitId: 0,
    fruitName: '',
    scientificName: '',
    description: ''
  });

  // Delete Confirmation State
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [fruitToDelete, setFruitToDelete] = useState(null);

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
      fetchFruits();
    } catch (e) {
      console.error(e);
      navigate('/login');
    }
  }, [navigate]);

  const fetchFruits = async () => {
    setLoading(true);
    try {
      const response = await API.get('/api/fruits');
      setFruits(response.data);
    } catch (err) {
      console.error(err);
      showSnackbar('Không thể tải danh sách hoa quả.', 'error');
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

  const handleOpenAddDialog = () => {
    setEditMode(false);
    setCurrentFruit({
      fruitId: 0,
      fruitName: '',
      scientificName: '',
      description: ''
    });
    setValidationErrors({});
    setOpenDialog(true);
  };

  const handleOpenEditDialog = (fruit) => {
    setEditMode(true);
    setCurrentFruit({
      fruitId: fruit.fruitId,
      fruitName: fruit.fruitName || '',
      scientificName: fruit.scientificName || '',
      description: fruit.description || ''
    });
    setValidationErrors({});
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentFruit(prev => ({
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
    if (!currentFruit.fruitName.trim()) {
      errors.fruitName = 'Tên loại quả không được để trống';
    }
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveFruit = async () => {
    if (!validateForm()) return;

    try {
      if (editMode) {
        // Update fruit
        const response = await API.put(`/api/fruits/${currentFruit.fruitId}`, currentFruit);
        showSnackbar('Cập nhật loại quả thành công!');
        // Update in state
        setFruits(prev => prev.map(f => f.fruitId === currentFruit.fruitId ? response.data : f));
      } else {
        // Create fruit
        const response = await API.post('/api/fruits', currentFruit);
        showSnackbar('Thêm mới loại quả thành công!');
        // Append to state
        setFruits(prev => [...prev, response.data]);
      }
      setOpenDialog(false);
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.message || 'Có lỗi xảy ra khi lưu thông tin.';
      showSnackbar(errMsg, 'error');
    }
  };

  const handleOpenDeleteDialog = (fruit) => {
    setFruitToDelete(fruit);
    setOpenDeleteDialog(true);
  };

  const handleCloseDeleteDialog = () => {
    setOpenDeleteDialog(false);
    setFruitToDelete(null);
  };

  const handleDeleteFruit = async () => {
    if (!fruitToDelete) return;

    try {
      await API.delete(`/api/fruits/${fruitToDelete.fruitId}`);
      showSnackbar('Xóa loại quả thành công!');
      setFruits(prev => prev.filter(f => f.fruitId !== fruitToDelete.fruitId));
      handleCloseDeleteDialog();
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.message || 'Không thể xóa loại quả này. Quả có thể đang thuộc về một lô hàng.';
      showSnackbar(errMsg, 'error');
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
                <Agriculture color="primary" /> Danh mục loại hoa quả
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Định nghĩa các loại quả sạch được theo dõi và truy xuất nguồn gốc trong chuỗi cung ứng.
              </Typography>
            </Box>
            
            <Stack direction="row" spacing={2}>
              <IconButton onClick={fetchFruits} disabled={loading} color="inherit" sx={{ border: '1px solid rgba(27, 94, 32, 0.08)' }}>
                <Refresh />
              </IconButton>
              <Button
                variant="contained"
                color="primary"
                startIcon={<Add />}
                onClick={handleOpenAddDialog}
                sx={{ fontWeight: 600, borderRadius: 2 }}
              >
                Thêm loại quả
              </Button>
            </Stack>
          </Box>

          {/* Fruits Data Table */}
          <Card sx={{ border: '1px solid rgba(27, 94, 32, 0.08)', bgcolor: 'background.paper', borderRadius: 3 }}>
            <TableContainer component={Paper} elevation={0} sx={{ bgcolor: 'transparent' }}>
              <Table sx={{ minWidth: 650 }}>
                <TableHead sx={{ bgcolor: 'rgba(255, 255, 255, 0.01)' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>ID</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Tên loại quả</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Tên khoa học</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Mô tả chi tiết</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)', pr: 4 }}>Thao tác</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {fruits.length > 0 ? (
                    fruits.map((fruit) => (
                      <TableRow 
                        key={fruit.fruitId}
                        sx={{ 
                          '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.01)' },
                          '& td': { borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }
                        }}
                      >
                        <TableCell sx={{ color: 'text.secondary', fontWeight: 600 }}>{fruit.fruitId}</TableCell>
                        <TableCell sx={{ color: 'text.primary', fontWeight: 700 }}>{fruit.fruitName}</TableCell>
                        <TableCell sx={{ color: 'secondary.light', fontStyle: 'italic' }}>{fruit.scientificName || 'Chưa cập nhật'}</TableCell>
                        <TableCell sx={{ color: 'text.secondary', maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {fruit.description || 'Không có mô tả'}
                        </TableCell>
                        <TableCell align="right" sx={{ pr: 3 }}>
                          <Stack direction="row" spacing={1} justifyContent="flex-end">
                            <Tooltip title="Chỉnh sửa">
                              <IconButton size="small" onClick={() => handleOpenEditDialog(fruit)} sx={{ color: 'secondary.main', '&:hover': { bgcolor: 'rgba(255, 152, 0, 0.08)' } }}>
                                <Edit fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Xóa">
                              <IconButton size="small" onClick={() => handleOpenDeleteDialog(fruit)} sx={{ color: 'error.main', '&:hover': { bgcolor: 'rgba(211,47,47,0.1)' } }}>
                                <Delete fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                        {loading ? 'Đang tải dữ liệu...' : 'Chưa có loại hoa quả nào trong danh mục.'}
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
            {editMode ? 'Chỉnh sửa loại hoa quả' : 'Thêm mới loại hoa quả'}
          </DialogTitle>
          <DialogContent sx={{ mt: 2 }}>
            <Stack spacing={3}>
              <TextField
                name="fruitName"
                label="Tên loại quả *"
                value={currentFruit.fruitName}
                onChange={handleInputChange}
                error={!!validationErrors.fruitName}
                helperText={validationErrors.fruitName}
                fullWidth
                variant="outlined"
                placeholder="Ví dụ: Dưa lưới Huỳnh Long"
              />
              <TextField
                name="scientificName"
                label="Tên khoa học"
                value={currentFruit.scientificName}
                onChange={handleInputChange}
                fullWidth
                variant="outlined"
                placeholder="Ví dụ: Cucumis melo"
              />
              <TextField
                name="description"
                label="Mô tả"
                value={currentFruit.description}
                onChange={handleInputChange}
                multiline
                rows={4}
                fullWidth
                variant="outlined"
                placeholder="Mô tả chi tiết về đặc tính, xuất xứ của loại quả này..."
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 3, borderTop: '1px solid rgba(27, 94, 32, 0.08)' }}>
            <Button onClick={handleCloseDialog} color="inherit" sx={{ color: 'text.secondary' }}>
              Hủy
            </Button>
            <Button onClick={handleSaveFruit} variant="contained" color="primary" sx={{ fontWeight: 600 }}>
              {editMode ? 'Lưu thay đổi' : 'Thêm mới'}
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
              Bạn có chắc chắn muốn xóa loại quả <b>{fruitToDelete?.fruitName}</b> khỏi hệ thống?
            </Typography>
            <Typography variant="body2" color="error" sx={{ mt: 1 }}>
              Lưu ý: Hành động này không thể hoàn tác và chỉ có thể thực hiện nếu loại quả này chưa liên kết với lô hàng nào.
            </Typography>
          </DialogContent>
          <DialogActions sx={{ p: 2.5 }}>
            <Button onClick={handleCloseDeleteDialog} color="inherit" sx={{ color: 'text.secondary' }}>
              Hủy
            </Button>
            <Button onClick={handleDeleteFruit} variant="contained" color="error" sx={{ fontWeight: 600 }}>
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

export default FruitManagement;
