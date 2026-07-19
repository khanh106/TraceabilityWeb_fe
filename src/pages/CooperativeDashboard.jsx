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
  Grid,
  Chip,
  Tabs,
  Tab,
  Avatar,
  CircularProgress
} from '@mui/material';
import {
  AccountTree,
  ArrowBack,
  Refresh,
  VerifiedUser,
  History,
  Timeline,
  HourglassEmpty,
  Done,
  Clear,
  RateReview,
  WaterDrop,
  Spa,
  Grass,
  Agriculture,
  CalendarToday,
  ChevronRight,
  Info,
  Close
} from '@mui/icons-material';
import API from '../services/api';

// Theme configuration matching other pages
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

function CooperativeDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  
  // Data State
  const [batches, setBatches] = useState([]);
  const [inspections, setInspections] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState(0);

  // Farmer detail states
  const [openFarmerDetail, setOpenFarmerDetail] = useState(false);
  const [farmerDetailData, setFarmerDetailData] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Audit Dialog State
  const [openAuditDialog, setOpenAuditDialog] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [batchLogs, setBatchLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);
  
  // Inspection Form State
  const [notes, setNotes] = useState('');
  const [notesError, setNotesError] = useState('');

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
      if (u.role?.toLowerCase() !== 'cooperative' && u.role?.toLowerCase() !== 'admin') {
        navigate('/dashboard');
        return;
      }
      setUser(u);

      // Load initial data
      loadDashboardData();
    } catch (e) {
      console.error(e);
      navigate('/login');
    }
  }, [navigate]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // Fetch both lists in parallel
      const [batchesRes, inspectionsRes] = await Promise.all([
        API.get('/api/batches'),
        API.get('/api/inspections')
      ]);
      setBatches(batchesRes.data);
      setInspections(inspectionsRes.data);
    } catch (err) {
      console.error(err);
      showSnackbar('Không thể tải dữ liệu kiểm định.', 'error');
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

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  // Audit Action Handler
  const handleOpenAuditDialog = async (batch) => {
    setSelectedBatch(batch);
    setNotes('');
    setNotesError('');
    setOpenAuditDialog(true);
    
    // Fetch cultivation logs for this batch
    setLogsLoading(true);
    try {
      const logsRes = await API.get(`/api/batches/${batch.batchId}/logs`);
      setBatchLogs(logsRes.data);
    } catch (err) {
      console.error(err);
      showSnackbar('Không thể tải nhật ký canh tác của lô hàng này.', 'error');
    } finally {
      setLogsLoading(false);
    }
  };

  const handleCloseAuditDialog = () => {
    setOpenAuditDialog(false);
    setSelectedBatch(null);
    setBatchLogs([]);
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

  const handleInspectBatch = async (resultType) => {
    if (!selectedBatch) return;
    
    // Simple validation
    if (resultType === 'Rejected' && !notes.trim()) {
      setNotesError('Vui lòng ghi rõ lý do từ chối kiểm định lô hàng.');
      return;
    }

    const payload = {
      batchId: selectedBatch.batchId,
      inspectorName: user.fullName || 'Kiểm định viên HTX',
      result: resultType,
      notes: notes.trim(),
      inspectionDate: new Date().toISOString().split('T')[0]
    };

    try {
      await API.post('/api/inspections', payload);
      showSnackbar(resultType === 'Approved' ? 'Phê duyệt chất lượng lô quả thành công!' : 'Đã từ chối phê duyệt lô quả.');
      handleCloseAuditDialog();
      // Reload dashboard data
      loadDashboardData();
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.message || 'Có lỗi xảy ra trong quá trình kiểm định.';
      showSnackbar(errMsg, 'error');
    }
  };

  const getStatusChip = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved':
        return <Chip icon={<Done />} label="Đã duyệt" color="success" size="small" sx={{ fontWeight: 600 }} />;
      case 'pending':
        return <Chip icon={<HourglassEmpty />} label="Chờ kiểm định" color="warning" size="small" sx={{ fontWeight: 600 }} />;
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

  // Filter batches to only show pending ones for the pending list
  const pendingBatches = batches.filter(b => b.status?.toLowerCase() === 'pending');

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
          
          {/* Header Panel */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <VerifiedUser color="primary" sx={{ fontSize: 35 }} /> Phê duyệt chất lượng nông sản
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Rà soát quy trình canh tác, nhật ký chăm sóc của nông dân và ra quyết định chứng nhận chất lượng cho lô quả sạch.
              </Typography>
            </Box>
            <IconButton onClick={loadDashboardData} disabled={loading} color="inherit" sx={{ border: '1px solid rgba(27, 94, 32, 0.08)' }}>
              <Refresh />
            </IconButton>
          </Box>

          {/* Dashboard Stats */}
          <Grid container spacing={3} sx={{ mb: 5 }} className="fade-in-up-anim">
            {[
              { label: 'Lô Quả Quản Lý', value: batches.length, color: 'secondary.main', icon: <AccountTree /> },
              { label: 'Chờ Kiểm Định', value: pendingBatches.length, color: '#ffb74d', icon: <HourglassEmpty /> },
              { label: 'Đã Kiểm Duyệt', value: inspections.length, color: '#4caf50', icon: <Done /> },
              { 
                label: 'Tỷ Lệ Đạt Chuẩn', 
                value: inspections.length > 0 
                  ? Math.round((inspections.filter(i => i.result === 'Approved').length / inspections.length) * 100) + '%' 
                  : '100%', 
                color: '#81c784', 
                icon: <VerifiedUser /> 
              }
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

          {/* Navigation Tabs */}
          <Box sx={{ borderBottom: 1, borderColor: 'rgba(27, 94, 32, 0.08)', mb: 3 }}>
            <Tabs 
              value={activeTab} 
              onChange={handleCloseSnackbar && handleTabChange} 
              textColor="secondary"
              indicatorColor="secondary"
            >
              <Tab 
                label={
                  <Stack direction="row" spacing={1} alignItems="center">
                    <HourglassEmpty fontSize="small" />
                    <span>Lô hàng chờ duyệt ({pendingBatches.length})</span>
                  </Stack>
                } 
                sx={{ fontWeight: 600, textTransform: 'none' }}
              />
              <Tab 
                label={
                  <Stack direction="row" spacing={1} alignItems="center">
                    <History fontSize="small" />
                    <span>Lịch sử kiểm định ({inspections.length})</span>
                  </Stack>
                } 
                sx={{ fontWeight: 600, textTransform: 'none' }}
              />
            </Tabs>
          </Box>

          {/* Tab Panels */}
          {activeTab === 0 && (
            /* Pending Batches Table */
            <Card sx={{ border: '1px solid rgba(27, 94, 32, 0.08)', bgcolor: 'background.paper', borderRadius: 3 }}>
              <TableContainer component={Paper} elevation={0} sx={{ bgcolor: 'transparent' }}>
                <Table sx={{ minWidth: 650 }}>
                  <TableHead sx={{ bgcolor: 'rgba(255, 255, 255, 0.01)' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Mã lô hàng</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Loại hoa quả</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Trang trại gieo trồng</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Nông dân</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Sản lượng</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Ngày trồng</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)', pr: 4 }}>Kiểm tra</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {pendingBatches.length > 0 ? (
                      pendingBatches.map((batch) => (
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
                          <TableCell sx={{ color: 'secondary.main', fontWeight: 600 }}>
                            <Button
                              variant="text"
                              color="primary"
                              size="small"
                              onClick={() => handleOpenFarmerDetail(batch.farmerId)}
                              sx={{ textTransform: 'none', fontWeight: 600, p: 0 }}
                            >
                              {batch.farmerName}
                            </Button>
                          </TableCell>
                          <TableCell sx={{ color: 'text.primary' }}>
                            {batch.quantity} {batch.unit}
                          </TableCell>
                          <TableCell sx={{ color: 'text.secondary' }}>
                            {formatDate(batch.plantDate)}
                          </TableCell>
                          <TableCell align="right" sx={{ pr: 3 }}>
                            <Button
                              variant="contained"
                              color="secondary"
                              size="small"
                              startIcon={<RateReview />}
                              onClick={() => handleOpenAuditDialog(batch)}
                              sx={{ borderRadius: 1.5, textTransform: 'none', fontWeight: 600 }}
                            >
                              Thẩm định hồ sơ
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                          {loading ? 'Đang tải danh sách...' : 'Không có lô hàng nào đang chờ kiểm định.'}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Card>
          )}

          {activeTab === 1 && (
            /* Inspection History Table */
            <Card sx={{ border: '1px solid rgba(27, 94, 32, 0.08)', bgcolor: 'background.paper', borderRadius: 3 }}>
              <TableContainer component={Paper} elevation={0} sx={{ bgcolor: 'transparent' }}>
                <Table sx={{ minWidth: 650 }}>
                  <TableHead sx={{ bgcolor: 'rgba(255, 255, 255, 0.01)' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Mã lô hàng</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Kiểm định viên</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Ngày đánh giá</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Kết quả đánh giá</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>Ghi chú / Đánh giá chi tiết</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {inspections.length > 0 ? (
                      inspections.map((ins) => (
                        <TableRow 
                          key={ins.inspectionId}
                          sx={{ 
                            '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.01)' },
                            '& td': { borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }
                          }}
                        >
                          <TableCell sx={{ color: 'secondary.light', fontWeight: 700 }}>
                            {ins.batchCode}
                          </TableCell>
                          <TableCell sx={{ color: 'text.primary', fontWeight: 600 }}>{ins.inspectorName}</TableCell>
                          <TableCell sx={{ color: 'text.secondary' }}>
                            {formatDate(ins.inspectionDate)}
                          </TableCell>
                          <TableCell>
                            <Chip 
                              icon={ins.result === 'Approved' ? <Done /> : <Clear />}
                              label={ins.result === 'Approved' ? 'Đạt chuẩn' : 'Không đạt'} 
                              color={ins.result === 'Approved' ? 'success' : 'error'}
                              size="small"
                              sx={{ fontWeight: 600 }}
                            />
                          </TableCell>
                          <TableCell sx={{ color: 'text.secondary', maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {ins.notes || 'Không có ghi chú'}
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                          {loading ? 'Đang tải danh sách...' : 'Hợp tác xã chưa thực hiện đợt đánh giá nào.'}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Card>
          )}

        </Container>

        {/* Audit Details & Approval Dialog */}
        <Dialog
          open={openAuditDialog}
          onClose={handleCloseAuditDialog}
          fullWidth
          maxWidth="md"
          PaperProps={{
            sx: { bgcolor: 'background.paper', border: '1px solid rgba(0, 0, 0, 0.08)', borderRadius: 3 }
          }}
        >
          <DialogTitle sx={{ borderBottom: '1px solid rgba(27, 94, 32, 0.08)', pb: 2 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                Thẩm định hồ sơ nông sản: <span style={{ color: 'secondary.main' }}>{selectedBatch?.batchCode}</span>
              </Typography>
              <Chip label={selectedBatch?.fruitName} size="small" color="primary" />
            </Stack>
          </DialogTitle>
          
          <DialogContent>
            <Grid container spacing={4} sx={{ mt: 1 }}>
              
              {/* Left Side: Batch Details & Cultivation Logs Timeline */}
              <Grid item xs={12} md={7} sx={{ borderRight: { md: '1px solid rgba(255,255,255,0.05)' }, pr: { md: 2 } }}>
                
                {/* Info summary */}
                <Card sx={{ bgcolor: 'rgba(255, 255, 255, 0.01)', mb: 3, border: '1px solid rgba(27, 94, 32, 0.08)' }}>
                  <CardContent sx={{ p: 2 }}>
                    <Typography variant="subtitle2" color="secondary" sx={{ fontWeight: 700, mb: 1, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      Tóm tắt thông tin lô hàng
                    </Typography>
                    <Grid container spacing={1}>
                      <Grid item xs={6}>
                        <Typography variant="caption" display="block" color="text.secondary">Trang trại gieo trồng</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{selectedBatch?.farmName}</Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="caption" display="block" color="text.secondary">Nông dân sản xuất</Typography>
                        <Button
                          variant="text"
                          color="primary"
                          size="small"
                          onClick={() => handleOpenFarmerDetail(selectedBatch?.farmerId)}
                          sx={{ textTransform: 'none', fontWeight: 600, p: 0, minWidth: 0, textAlign: 'left', display: 'block', mt: -0.25 }}
                        >
                          {selectedBatch?.farmerName}
                        </Button>
                      </Grid>
                      <Grid item xs={6} sx={{ mt: 1 }}>
                        <Typography variant="caption" display="block" color="text.secondary">Sản lượng gieo trồng</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{selectedBatch?.quantity} {selectedBatch?.unit}</Typography>
                      </Grid>
                      <Grid item xs={6} sx={{ mt: 1 }}>
                        <Typography variant="caption" display="block" color="text.secondary">Ngày gieo giống</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{formatDate(selectedBatch?.plantDate)}</Typography>
                      </Grid>
                      <Grid item xs={6} sx={{ mt: 1 }}>
                        <Typography variant="caption" display="block" color="text.secondary">Ngày đăng ký</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{formatDate(selectedBatch?.createdAt)}</Typography>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>

                {/* Cultivation Logs timeline */}
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2, color: 'text.primary', display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Timeline color="secondary" /> Nhật ký gieo trồng & chăm sóc
                </Typography>

                {logsLoading ? (
                  <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 4 }}>
                    Đang tải nhật ký...
                  </Typography>
                ) : batchLogs.length === 0 ? (
                  <Alert severity="warning" variant="outlined" sx={{ borderRadius: 2 }}>
                    Không tìm thấy dữ liệu nhật ký canh tác cho lô quả này! Vui lòng kiểm tra lại với chủ trang trại.
                  </Alert>
                ) : (
                  <Box sx={{ pl: 1, maxHeight: '280px', overflowY: 'auto' }}>
                    {batchLogs.map((log, index) => (
                      <Box key={log.logId} sx={{ display: 'flex', position: 'relative', pb: index === batchLogs.length - 1 ? 0 : 2.5 }}>
                        {/* Connecting Line */}
                        {index !== batchLogs.length - 1 && (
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
                          width: 34, height: 34, borderRadius: '50%',
                          bgcolor: 'rgba(27, 94, 32, 0.03)',
                          border: '1px solid rgba(27, 94, 32, 0.08)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          zIndex: 2, mr: 2, flexShrink: 0
                        }}>
                          {getLogIcon(log.activity)}
                        </Box>

                        {/* Details content */}
                        <Box sx={{ bgcolor: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.03)', p: 1.5, borderRadius: 2, flexGrow: 1 }}>
                          <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                              {log.activity}
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'secondary.light', fontWeight: 600 }}>
                              {formatDate(log.activityDate)}
                            </Typography>
                          </Stack>
                          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.85rem', mb: log.image ? 1 : 0 }}>
                            {log.description || 'Không có ghi chú thêm'}
                          </Typography>
                          {log.image && (
                            <Box sx={{ mt: 1, position: 'relative', width: '100%', maxHeight: 160, borderRadius: 1, overflow: 'hidden', border: '1px solid rgba(27, 94, 32, 0.08)' }}>
                              <img 
                                src={log.image} 
                                alt={log.activity} 
                                style={{ width: '100%', maxHeight: 160, objectFit: 'cover' }}
                              />
                            </Box>
                          )}
                        </Box>
                      </Box>
                    ))}
                  </Box>
                )}
              </Grid>

              {/* Right Side: Inspection Form & Actions */}
              <Grid item xs={12} md={5} sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 3, color: 'text.primary' }}>
                    ✍️ Phiếu đánh giá của kiểm định viên
                  </Typography>

                  <Stack spacing={3}>
                    <TextField
                      label="Kiểm định viên (Tự động)"
                      value={user.fullName}
                      disabled
                      fullWidth
                      variant="outlined"
                    />

                    <TextField
                      name="notes"
                      label="Nội dung đánh giá / Ghi chú kiểm định"
                      value={notes}
                      onChange={(e) => {
                        setNotes(e.target.value);
                        setNotesError('');
                      }}
                      error={!!notesError}
                      helperText={notesError}
                      multiline
                      rows={5}
                      placeholder="Nhập nhận xét về quy trình canh tác, liều lượng sử dụng phân bón, chất lượng hoa quả thực tế..."
                      fullWidth
                      variant="outlined"
                    />
                  </Stack>
                </Box>

                <Box sx={{ mt: 4 }}>
                  <Typography variant="caption" display="block" color="text.secondary" sx={{ mb: 2, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Quyết định phê duyệt
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Button
                        variant="contained"
                        color="error"
                        onClick={() => handleInspectBatch('Rejected')}
                        fullWidth
                        startIcon={<Clear />}
                        sx={{ fontWeight: 600, py: 1.5, borderRadius: 2 }}
                      >
                        Không đạt chuẩn
                      </Button>
                    </Grid>
                    <Grid item xs={6}>
                      <Button
                        variant="contained"
                        color="primary"
                        onClick={() => handleInspectBatch('Approved')}
                        fullWidth
                        startIcon={<Done />}
                        sx={{ fontWeight: 600, py: 1.5, borderRadius: 2 }}
                      >
                        Đạt chất lượng
                      </Button>
                    </Grid>
                  </Grid>
                </Box>

              </Grid>

            </Grid>
          </DialogContent>
          
          <DialogActions sx={{ p: 2.5, borderTop: '1px solid rgba(27, 94, 32, 0.08)' }}>
            <Button onClick={handleCloseAuditDialog} color="inherit" sx={{ color: 'text.secondary' }}>
              Đóng lại
            </Button>
          </DialogActions>
        </Dialog>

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
              <Close />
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

export default CooperativeDashboard;
