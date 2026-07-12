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
  Tab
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
  ChevronRight
} from '@mui/icons-material';
import API from '../services/api';

// Theme configuration matching other pages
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

function CooperativeDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  
  // Data State
  const [batches, setBatches] = useState([]);
  const [inspections, setInspections] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState(0);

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

  // Filter batches to only show pending ones for the pending list
  const pendingBatches = batches.filter(b => b.status?.toLowerCase() === 'pending' || !b.status);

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
                  Kiểm định chất lượng (Hợp tác xã)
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
            <IconButton onClick={loadDashboardData} disabled={loading} color="inherit" sx={{ border: '1px solid rgba(255,255,255,0.1)' }}>
              <Refresh />
            </IconButton>
          </Box>

          {/* Navigation Tabs */}
          <Box sx={{ borderBottom: 1, borderColor: 'rgba(255, 255, 255, 0.08)', mb: 3 }}>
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
          {activeTab === 0 ? (
            /* Pending Batches Table */
            <Card sx={{ border: '1px solid rgba(255, 255, 255, 0.08)', bgcolor: '#112240', borderRadius: 3 }}>
              <TableContainer component={Paper} elevation={0} sx={{ bgcolor: 'transparent' }}>
                <Table sx={{ minWidth: 650 }}>
                  <TableHead sx={{ bgcolor: 'rgba(255,255,255,0.02)' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Mã lô hàng</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Loại hoa quả</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Trang trại gieo trồng</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Sản lượng</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Ngày trồng</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)', pr: 4 }}>Kiểm tra</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {pendingBatches.length > 0 ? (
                      pendingBatches.map((batch) => (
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
                          <TableCell sx={{ color: '#f8fafc' }}>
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
          ) : (
            /* Inspection History Table */
            <Card sx={{ border: '1px solid rgba(255, 255, 255, 0.08)', bgcolor: '#112240', borderRadius: 3 }}>
              <TableContainer component={Paper} elevation={0} sx={{ bgcolor: 'transparent' }}>
                <Table sx={{ minWidth: 650 }}>
                  <TableHead sx={{ bgcolor: 'rgba(255,255,255,0.02)' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Mã lô hàng</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Kiểm định viên</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Ngày đánh giá</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Kết quả đánh giá</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Ghi chú / Đánh giá chi tiết</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {inspections.length > 0 ? (
                      inspections.map((ins) => (
                        <TableRow 
                          key={ins.inspectionId}
                          sx={{ 
                            '&:hover': { bgcolor: 'rgba(255,255,255,0.02)' },
                            '& td': { borderBottom: '1px solid rgba(255,255,255,0.05)' }
                          }}
                        >
                          <TableCell sx={{ color: 'secondary.light', fontWeight: 700 }}>
                            {ins.batchCode}
                          </TableCell>
                          <TableCell sx={{ color: '#f8fafc', fontWeight: 600 }}>{ins.inspectorName}</TableCell>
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
            sx: { bgcolor: '#112240', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 3 }
          }}
        >
          <DialogTitle sx={{ borderBottom: '1px solid rgba(255,255,255,0.05)', pb: 2 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                Thẩm định hồ sơ nông sản: <span style={{ color: '#00b0ff' }}>{selectedBatch?.batchCode}</span>
              </Typography>
              <Chip label={selectedBatch?.fruitName} size="small" color="primary" />
            </Stack>
          </DialogTitle>
          
          <DialogContent>
            <Grid container spacing={4} sx={{ mt: 1 }}>
              
              {/* Left Side: Batch Details & Cultivation Logs Timeline */}
              <Grid item xs={12} md={7} sx={{ borderRight: { md: '1px solid rgba(255,255,255,0.05)' }, pr: { md: 2 } }}>
                
                {/* Info summary */}
                <Card sx={{ bgcolor: 'rgba(255,255,255,0.02)', mb: 3, border: '1px solid rgba(255,255,255,0.05)' }}>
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
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: 1 }}>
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
                            bgcolor: 'rgba(255,255,255,0.05)',
                            zIndex: 1
                          }} />
                        )}

                        {/* Icon Node */}
                        <Box sx={{
                          width: 34, height: 34, borderRadius: '50%',
                          bgcolor: 'rgba(255,255,255,0.03)',
                          border: '1px solid rgba(255,255,255,0.08)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          zIndex: 2, mr: 2, flexShrink: 0
                        }}>
                          {getLogIcon(log.activity)}
                        </Box>

                        {/* Details content */}
                        <Box sx={{ bgcolor: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.03)', p: 1.5, borderRadius: 2, flexGrow: 1 }}>
                          <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#f8fafc' }}>
                              {log.activity}
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'secondary.light', fontWeight: 600 }}>
                              {formatDate(log.activityDate)}
                            </Typography>
                          </Stack>
                          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.85rem' }}>
                            {log.description || 'Không có ghi chú thêm'}
                          </Typography>
                        </Box>
                      </Box>
                    ))}
                  </Box>
                )}
              </Grid>

              {/* Right Side: Inspection Form & Actions */}
              <Grid item xs={12} md={5} sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 3, color: '#f8fafc' }}>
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
          
          <DialogActions sx={{ p: 2.5, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
            <Button onClick={handleCloseAuditDialog} color="inherit" sx={{ color: 'text.secondary' }}>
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

export default CooperativeDashboard;
