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
  FormHelperText,
  Grid,
  Chip
} from '@mui/material';
import {
  AccountTree,
  ArrowBack,
  Add,
  Refresh,
  Agriculture,
  CalendarToday,
  Spa,
  WaterDrop,
  Grass,
  ChevronRight,
  Timeline,
  Done,
  Clear,
  HourglassEmpty,
  HomeWork,
  Business,
  Info
} from '@mui/icons-material';
import API from '../services/api';

// Theme configuration matching the main theme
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

function FarmerDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  
  // Data lists
  const [batches, setBatches] = useState([]);
  const [fruits, setFruits] = useState([]);
  const [farms, setFarms] = useState([]);
  const [enterprises, setEnterprises] = useState([]);
  const [loading, setLoading] = useState(false);

  // Registration Dialog State
  const [openRegisterDialog, setOpenRegisterDialog] = useState(false);
  const [newBatch, setNewBatch] = useState({
    fruitId: '',
    farmId: '',
    quantity: '',
    unit: '',
    area: '',
    enterpriseId: '',
    plantDate: new Date().toISOString().split('T')[0],
    image: ''
  });
  const [registerErrors, setRegisterErrors] = useState({});

  // Timeline / Logs Drawer/Dialog State
  const [openLogsDialog, setOpenLogsDialog] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [logs, setLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);

  // New Log Entry State
  const [newLog, setNewLog] = useState({
    activity: 'Tưới nước',
    customActivity: '',
    description: '',
    activityDate: new Date().toISOString().split('T')[0],
    image: ''
  });
  const [logErrors, setLogErrors] = useState({});

  // Register Farm State
  const [openFarmDialog, setOpenFarmDialog] = useState(false);
  const [newFarm, setNewFarm] = useState({ farmName: '', address: '', area: '' });
  const [farmErrors, setFarmErrors] = useState({});

  // Register Enterprise State
  const [openEnterpriseDialog, setOpenEnterpriseDialog] = useState(false);
  const [newEnterprise, setNewEnterprise] = useState({ fullName: '', email: '', phone: '', password: '' });
  const [enterpriseErrors, setEnterpriseErrors] = useState({});

  // Notification State
  const [notification, setNotification] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  // Confirm Submit Inspection Dialog State
  const [openConfirmDialog, setOpenConfirmDialog] = useState(false);
  const [selectedBatchForInspection, setSelectedBatchForInspection] = useState(null);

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
      
      // Load initial data
      fetchBatches();
      fetchFruits();
      fetchFarms(u.id);
      fetchEnterprises();
    } catch (e) {
      console.error(e);
      navigate('/login');
    }
  }, [navigate]);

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

  // API calls
  const fetchBatches = async () => {
    setLoading(true);
    try {
      const response = await API.get('/api/batches');
      setBatches(response.data);
    } catch (err) {
      console.error(err);
      showSnackbar('Không thể tải danh sách lô hàng.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchFruits = async () => {
    try {
      const response = await API.get('/api/fruits');
      setFruits(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchFarms = async (userId) => {
    try {
      const response = await API.get('/api/farms');
      // Filter farms belonging to this farmer
      const myFarms = response.data.filter(f => f.ownerId === userId);
      setFarms(myFarms);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchEnterprises = async () => {
    try {
      const response = await API.get('/api/users/my-enterprise-links');
      const approvedEnterprises = response.data
        .filter(l => l.status === 'Approved')
        .map(l => ({
          userId: l.enterpriseId,
          fullName: l.enterpriseName,
          email: l.enterpriseEmail,
          phone: l.enterprisePhone
        }));
      setEnterprises(approvedEnterprises);
    } catch (err) {
      console.error('Không thể tải danh sách doanh nghiệp liên kết:', err);
    }
  };

  const fetchLogs = async (batchId) => {
    setLogsLoading(true);
    try {
      const response = await API.get(`/api/batches/${batchId}/logs`);
      setLogs(response.data);
    } catch (err) {
      console.error(err);
      showSnackbar('Không thể tải nhật ký canh tác.', 'error');
    } finally {
      setLogsLoading(false);
    }
  };

  // Register batch handlers
  const handleOpenRegisterDialog = () => {
    if (farms.length === 0) {
      showSnackbar('Bạn cần có ít nhất một trang trại được đăng ký trước khi tạo lô quả. Hãy chọn tính năng "Đăng ký trang trại" ngoài Dashboard.', 'warning');
      return;
    }
    setNewBatch({
      fruitId: '',
      farmId: farms.length === 1 ? farms[0].farmId : '',
      quantity: '',
      unit: '',
      area: '',
      enterpriseId: '',
      plantDate: new Date().toISOString().split('T')[0],
      image: ''
    });
    setRegisterErrors({});
    setOpenRegisterDialog(true);
  };

  const handleRegisterInputChange = (e) => {
    const { name, value } = e.target;
    setNewBatch(prev => ({ ...prev, [name]: value }));
    if (registerErrors[name]) {
      setRegisterErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateRegisterForm = () => {
    const errors = {};
    if (!newBatch.fruitId) errors.fruitId = 'Vui lòng chọn loại trái cây';
    if (!newBatch.farmId) errors.farmId = 'Vui lòng chọn trang trại trồng';
    if (!newBatch.quantity) {
      errors.quantity = 'Số lượng cây không được để trống';
    } else if (isNaN(Number(newBatch.quantity)) || Number(newBatch.quantity) <= 0) {
      errors.quantity = 'Số lượng cây phải lớn hơn 0';
    }
    if (!newBatch.unit.trim()) {
      errors.unit = 'Sản lượng dự tính không được để trống';
    }
    if (!newBatch.area) {
      errors.area = 'Diện tích canh tác không được để trống';
    } else if (isNaN(Number(newBatch.area)) || Number(newBatch.area) <= 0) {
      errors.area = 'Diện tích canh tác phải lớn hơn 0';
    }
    if (!newBatch.enterpriseId) errors.enterpriseId = 'Vui lòng chọn doanh nghiệp tiếp nhận';
    if (!newBatch.plantDate) errors.plantDate = 'Vui lòng chọn ngày trồng';
    
    setRegisterErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleRegisterBatch = async () => {
    if (!validateRegisterForm()) return;

    const payload = {
      fruitId: parseInt(newBatch.fruitId),
      farmId: parseInt(newBatch.farmId),
      quantity: parseFloat(newBatch.quantity),
      unit: newBatch.unit,
      area: parseFloat(newBatch.area),
      enterpriseId: parseInt(newBatch.enterpriseId),
      plantDate: newBatch.plantDate,
      image: newBatch.image || null
    };

    try {
      const response = await API.post('/api/batches', payload);
      showSnackbar('Đăng ký lô hàng mới thành công!');
      
      // Fetch fresh batches to get complete Enterprise properties populated by the backend
      fetchBatches();
      setOpenRegisterDialog(false);
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.message || 'Lỗi khi tạo lô hàng mới.';
      showSnackbar(errMsg, 'error');
    }
  };

  // Logs dialog handlers
  const handleOpenLogsDialog = (batch) => {
    setSelectedBatch(batch);
    setNewLog({
      activity: 'Tưới nước',
      customActivity: '',
      description: '',
      activityDate: new Date().toISOString().split('T')[0],
      image: ''
    });
    setLogErrors({});
    setOpenLogsDialog(true);
    fetchLogs(batch.batchId);
  };

  const handleLogInputChange = (e) => {
    const { name, value } = e.target;
    setNewLog(prev => ({ ...prev, [name]: value }));
    if (logErrors[name]) {
      setLogErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateLogForm = () => {
    const errors = {};
    if (newLog.activity === 'Khác' && !newLog.customActivity.trim()) {
      errors.customActivity = 'Vui lòng nhập tên hoạt động khác';
    }
    if (!newLog.activityDate) {
      errors.activityDate = 'Vui lòng chọn ngày thực hiện';
    }
    if (!newLog.image) {
      errors.image = 'Vui lòng tải lên ảnh chụp thực tế của hoạt động';
    }
    setLogErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAddLog = async () => {
    if (!validateLogForm()) return;

    const finalActivity = newLog.activity === 'Khác' ? newLog.customActivity : newLog.activity;
    const payload = {
      activity: finalActivity,
      description: newLog.description,
      activityDate: newLog.activityDate,
      image: newLog.image || null
    };

    try {
      const response = await API.post(`/api/batches/${selectedBatch.batchId}/logs`, payload);
      showSnackbar('Thêm nhật ký canh tác thành công!');
      // Append to the list of logs, sorted descending by activityDate
      setLogs(prev => [response.data, ...prev].sort((a, b) => new Date(b.activityDate) - new Date(a.activityDate)));
      
      // Reset form
      setNewLog(prev => ({
        ...prev,
        customActivity: '',
        description: '',
        activityDate: new Date().toISOString().split('T')[0],
        image: ''
      }));
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.message || 'Lỗi khi ghi nhật ký.';
      showSnackbar(errMsg, 'error');
    }
  };

  const handleSubmitInspection = (batch) => {
    setSelectedBatchForInspection(batch);
    setOpenConfirmDialog(true);
  };

  const confirmSubmitInspection = async () => {
    if (!selectedBatchForInspection) return;
    try {
      await API.put(`/api/batches/${selectedBatchForInspection.batchId}/submit-inspection`);
      showSnackbar('Gửi kiểm định lô quả thành công!');
      fetchBatches();
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.message || 'Có lỗi xảy ra khi gửi kiểm định.';
      showSnackbar(errMsg, 'error');
    } finally {
      setOpenConfirmDialog(false);
      setSelectedBatchForInspection(null);
    }
  };

  const getStatusChip = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved':
        return <Chip icon={<Done />} label="Đã duyệt chất lượng" color="success" size="small" sx={{ fontWeight: 600 }} />;
      case 'pending':
        return <Chip icon={<HourglassEmpty />} label="Đợi duyệt" color="warning" size="small" sx={{ fontWeight: 600 }} />;
      case 'cultivating':
      default:
        return <Chip icon={<Spa />} label="Đang canh tác" color="info" size="small" sx={{ fontWeight: 600 }} />;
    }
  };

  const getLogIcon = (activity) => {
    const act = activity?.toLowerCase() || '';
    if (act.includes('tưới') || act.includes('nước')) return <WaterDrop sx={{ color: 'secondary.main' }} />;
    if (act.includes('bón') || act.includes('phân') || act.includes('dinh dưỡng')) return <Spa sx={{ color: '#ffb74d' }} />;
    if (act.includes('gặt') || act.includes('thu hoạch') || act.includes('hái')) return <Agriculture sx={{ color: '#81c784' }} />;
    if (act.includes('thuốc') || act.includes('phun') || act.includes('diệt')) return <Grass sx={{ color: '#e57373' }} />;
    return <CalendarToday sx={{ color: '#90caf9' }} />;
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

        {/* Dashboard Content */}
        <Container maxWidth="lg" sx={{ py: 6 }}>
          
          {/* Top Panel */}
          <Grid container spacing={3} sx={{ mb: 5 }}>
            <Grid item xs={12} md={5}>
              <Box>
                <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Agriculture color="primary" sx={{ fontSize: 35 }} /> Nhật ký canh tác & Lô hoa quả
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  Chào mừng nông dân <b>{user.fullName}</b>. Tại đây bạn có thể tạo lô hàng hoa quả khi trồng mới và liên tục cập nhật lịch trình chăm sóc.
                </Typography>
              </Box>
            </Grid>

            {/* Quick stats / Registration Actions */}
            <Grid item xs={12} md={7} sx={{ display: 'flex', justifyContent: { md: 'flex-end' }, alignItems: 'center' }}>
              <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap sx={{ justifyContent: { xs: 'flex-start', md: 'flex-end' } }}>
                <IconButton onClick={fetchBatches} disabled={loading} color="inherit" sx={{ border: '1px solid rgba(27, 94, 32, 0.08)' }}>
                  <Refresh />
                </IconButton>
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<Add />}
                  onClick={handleOpenRegisterDialog}
                  sx={{ fontWeight: 600, px: 2, borderRadius: 2, textTransform: 'none' }}
                >
                  Đăng ký lô quả mới
                </Button>
              </Stack>
            </Grid>
          </Grid>

          {/* Dashboard Stats */}
          <Grid container spacing={3} sx={{ mb: 5 }} className="fade-in-up-anim">
            {[
              { label: 'Tổng Lô Quả', value: batches.length, color: 'secondary.main', icon: <AccountTree /> },
              { label: 'Đang Canh Tác', value: batches.filter(b => b.status?.toLowerCase() === 'cultivating').length, color: '#81c784', icon: <Spa /> },
              { label: 'Đợi Duyệt', value: batches.filter(b => b.status?.toLowerCase() === 'pending').length, color: '#ffb74d', icon: <HourglassEmpty /> },
              { label: 'Đạt Chất Lượng', value: batches.filter(b => b.status?.toLowerCase() === 'approved').length, color: '#4caf50', icon: <Done /> }
            ].map((stat, idx) => (
              <Grid item xs={12} sm={6} md={3} key={idx}>
                <Card 
                  sx={{ 
                    border: '1px solid rgba(27, 94, 32, 0.08)', 
                    bgcolor: 'background.paper', 
                    borderRadius: 3, 
                    transition: 'all 0.3s ease', 
                    '&:hover': { transform: 'translateY(-3px)', borderColor: stat.color, boxShadow: `0 10px 20px -10px ${stat.color}33` } 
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

          {/* Batches Table Card */}
          <Card sx={{ border: '1px solid rgba(27, 94, 32, 0.08)', bgcolor: 'background.paper', borderRadius: 3 }}>
            <TableContainer component={Paper} elevation={0} sx={{ bgcolor: 'transparent' }}>
              <Table sx={{ minWidth: 650 }}>
                <TableHead sx={{ bgcolor: 'rgba(255, 255, 255, 0.01)' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Mã lô hàng</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Loại quả</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Trang trại</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Quy mô gieo trồng</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Ngày trồng</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Trạng thái</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)', pr: 4 }}>Thao tác</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {batches.length > 0 ? (
                    batches.map((batch) => (
                      <TableRow 
                        key={batch.batchId}
                        sx={{ 
                          '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.01)' },
                          '& td': { borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }
                        }}
                      >
                        <TableCell sx={{ color: 'secondary.light', fontWeight: 700 }}>
                          {batch.batchCode}
                        </TableCell>
                        <TableCell sx={{ color: 'text.primary', fontWeight: 600 }}>{batch.fruitName}</TableCell>
                        <TableCell sx={{ color: 'text.secondary' }}>{batch.farmName}</TableCell>
                        <TableCell sx={{ color: 'text.primary' }}>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>
                            {batch.quantity} cây
                          </Typography>
                          <Typography variant="caption" color="text.secondary" display="block">
                            Dự kiến: {batch.unit}
                          </Typography>
                          {batch.area && (
                            <Typography variant="caption" color="secondary.light" display="block" sx={{ fontWeight: 600 }}>
                              Diện tích: {batch.area} m²
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell sx={{ color: 'text.secondary' }}>
                          {formatDate(batch.plantDate)}
                        </TableCell>
                        <TableCell>
                          {getStatusChip(batch.status)}
                        </TableCell>
                        <TableCell align="right" sx={{ pr: 3 }}>
                          <Stack direction="row" spacing={1} justifyContent="flex-end" alignItems="center">
                            <Button
                              variant="outlined"
                              color="secondary"
                              size="small"
                              endIcon={<ChevronRight />}
                              onClick={() => handleOpenLogsDialog(batch)}
                              sx={{ borderRadius: 1.5, textTransform: 'none', fontWeight: 600 }}
                            >
                              {batch.status?.toLowerCase() === 'cultivating' ? 'Ghi nhật ký' : 'Xem nhật ký'}
                            </Button>
                            {batch.status?.toLowerCase() === 'cultivating' && (
                              <Button
                                variant="contained"
                                color="warning"
                                size="small"
                                onClick={() => handleSubmitInspection(batch)}
                                sx={{ borderRadius: 1.5, textTransform: 'none', fontWeight: 600, color: '#0f172a' }}
                              >
                                Gửi kiểm định
                              </Button>
                            )}
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                        {loading ? 'Đang tải dữ liệu...' : 'Bạn chưa đăng ký lô hàng nào.'}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Container>

        {/* Register Batch Modal */}
        <Dialog 
          open={openRegisterDialog} 
          onClose={() => setOpenRegisterDialog(false)}
          fullWidth
          maxWidth="xs"
          PaperProps={{
            sx: { bgcolor: 'background.paper', border: '1px solid rgba(0, 0, 0, 0.08)', borderRadius: 3 }
          }}
        >
          <DialogTitle sx={{ fontWeight: 800, borderBottom: '1px solid rgba(27, 94, 32, 0.08)', pb: 2 }}>
            Đăng ký lô quả mới
          </DialogTitle>
          <DialogContent sx={{ mt: 2 }}>
            <Stack spacing={3}>
              <FormControl fullWidth error={!!registerErrors.fruitId}>
                <InputLabel id="fruit-select-label">Loại hoa quả *</InputLabel>
                <Select
                  labelId="fruit-select-label"
                  name="fruitId"
                  value={newBatch.fruitId}
                  onChange={handleRegisterInputChange}
                  label="Loại hoa quả *"
                >
                  <MenuItem value="">
                    <em>Chọn loại trái cây</em>
                  </MenuItem>
                  {fruits.map((fr) => (
                    <MenuItem key={fr.fruitId} value={fr.fruitId}>
                      {fr.fruitName} {fr.scientificName ? `(${fr.scientificName})` : ''}
                    </MenuItem>
                  ))}
                </Select>
                {registerErrors.fruitId && (
                  <FormHelperText>{registerErrors.fruitId}</FormHelperText>
                )}
              </FormControl>

              <FormControl fullWidth error={!!registerErrors.farmId}>
                <InputLabel id="farm-select-label">Trang trại trồng *</InputLabel>
                <Select
                  labelId="farm-select-label"
                  name="farmId"
                  value={newBatch.farmId}
                  onChange={handleRegisterInputChange}
                  label="Trang trại trồng *"
                >
                  <MenuItem value="">
                    <em>Chọn trang trại của bạn</em>
                  </MenuItem>
                  {farms.map((fa) => (
                    <MenuItem key={fa.farmId} value={fa.farmId}>
                      {fa.farmName} ({fa.address})
                    </MenuItem>
                  ))}
                </Select>
                {registerErrors.farmId && (
                  <FormHelperText>{registerErrors.farmId}</FormHelperText>
                )}
              </FormControl>

              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <TextField
                    name="quantity"
                    label="Số lượng cây *"
                    value={newBatch.quantity}
                    onChange={handleRegisterInputChange}
                    error={!!registerErrors.quantity}
                    helperText={registerErrors.quantity}
                    fullWidth
                    variant="outlined"
                    placeholder="Ví dụ: 150"
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    name="area"
                    label="Diện tích canh tác (m²) *"
                    value={newBatch.area}
                    onChange={handleRegisterInputChange}
                    error={!!registerErrors.area}
                    helperText={registerErrors.area}
                    fullWidth
                    variant="outlined"
                    placeholder="Ví dụ: 200"
                  />
                </Grid>
              </Grid>

              <TextField
                name="unit"
                label="Sản lượng dự tính *"
                value={newBatch.unit}
                onChange={handleRegisterInputChange}
                error={!!registerErrors.unit}
                helperText={registerErrors.unit}
                fullWidth
                variant="outlined"
                placeholder="Ví dụ: 500 kg, 3 tấn..."
              />

              <FormControl fullWidth error={!!registerErrors.enterpriseId}>
                <InputLabel id="enterprise-select-label">Doanh nghiệp tiếp nhận *</InputLabel>
                <Select
                  labelId="enterprise-select-label"
                  name="enterpriseId"
                  value={newBatch.enterpriseId}
                  onChange={handleRegisterInputChange}
                  label="Doanh nghiệp tiếp nhận *"
                >
                  <MenuItem value="">
                    <em>Chọn doanh nghiệp đóng gói</em>
                  </MenuItem>
                  {enterprises.map((ent) => (
                    <MenuItem key={ent.userId} value={ent.userId}>
                      {ent.fullName}
                    </MenuItem>
                  ))}
                </Select>
                {registerErrors.enterpriseId && (
                  <FormHelperText>{registerErrors.enterpriseId}</FormHelperText>
                )}
              </FormControl>

              <TextField
                name="plantDate"
                label="Ngày bắt đầu gieo trồng *"
                type="date"
                value={newBatch.plantDate}
                onChange={handleRegisterInputChange}
                error={!!registerErrors.plantDate}
                helperText={registerErrors.plantDate}
                fullWidth
                variant="outlined"
                InputLabelProps={{ shrink: true }}
              />

              {/* Upload image container */}
              <Box sx={{ border: '1px dashed rgba(255,255,255,0.15)', borderRadius: 2, p: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5, bgcolor: 'rgba(255,255,255,0.01)' }}>
                {newBatch.image ? (
                  <Box sx={{ position: 'relative', width: '100%', height: 140, borderRadius: 1.5, overflow: 'hidden', border: '1px solid rgba(27, 94, 32, 0.08)' }}>
                    <img 
                      src={newBatch.image} 
                      alt="Preview" 
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <IconButton 
                      size="small" 
                      onClick={() => setNewBatch(prev => ({ ...prev, image: '' }))}
                      sx={{ position: 'absolute', top: 5, right: 5, bgcolor: 'rgba(0,0,0,0.6)', color: '#fff', '&:hover': { bgcolor: 'rgba(0,0,0,0.8)' } }}
                    >
                      <Clear fontSize="small" />
                    </IconButton>
                  </Box>
                ) : (
                  <Box sx={{ textAlign: 'center', py: 1.5 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>Ảnh thực tế của lô quả *</Typography>
                    <Button variant="outlined" component="label" size="small" sx={{ textTransform: 'none' }}>
                      Tải ảnh lên
                      <input 
                        type="file" 
                        hidden 
                        accept="image/*" 
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              setNewBatch(prev => ({ ...prev, image: reader.result }));
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </Button>
                  </Box>
                )}
              </Box>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 3, borderTop: '1px solid rgba(27, 94, 32, 0.08)' }}>
            <Button onClick={() => setOpenRegisterDialog(false)} color="inherit" sx={{ color: 'text.secondary' }}>
              Hủy
            </Button>
            <Button onClick={handleRegisterBatch} variant="contained" color="primary" sx={{ fontWeight: 600 }}>
              Đăng ký lô hàng
            </Button>
          </DialogActions>
        </Dialog>

        {/* Timeline & Logs Dialog */}
        <Dialog
          open={openLogsDialog}
          onClose={() => setOpenLogsDialog(false)}
          fullWidth
          maxWidth="md"
          PaperProps={{
            sx: { bgcolor: 'background.paper', border: '1px solid rgba(0, 0, 0, 0.08)', borderRadius: 3 }
          }}
        >
          <DialogTitle sx={{ borderBottom: '1px solid rgba(27, 94, 32, 0.08)', pb: 2 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                Nhật ký canh tác: <span style={{ color: 'secondary.main' }}>{selectedBatch?.batchCode}</span>
              </Typography>
              <Chip label={selectedBatch?.fruitName} size="small" color="primary" />
            </Stack>
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={4} sx={{ mt: 1 }}>
              
              {/* Timeline Display (Left Side) */}
              <Grid item xs={12} md={7} sx={{ borderRight: { md: '1px solid rgba(255,255,255,0.05)' }, pr: { md: 2 } }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 3, color: 'text.primary', display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Timeline color="secondary" /> Lịch sử hoạt động chăm sóc
                </Typography>

                {logsLoading ? (
                  <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 6 }}>
                    Đang tải nhật ký...
                  </Typography>
                ) : logs.length === 0 ? (
                  <Box sx={{ py: 6, textAlign: 'center', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: 2 }}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Chưa có nhật ký canh tác cho lô quả này.
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Hãy sử dụng form bên phải để thêm hoạt động bón phân, tưới nước... đầu tiên.
                    </Typography>
                  </Box>
                ) : (
                  <Box sx={{ pl: 1, maxHeight: '400px', overflowY: 'auto' }}>
                    {logs.map((log, index) => (
                      <Box key={log.logId} sx={{ display: 'flex', position: 'relative', pb: index === logs.length - 1 ? 0 : 3 }}>
                        {/* Connecting Line */}
                        {index !== logs.length - 1 && (
                          <Box sx={{
                            position: 'absolute',
                            left: 17,
                            top: 36,
                            bottom: 0,
                            width: 2,
                            bgcolor: 'rgba(255, 255, 255, 0.03)',
                            zIndex: 1
                          }} />
                        )}

                        {/* Icon Node */}
                        <Box sx={{
                          width: 36, height: 36, borderRadius: '50%',
                          bgcolor: 'rgba(27, 94, 32, 0.03)',
                          border: '1px solid rgba(27, 94, 32, 0.08)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          zIndex: 2, mr: 2, flexShrink: 0
                        }}>
                          {getLogIcon(log.activity)}
                        </Box>

                        {/* Details content */}
                        <Box sx={{ bgcolor: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.03)', p: 2, borderRadius: 2, flexGrow: 1 }}>
                          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
                            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                              {log.activity}
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'secondary.light', fontWeight: 600 }}>
                              {formatDate(log.activityDate)}
                            </Typography>
                          </Stack>
                          <Typography variant="body2" color="text.secondary" sx={{ mb: log.image ? 1.5 : 0 }}>
                            {log.description || 'Không có mô tả chi tiết'}
                          </Typography>
                          {log.image && (
                            <Box sx={{ mt: 1.5, position: 'relative', width: '100%', maxHeight: 200, borderRadius: 1, overflow: 'hidden', border: '1px solid rgba(27, 94, 32, 0.08)' }}>
                              <img 
                                src={log.image} 
                                alt={log.activity} 
                                style={{ width: '100%', maxHeight: 200, objectFit: 'cover' }}
                              />
                            </Box>
                          )}
                        </Box>
                      </Box>
                    ))}
                  </Box>
                )}
              </Grid>

              {/* Add Log Form (Right Side) */}
              <Grid item xs={12} md={5}>
                {selectedBatch?.status?.toLowerCase() === 'cultivating' ? (
                  <>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 3, color: 'text.primary' }}>
                      📝 Thêm nhật ký mới
                    </Typography>

                    <Stack spacing={3}>
                      <FormControl fullWidth>
                        <InputLabel id="activity-select-label">Hoạt động chăm sóc *</InputLabel>
                        <Select
                          labelId="activity-select-label"
                          name="activity"
                          value={newLog.activity}
                          onChange={handleLogInputChange}
                          label="Hoạt động chăm sóc *"
                        >
                          <MenuItem value="Tưới nước">Tưới nước</MenuItem>
                          <MenuItem value="Bón phân">Bón phân</MenuItem>
                          <MenuItem value="Làm cỏ">Làm cỏ</MenuItem>
                          <MenuItem value="Phun thuốc bảo vệ">Phun thuốc bảo vệ thực vật</MenuItem>
                          <MenuItem value="Cắt tỉa cành">Cắt tỉa cành</MenuItem>
                          <MenuItem value="Thu hoạch">Thu hoạch lô quả</MenuItem>
                          <MenuItem value="Khác">Khác (tự nhập)</MenuItem>
                        </Select>
                      </FormControl>

                      {newLog.activity === 'Khác' && (
                        <TextField
                          name="customActivity"
                          label="Nhập tên hoạt động *"
                          value={newLog.customActivity}
                          onChange={handleLogInputChange}
                          error={!!logErrors.customActivity}
                          helperText={logErrors.customActivity}
                          fullWidth
                          variant="outlined"
                          placeholder="Ví dụ: Cải tạo đất gieo trồng"
                        />
                      )}

                      <TextField
                        name="activityDate"
                        label="Ngày thực hiện *"
                        type="date"
                        value={newLog.activityDate}
                        onChange={handleLogInputChange}
                        error={!!logErrors.activityDate}
                        helperText={logErrors.activityDate}
                        fullWidth
                        variant="outlined"
                        InputLabelProps={{ shrink: true }}
                      />

                      <TextField
                        name="description"
                        label="Mô tả chi tiết / Ghi chú"
                        value={newLog.description}
                        onChange={handleLogInputChange}
                        multiline
                        rows={3}
                        placeholder="Ví dụ: Bón 5kg phân hữu cơ vi sinh Đầu Trâu trên mỗi luống..."
                        fullWidth
                        variant="outlined"
                      />

                      {/* Image Upload for Cultivation Log */}
                      <Box sx={{ border: '1px dashed rgba(255,255,255,0.15)', borderRadius: 2, p: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5, bgcolor: 'rgba(255,255,255,0.01)' }}>
                        {newLog.image ? (
                          <Box sx={{ position: 'relative', width: '100%', height: 120, borderRadius: 1.5, overflow: 'hidden', border: '1px solid rgba(27, 94, 32, 0.08)' }}>
                            <img 
                              src={newLog.image} 
                              alt="Preview" 
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                            <IconButton 
                              size="small" 
                              onClick={() => setNewLog(prev => ({ ...prev, image: '' }))}
                              sx={{ position: 'absolute', top: 5, right: 5, bgcolor: 'rgba(0,0,0,0.6)', color: '#fff', '&:hover': { bgcolor: 'rgba(0,0,0,0.8)' } }}
                            >
                              <Clear fontSize="small" />
                            </IconButton>
                          </Box>
                        ) : (
                          <Box sx={{ textAlign: 'center', py: 1.5 }}>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>Ảnh chụp thực tế hoạt động *</Typography>
                            {logErrors.image && (
                              <Typography variant="caption" color="error" display="block" sx={{ mb: 1, fontWeight: 600 }}>
                                {logErrors.image}
                              </Typography>
                            )}
                            <Button variant="outlined" component="label" size="small" sx={{ textTransform: 'none' }}>
                              Tải ảnh lên
                              <input 
                                type="file" 
                                hidden 
                                accept="image/*" 
                                onChange={(e) => {
                                  const file = e.target.files[0];
                                  if (file) {
                                    const reader = new FileReader();
                                    reader.onloadend = () => {
                                      setNewLog(prev => ({ ...prev, image: reader.result }));
                                      if (logErrors.image) setLogErrors(prev => ({ ...prev, image: '' }));
                                    };
                                    reader.readAsDataURL(file);
                                  }
                                }}
                              />
                            </Button>
                          </Box>
                        )}
                      </Box>

                      <Button
                        variant="contained"
                        color="primary"
                        onClick={handleAddLog}
                        fullWidth
                        sx={{ fontWeight: 600, py: 1.2, borderRadius: 2 }}
                      >
                        Ghi vào nhật ký
                      </Button>
                    </Stack>
                  </>
                ) : (
                  <Box sx={{ p: 3, border: '1px solid rgba(27, 94, 32, 0.08)', borderRadius: 3, bgcolor: 'rgba(255,255,255,0.01)', textAlign: 'center', mt: 2 }}>
                    <Info color="warning" sx={{ fontSize: 40, mb: 1.5 }} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1, color: 'text.primary' }}>
                      Nhật ký đã bị đóng băng
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Lô quả này đang ở trạng thái <b>{selectedBatch?.status === 'Approved' ? 'Đã duyệt chất lượng' : 'Đợi duyệt'}</b>. Bạn chỉ có thể ghi nhật ký khi lô hàng đang ở trạng thái <b>Đang canh tác</b>.
                    </Typography>
                  </Box>
                )}
              </Grid>

            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 2.5, borderTop: '1px solid rgba(27, 94, 32, 0.08)' }}>
            <Button onClick={() => setOpenLogsDialog(false)} variant="contained" color="secondary" sx={{ fontWeight: 600 }}>
              Đóng lại
            </Button>
          </DialogActions>
        </Dialog>



        {/* Confirm Submit Inspection Dialog */}
        <Dialog
          open={openConfirmDialog}
          onClose={() => {
            setOpenConfirmDialog(false);
            setSelectedBatchForInspection(null);
          }}
          fullWidth
          maxWidth="xs"
          PaperProps={{
            sx: { 
              bgcolor: 'background.paper', 
              border: '1px solid rgba(27, 94, 32, 0.08)', 
              borderRadius: 3,
              boxShadow: '0 10px 30px -5px rgba(0,0,0,0.1)'
            }
          }}
        >
          <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.5, pt: 3, pb: 1, fontWeight: 800 }}>
            <Info color="warning" sx={{ fontSize: 28 }} />
            Xác nhận gửi kiểm định
          </DialogTitle>
          <DialogContent sx={{ pb: 2 }}>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <Typography variant="body1">
                Bạn có chắc chắn muốn gửi kiểm định lô quả <strong>{selectedBatchForInspection?.batchCode}</strong>?
              </Typography>
              <Box sx={{ bgcolor: 'rgba(237, 108, 2, 0.05)', border: '1px dashed rgba(237, 108, 2, 0.2)', p: 2, borderRadius: 2 }}>
                <Typography variant="body2" color="warning.dark" sx={{ fontWeight: 500 }}>
                  Sau khi gửi, bạn sẽ không thể ghi thêm nhật ký cho đến khi Hợp tác xã phê duyệt hoặc từ chối.
                </Typography>
              </Box>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 2.5, pt: 1.5, borderTop: '1px solid rgba(27, 94, 32, 0.05)' }}>
            <Button 
              onClick={() => {
                setOpenConfirmDialog(false);
                setSelectedBatchForInspection(null);
              }} 
              color="inherit" 
              sx={{ color: 'text.secondary', fontWeight: 600 }}
            >
              Hủy
            </Button>
            <Button 
              onClick={confirmSubmitInspection} 
              variant="contained" 
              color="warning" 
              sx={{ fontWeight: 700, color: '#0f172a' }}
            >
              Xác nhận gửi
            </Button>
          </DialogActions>
        </Dialog>

        {/* Toast Notification */}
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

export default FarmerDashboard;
