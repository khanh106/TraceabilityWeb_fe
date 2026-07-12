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
  HourglassEmpty
} from '@mui/icons-material';
import API from '../services/api';

// Theme configuration matching the main theme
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

function FarmerDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  
  // Data lists
  const [batches, setBatches] = useState([]);
  const [fruits, setFruits] = useState([]);
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(false);

  // Registration Dialog State
  const [openRegisterDialog, setOpenRegisterDialog] = useState(false);
  const [newBatch, setNewBatch] = useState({
    fruitId: '',
    farmId: '',
    quantity: '',
    unit: 'kg',
    plantDate: new Date().toISOString().split('T')[0]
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
    activityDate: new Date().toISOString().split('T')[0]
  });
  const [logErrors, setLogErrors] = useState({});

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
      
      // Load initial data
      fetchBatches();
      fetchFruits();
      fetchFarms(u.id);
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
      showSnackbar('Bạn cần có ít nhất một trang trại được đăng ký trước khi tạo lô quả. Vui lòng liên hệ Admin.', 'warning');
      return;
    }
    setNewBatch({
      fruitId: '',
      farmId: farms.length === 1 ? farms[0].farmId : '',
      quantity: '',
      unit: 'kg',
      plantDate: new Date().toISOString().split('T')[0]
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
      errors.quantity = 'Số lượng không được để trống';
    } else if (isNaN(Number(newBatch.quantity)) || Number(newBatch.quantity) <= 0) {
      errors.quantity = 'Số lượng phải lớn hơn 0';
    }
    if (!newBatch.unit.trim()) errors.unit = 'Đơn vị không được để trống';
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
      plantDate: newBatch.plantDate
    };

    try {
      const response = await API.post('/api/batches', payload);
      showSnackbar('Đăng ký lô hàng mới thành công!');
      setBatches(prev => [response.data, ...prev]);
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
      activityDate: new Date().toISOString().split('T')[0]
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
    setLogErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAddLog = async () => {
    if (!validateLogForm()) return;

    const finalActivity = newLog.activity === 'Khác' ? newLog.customActivity : newLog.activity;
    const payload = {
      activity: finalActivity,
      description: newLog.description,
      activityDate: newLog.activityDate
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
        activityDate: new Date().toISOString().split('T')[0]
      }));
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.message || 'Lỗi khi ghi nhật ký.';
      showSnackbar(errMsg, 'error');
    }
  };

  const getStatusChip = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved':
        return <Chip icon={<Done />} label="Đã duyệt chất lượng" color="success" size="small" sx={{ fontWeight: 600 }} />;
      case 'rejected':
        return <Chip icon={<Clear />} label="Bị từ chối" color="error" size="small" sx={{ fontWeight: 600 }} />;
      default:
        return <Chip icon={<HourglassEmpty />} label="Chờ kiểm định" color="warning" size="small" sx={{ fontWeight: 600 }} />;
    }
  };

  const getLogIcon = (activity) => {
    const act = activity?.toLowerCase() || '';
    if (act.includes('tưới') || act.includes('nước')) return <WaterDrop sx={{ color: '#00b0ff' }} />;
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
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
        
        {/* Navigation Header */}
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
                  Khu vực Nông dân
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

        {/* Dashboard Content */}
        <Container maxWidth="lg" sx={{ py: 6 }}>
          
          {/* Top Panel */}
          <Grid container spacing={3} sx={{ mb: 5 }}>
            <Grid item xs={12} md={8}>
              <Box>
                <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Agriculture color="primary" sx={{ fontSize: 35 }} /> Nhật ký canh tác & Lô hoa quả
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  Chào mừng nông dân <b>{user.fullName}</b>. Tại đây bạn có thể tạo lô hàng hoa quả khi trồng mới và liên tục cập nhật lịch trình chăm sóc.
                </Typography>
              </Box>
            </Grid>

            {/* Quick stats */}
            <Grid item xs={12} md={4} sx={{ display: 'flex', justifyContent: { md: 'flex-end' }, alignItems: 'center' }}>
              <Stack direction="row" spacing={2}>
                <IconButton onClick={fetchBatches} disabled={loading} color="inherit" sx={{ border: '1px solid rgba(255,255,255,0.1)' }}>
                  <Refresh />
                </IconButton>
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<Add />}
                  onClick={handleOpenRegisterDialog}
                  sx={{ fontWeight: 600, px: 3, borderRadius: 2 }}
                >
                  Đăng ký lô quả mới
                </Button>
              </Stack>
            </Grid>
          </Grid>

          {/* Batches Table Card */}
          <Card sx={{ border: '1px solid rgba(255, 255, 255, 0.08)', bgcolor: '#112240', borderRadius: 3 }}>
            <TableContainer component={Paper} elevation={0} sx={{ bgcolor: 'transparent' }}>
              <Table sx={{ minWidth: 650 }}>
                <TableHead sx={{ bgcolor: 'rgba(255,255,255,0.02)' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Mã lô hàng</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Loại quả</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Trang trại</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Số lượng</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Ngày trồng</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Trạng thái</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)', pr: 4 }}>Nhật ký</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {batches.length > 0 ? (
                    batches.map((batch) => (
                      <TableRow 
                        key={batch.batchId}
                        sx={{ 
                          '&:hover': { bgcolor: 'rgba(255,255,255,0.02)' },
                          '& td': { borderBottom: '1px solid rgba(255,255,255,0.05)' }
                        }}
                      >
                        <TableCell sx={{ color: 'secondary.light', fontWeight: 700 }}>
                          {batch.batchCode}
                        </TableCell>
                        <TableCell sx={{ color: '#f8fafc', fontWeight: 600 }}>{batch.fruitName}</TableCell>
                        <TableCell sx={{ color: 'text.secondary' }}>{batch.farmName}</TableCell>
                        <TableCell sx={{ color: '#f8fafc', fontWeight: 600 }}>
                          {batch.quantity} {batch.unit}
                        </TableCell>
                        <TableCell sx={{ color: 'text.secondary' }}>
                          {formatDate(batch.plantDate)}
                        </TableCell>
                        <TableCell>
                          {getStatusChip(batch.status)}
                        </TableCell>
                        <TableCell align="right" sx={{ pr: 3 }}>
                          <Button
                            variant="outlined"
                            color="secondary"
                            size="small"
                            endIcon={<ChevronRight />}
                            onClick={() => handleOpenLogsDialog(batch)}
                            sx={{ borderRadius: 1.5, textTransform: 'none', fontWeight: 600 }}
                          >
                            Xem & Ghi nhật ký
                          </Button>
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
            sx: { bgcolor: '#112240', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 3 }
          }}
        >
          <DialogTitle sx={{ fontWeight: 800, borderBottom: '1px solid rgba(255,255,255,0.05)', pb: 2 }}>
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
                <Grid item xs={8}>
                  <TextField
                    name="quantity"
                    label="Số lượng gieo trồng *"
                    value={newBatch.quantity}
                    onChange={handleRegisterInputChange}
                    error={!!registerErrors.quantity}
                    helperText={registerErrors.quantity}
                    fullWidth
                    variant="outlined"
                    placeholder="Ví dụ: 500"
                  />
                </Grid>
                <Grid item xs={4}>
                  <TextField
                    name="unit"
                    label="Đơn vị tính *"
                    value={newBatch.unit}
                    onChange={handleRegisterInputChange}
                    error={!!registerErrors.unit}
                    helperText={registerErrors.unit}
                    fullWidth
                    variant="outlined"
                    placeholder="kg, tấn..."
                  />
                </Grid>
              </Grid>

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
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 3, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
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
            sx: { bgcolor: '#112240', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 3 }
          }}
        >
          <DialogTitle sx={{ borderBottom: '1px solid rgba(255,255,255,0.05)', pb: 2 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                Nhật ký canh tác: <span style={{ color: '#00b0ff' }}>{selectedBatch?.batchCode}</span>
              </Typography>
              <Chip label={selectedBatch?.fruitName} size="small" color="primary" />
            </Stack>
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={4} sx={{ mt: 1 }}>
              
              {/* Timeline Display (Left Side) */}
              <Grid item xs={12} md={7} sx={{ borderRight: { md: '1px solid rgba(255,255,255,0.05)' }, pr: { md: 2 } }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 3, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: 1 }}>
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
                            bgcolor: 'rgba(255,255,255,0.05)',
                            zIndex: 1
                          }} />
                        )}

                        {/* Icon Node */}
                        <Box sx={{
                          width: 36, height: 36, borderRadius: '50%',
                          bgcolor: 'rgba(255,255,255,0.03)',
                          border: '1px solid rgba(255,255,255,0.08)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          zIndex: 2, mr: 2, flexShrink: 0
                        }}>
                          {getLogIcon(log.activity)}
                        </Box>

                        {/* Details content */}
                        <Box sx={{ bgcolor: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.03)', p: 2, borderRadius: 2, flexGrow: 1 }}>
                          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
                            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#f8fafc' }}>
                              {log.activity}
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'secondary.light', fontWeight: 600 }}>
                              {formatDate(log.activityDate)}
                            </Typography>
                          </Stack>
                          <Typography variant="body2" color="text.secondary">
                            {log.description || 'Không có mô tả chi tiết'}
                          </Typography>
                        </Box>
                      </Box>
                    ))}
                  </Box>
                )}
              </Grid>

              {/* Add Log Form (Right Side) */}
              <Grid item xs={12} md={5}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 3, color: '#f8fafc' }}>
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
              </Grid>

            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 2.5, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
            <Button onClick={() => setOpenLogsDialog(false)} variant="contained" color="secondary" sx={{ fontWeight: 600 }}>
              Đóng lại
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
        <Box sx={{ mt: 'auto', py: 3, borderTop: '1px solid rgba(255,255,255,0.05)', bgcolor: '#0b172a', textAlign: 'center' }}>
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
