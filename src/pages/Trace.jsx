import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Box,
  Typography,
  Card,
  CardContent,
  Stack,
  Divider,
  Paper,
  CircularProgress,
  ThemeProvider,
  createTheme,
  CssBaseline,
  Grid,
  Chip,
  Button,
  AppBar,
  Toolbar
} from '@mui/material';
import {
  AccountTree,
  Agriculture,
  CalendarToday,
  VerifiedUser,
  WaterDrop,
  Spa,
  Grass,
  Done,
  LocalShipping,
  Store,
  ChevronRight,
  Info,
  Timeline,
  Verified
} from '@mui/icons-material';
import API from '../services/api';
import ChatWidget from './ChatWidget';

// Premium public consumer-facing theme
// Create a light theme that matches the Landing and Login pages
// Create a light theme that matches the Landing and Login pages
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
      default: '#fcfdf9', // Organic light cream
      paper: '#ffffff',
    },
    text: {
      primary: '#1e293b',
      secondary: '#64748b',
    },
  },
  typography: {
    fontFamily: "'Lexend', 'Inter', sans-serif",
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 30,
          textTransform: 'none',
          fontWeight: 700,
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'translateY(-2px)',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 16,
            backgroundColor: 'rgba(255, 255, 255, 0.6)',
            '& fieldset': {
              borderColor: 'rgba(27, 94, 32, 0.12)',
            },
            '&:hover fieldset': {
              borderColor: '#1b5e20',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#1b5e20',
            },
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 24,
          border: '1px solid rgba(27, 94, 32, 0.08)',
          boxShadow: '0 10px 30px -15px rgba(27, 94, 32, 0.05)',
          background: 'rgba(255, 255, 255, 0.85)',
          backdropFilter: 'blur(16px)',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 24,
          border: '1px solid rgba(27, 94, 32, 0.08)',
          boxShadow: '0 10px 30px -15px rgba(27, 94, 32, 0.05)',
        },
      },
    },
  },
});

function Trace() {
  const { batchId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  
  // Data State
  const [batch, setBatch] = useState(null);
  const [logs, setLogs] = useState([]);
  const [inspection, setInspection] = useState(null);
  const [qrcode, setQrcode] = useState(null);
  const [blockchainVerify, setBlockchainVerify] = useState(null);

  useEffect(() => {
    if (batchId) {
      fetchTraceabilityData();
    }
  }, [batchId]);

  const fetchTraceabilityData = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      // 1. Fetch batch details (anonymous access)
      const batchRes = await API.get(`/api/batches/${batchId}`);
      setBatch(batchRes.data);

      // 2. Fetch logs (anonymous access)
      try {
        const logsRes = await API.get(`/api/batches/${batchId}/logs`);
        setLogs(logsRes.data);
      } catch (e) {
        console.error('Không thể tải nhật ký:', e);
      }

      // 3. Fetch latest inspection report
      try {
        const insRes = await API.get(`/api/inspections/batch/${batchId}`);
        if (insRes.data && insRes.data.length > 0) {
          // Get the latest inspection report
          setInspection(insRes.data[0]);
        }
      } catch (e) {
        console.error('Không thể tải phiếu kiểm định:', e);
      }

      // 4. Fetch active QR Code details
      try {
        const qrRes = await API.get(`/api/qrcodes/batch/${batchId}`);
        setQrcode(qrRes.data);
      } catch (e) {
        console.error('Không thể tải mã QR:', e);
      }

      // 5. Fetch blockchain verification details
      try {
        const verifyRes = await API.get(`/api/blockchaintransactions/verify/${batchId}`);
        setBlockchainVerify(verifyRes.data);
      } catch (e) {
        console.error('Không thể tải thông tin blockchain:', e);
      }

    } catch (err) {
      console.error(err);
      if (err.response && err.response.status === 401) {
        setErrorMsg('Lô hàng này hiện chưa được phê duyệt công khai hoặc quyền truy cập bị hạn chế. Vui lòng đăng nhập hệ thống.');
      } else if (err.response && err.response.status === 404) {
        setErrorMsg('Không tìm thấy mã lô hàng này trên hệ thống truy xuất nguồn gốc FruitChain.');
      } else {
        setErrorMsg('Không thể kết nối đến máy chủ truy xuất nguồn gốc. Vui lòng tải lại trang.');
      }
    } finally {
      setLoading(false);
    }
  };

  const getLogIcon = (activity) => {
    const act = activity?.toLowerCase() || '';
    if (act.includes('tưới') || act.includes('nước')) return <WaterDrop sx={{ color: '#38bdf8' }} />;
    if (act.includes('bón') || act.includes('phân') || act.includes('dinh dưỡng')) return <Spa sx={{ color: '#fb923c' }} />;
    if (act.includes('gặt') || act.includes('thu hoạch') || act.includes('hái')) return <Agriculture sx={{ color: '#4ade80' }} />;
    if (act.includes('thuốc') || act.includes('phun') || act.includes('diệt')) return <Grass sx={{ color: '#f87171' }} />;
    return <CalendarToday sx={{ color: 'text.secondary' }} />;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Chưa rõ';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('vi-VN', {
        year: 'numeric',
        month: 'long',
        day: '2-digit'
      });
    } catch (e) {
      return dateString;
    }
  };

  if (loading) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Box sx={{ 
          minHeight: '100vh', 
          display: 'flex', 
          flexDirection: 'column', 
          justifyContent: 'center',
          alignItems: 'center',
          backgroundImage: "linear-gradient(rgba(254, 252, 245, 0.96), rgba(254, 252, 245, 0.96)), url('/hero_background.png')", 
          backgroundSize: 'cover', 
          backgroundPosition: 'center', 
          backgroundAttachment: 'fixed',
          position: 'relative'
        }}>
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
          <CircularProgress color="primary" size={50} sx={{ mb: 2 }} />
          <Typography variant="body1" color="text.secondary">
            Đang xác thực và tải dữ liệu nguồn gốc lô hàng...
          </Typography>
        </Box>
      </ThemeProvider>
    );
  }

  if (errorMsg) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
          {/* Header */}
          <AppBar position="static" elevation={0} sx={{ background: '#0f172a', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>
            <Container maxWidth="md">
              <Toolbar sx={{ justifyContent: 'center' }}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ cursor: 'pointer' }} onClick={() => navigate('/')}>
      <Box component="img" src="/logo.png" alt="FruitChain Logo" sx={{ height: 40, width: 'auto' }} />
    </Stack>
              </Toolbar>
            </Container>
          </AppBar>
          
          <Container maxWidth="sm" sx={{ py: 10, textAlign: 'center', my: 'auto' }}>
            <Box sx={{ p: 4, border: '1px solid rgba(239, 68, 68, 0.2)', bgcolor: 'rgba(239, 68, 68, 0.05)', borderRadius: 4, mb: 4 }}>
              <Info color="error" sx={{ fontSize: 50, mb: 2 }} />
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 700 }}>
                Thông báo truy xuất
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                {errorMsg}
              </Typography>
            </Box>
            <Button
              variant="contained"
              color="primary"
              onClick={() => navigate('/login')}
              sx={{ px: 4, py: 1.2, borderRadius: 2, fontWeight: 600 }}
            >
              Đăng nhập Cổng thông tin
            </Button>
          </Container>
        </Box>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ 
        minHeight: '100vh', 
        display: 'flex', 
        flexDirection: 'column', 
        backgroundImage: "linear-gradient(rgba(254, 252, 245, 0.90), rgba(254, 252, 245, 0.90)), url('/hero_background.png')", 
        backgroundSize: 'cover', 
        backgroundPosition: 'center', 
        backgroundAttachment: 'fixed',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Organic Background Blobs */}
        <Box sx={{
          position: 'absolute',
          left: '-10%',
          top: '-10%',
          width: '500px',
          height: '500px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(200, 230, 201, 0.4) 0%, rgba(200, 230, 201, 0) 70%)',
          filter: 'blur(60px)',
          zIndex: 0,
          pointerEvents: 'none'
        }} />
        <Box sx={{
          position: 'absolute',
          right: '-10%',
          top: '20%',
          width: '500px',
          height: '500px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255, 224, 178, 0.35) 0%, rgba(255, 224, 178, 0) 70%)',
          filter: 'blur(60px)',
          zIndex: 0,
          pointerEvents: 'none'
        }} />
        <Box sx={{
          position: 'absolute',
          left: '-5%',
          bottom: '10%',
          width: '450px',
          height: '450px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255, 224, 178, 0.3) 0%, rgba(255, 224, 178, 0) 70%)',
          filter: 'blur(50px)',
          zIndex: 0,
          pointerEvents: 'none'
        }} />
        <Box sx={{
          position: 'absolute',
          right: '5%',
          bottom: '-5%',
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(200, 230, 201, 0.45) 0%, rgba(200, 230, 201, 0) 70%)',
          filter: 'blur(50px)',
          zIndex: 0,
          pointerEvents: 'none'
        }} />
        
        {/* Header */}
        <AppBar position="static" elevation={0} sx={{ background: 'transparent', borderBottom: '1px solid rgba(46, 125, 50, 0.08)', py: 1, zIndex: 2 }}>
          <Container maxWidth="md">
            <Toolbar sx={{ justifyContent: 'space-between', px: { xs: 1, sm: 2 } }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ cursor: 'pointer' }} onClick={() => navigate('/')}>
                <Box component="img" src="/logo.png" alt="FruitChain Logo" sx={{ height: { xs: 38, sm: 44 }, width: 'auto' }} />
              </Stack>
              <Chip 
                icon={<Done sx={{ color: '#2e7d32 !important' }} />}
                label="Chứng nhận sạch 100%" 
                color="success" 
                variant="outlined"
                size="small"
                sx={{ fontWeight: 700, borderColor: '#2e7d32', color: '#2e7d32', bgcolor: 'rgba(46, 125, 50, 0.05)' }}
              />
            </Toolbar>
          </Container>
        </AppBar>

        {/* Main Content */}
        <Container maxWidth="md" sx={{ py: 4, px: { xs: 2, sm: 3 }, zIndex: 1, position: 'relative' }}>
          
          {/* Batch Cover Image if available */}
          {batch.image && (
            <Box sx={{ mb: 4, width: '100%', height: { xs: 220, sm: 360 }, borderRadius: 4, overflow: 'hidden', border: '1px solid rgba(46, 125, 50, 0.1)', boxShadow: '0 10px 30px -10px rgba(46, 125, 50, 0.15)' }}>
              <img 
                src={batch.image} 
                alt={batch.fruitName} 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </Box>
          )}

          {/* Product Hero summary */}
          <Paper 
            elevation={0} 
            sx={{ 
              p: 4, 
              mb: 4, 
              borderRadius: 4, 
              background: 'rgba(255, 255, 255, 0.85)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(46, 125, 50, 0.1)',
              boxShadow: '0 10px 30px -15px rgba(46, 125, 50, 0.08)',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            {/* Top decorative badge */}
            <Box sx={{ 
              position: 'absolute', top: 0, right: 0, 
              bgcolor: 'primary.main', color: '#fff', 
              px: 3, py: 0.8, borderBottomLeftRadius: 16,
              fontWeight: 700, fontSize: '0.75rem', letterSpacing: '0.05em',
              textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 0.5
            }}>
              <VerifiedUser sx={{ fontSize: 14 }} /> Verified Product
            </Box>

            <Grid container spacing={3} sx={{ mt: 1 }}>
              <Grid item xs={12} sm={8}>
                <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, color: '#1b5e20' }}>
                  {batch.fruitName}
                </Typography>
                <Typography variant="subtitle1" color="secondary.dark" sx={{ fontWeight: 700, mb: 3 }}>
                  Mã Lô: {batch.batchCode}
                </Typography>
                
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="caption" display="block" color="text.secondary">Trang trại sản xuất</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>{batch.farmName}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" display="block" color="text.secondary">Nông dân canh tác</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>{batch.farmerName || 'Chưa rõ'}</Typography>
                  </Grid>
                  <Grid item xs={6} sx={{ mt: 1 }}>
                    <Typography variant="caption" display="block" color="text.secondary">Số lượng cây</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>{batch.quantity} cây</Typography>
                  </Grid>
                  <Grid item xs={6} sx={{ mt: 1 }}>
                    <Typography variant="caption" display="block" color="text.secondary">Sản lượng dự tính</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>{batch.unit}</Typography>
                  </Grid>
                  {batch.area && (
                    <Grid item xs={6} sx={{ mt: 1 }}>
                      <Typography variant="caption" display="block" color="text.secondary">Diện tích canh tác</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>{batch.area} m²</Typography>
                    </Grid>
                  )}
                  <Grid item xs={6} sx={{ mt: 1 }}>
                    <Typography variant="caption" display="block" color="text.secondary">Ngày gieo giống</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>{formatDate(batch.plantDate)}</Typography>
                  </Grid>
                </Grid>
              </Grid>

              <Grid item xs={12} sm={4} sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                <Box sx={{ 
                  p: 1.5, 
                  bgcolor: '#ffffff', 
                  borderRadius: 3, 
                  border: '1px solid rgba(46, 125, 50, 0.12)',
                  boxShadow: '0 10px 25px -10px rgba(46, 125, 50, 0.15)',
                  width: 140, 
                  height: 140,
                  mb: 1.5
                }}>
                  {qrcode ? (
                    <img 
                      src={qrcode.qrimageUrl} 
                      alt="Verified QR Code" 
                      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    />
                  ) : (
                    <Box sx={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', bgcolor: '#f1f5f9' }}>
                      <QrCode sx={{ color: 'text.secondary', fontSize: 50 }} />
                    </Box>
                  )}
                </Box>
                <Typography variant="caption" color="text.secondary" align="center">
                  Mã QR Truy xuất chính thức
                </Typography>
              </Grid>
            </Grid>
          </Paper>

          {/* Blockchain Verification Section */}
          {blockchainVerify ? (
            <Paper
              elevation={0}
              sx={{
                p: 3,
                mb: 4,
                borderRadius: 4,
                backdropFilter: 'blur(10px)',
                border: blockchainVerify.isValid 
                  ? '1px solid rgba(46, 125, 50, 0.15)' 
                  : blockchainVerify.isRpcError
                    ? '1px solid rgba(255, 152, 0, 0.15)'
                    : '1px solid rgba(239, 68, 68, 0.15)',
                background: blockchainVerify.isValid
                  ? 'rgba(46, 125, 50, 0.04)'
                  : blockchainVerify.isRpcError
                    ? 'rgba(255, 152, 0, 0.04)'
                    : 'rgba(239, 68, 68, 0.04)',
              }}
            >
              <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
                {blockchainVerify.isValid ? (
                  <Verified sx={{ color: '#2e7d32', fontSize: 32 }} />
                ) : blockchainVerify.isRpcError ? (
                  <Info sx={{ color: '#ff9800', fontSize: 32 }} />
                ) : (
                  <Info sx={{ color: '#d32f2f', fontSize: 32 }} />
                )}
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800, color: blockchainVerify.isValid ? '#1b5e20' : blockchainVerify.isRpcError ? '#c66900' : '#b91c1c', letterSpacing: '0.05em' }}>
                    {blockchainVerify.isValid 
                      ? 'XÁC THỰC CHUỖI KHỐI THÀNH CÔNG' 
                      : blockchainVerify.isRpcError 
                        ? 'ĐÃ GHI BLOCKCHAIN (CHƯA ĐỐI CHIẾU)' 
                        : 'CẢNH BÁO SAI LỆCH DỮ LIỆU'}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block">
                    Mạng lưới: Sepolia Ethereum Testnet • Trạng thái: {blockchainVerify.isValid ? 'Khớp 100%' : blockchainVerify.isRpcError ? 'Chờ RPC' : 'Lỗi đối sánh'}
                  </Typography>
                </Box>
              </Stack>

              <Typography variant="body2" color="text.secondary" paragraph sx={{ mb: 2.5 }}>
                {blockchainVerify.message}
              </Typography>

              <Divider sx={{ my: 2, bgcolor: 'rgba(27, 94, 32, 0.05)' }} />

              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" display="block" color="text.secondary">Địa chỉ Hợp đồng (Smart Contract)</Typography>
                  <Typography 
                    variant="body2" 
                    component="a" 
                    href={`https://sepolia.etherscan.io/address/${blockchainVerify.database?.contractAddress || blockchainVerify.blockchain?.contractAddress || '0xFD0293115Dd530D42Af8C0AE196Cac8838673fE5'}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ color: '#c66900', fontWeight: 700, textDecoration: 'none', wordBreak: 'break-all', '&:hover': { textDecoration: 'underline' } }}
                  >
                    {blockchainVerify.database?.contractAddress || blockchainVerify.blockchain?.contractAddress || '0xFD0293115Dd530D42Af8C0AE196Cac8838673fE5'}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" display="block" color="text.secondary">Mã giao dịch (TxHash)</Typography>
                  <Typography 
                    variant="body2" 
                    component="a" 
                    href={`https://sepolia.etherscan.io/tx/${blockchainVerify.database?.transactionHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ color: '#c66900', fontWeight: 700, textDecoration: 'none', wordBreak: 'break-all', '&:hover': { textDecoration: 'underline' } }}
                  >
                    {blockchainVerify.database?.transactionHash}
                  </Typography>
                </Grid>

                {blockchainVerify.database?.dataHash && (
                  <Grid item xs={12}>
                    <Typography variant="caption" display="block" color="text.secondary">Mã băm dữ liệu gốc (Data Hash)</Typography>
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        fontFamily: 'monospace', 
                        bgcolor: 'rgba(0,0,0,0.03)', 
                        border: '1px solid rgba(0,0,0,0.05)',
                        p: 1.5, 
                        borderRadius: 1.5, 
                        fontSize: '0.8rem', 
                        color: blockchainVerify.isValid ? '#2e7d32' : 'text.primary',
                        wordBreak: 'break-all'
                      }}
                    >
                      {blockchainVerify.database.dataHash}
                    </Typography>
                  </Grid>
                )}

                {blockchainVerify.blockchain && (
                  <>
                    <Grid item xs={6} sm={4}>
                      <Typography variant="caption" display="block" color="text.secondary">Số khối (Block)</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>#{blockchainVerify.blockchain.blockNumber}</Typography>
                    </Grid>
                    <Grid item xs={6} sm={4}>
                      <Typography variant="caption" display="block" color="text.secondary">Ví xuất bản</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, wordBreak: 'break-all', color: 'text.primary' }}>
                        {blockchainVerify.blockchain.publishedBy.substring(0, 6)}...{blockchainVerify.blockchain.publishedBy.substring(blockchainVerify.blockchain.publishedBy.length - 4)}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <Typography variant="caption" display="block" color="text.secondary">Thời gian xuất bản</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                        {blockchainVerify.blockchain.publishedAt ? formatDate(blockchainVerify.blockchain.publishedAt) : 'Chưa rõ'}
                      </Typography>
                    </Grid>
                  </>
                )}
              </Grid>
            </Paper>
          ) : (
            <Paper
              elevation={0}
              sx={{
                p: 3,
                mb: 4,
                borderRadius: 4,
                border: '1px dashed rgba(100, 116, 139, 0.25)',
                background: 'rgba(248, 250, 252, 0.5)',
                backdropFilter: 'blur(10px)'
              }}
            >
              <Stack direction="row" spacing={2} alignItems="center">
                <Info sx={{ color: 'text.secondary', fontSize: 30 }} />
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.secondary' }}>
                    CHƯA XUẤT BẢN BLOCKCHAIN
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Lô hàng này hiện chỉ lưu hành thông tin nội bộ, chưa thực hiện ghi nhận giao dịch công khai lên Blockchain Sepolia.
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          )}

          {/* Interactive Timeline of Fruit Journey */}
          <Typography variant="h5" sx={{ fontWeight: 800, mb: 4, color: 'text.primary', display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <AccountTree color="secondary" /> Hành Trình Truy Xuất Nguồn Gốc
          </Typography>

          <Box sx={{ pl: 2, position: 'relative' }}>
            
            {/* Main connecting timeline line */}
            <Box sx={{ 
              position: 'absolute', 
              left: 17, 
              top: 15, 
              bottom: 15, 
              width: 3, 
              background: 'linear-gradient(to bottom, #2e7d32 0%, #00b0ff 50%, #4caf50 100%)',
              zIndex: 1
            }} />

            {/* STAGE 1: FARMING */}
            <Box sx={{ display: 'flex', position: 'relative', pb: 5 }}>
              {/* Timeline dot */}
              <Box sx={{ 
                width: 34, height: 34, borderRadius: '50%', 
                bgcolor: 'primary.dark', border: '3px solid #2e7d32',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                zIndex: 2, mr: 3, flexShrink: 0
              }}>
                <Agriculture sx={{ fontSize: 16, color: '#4ade80' }} />
              </Box>
              
              <Box sx={{ flexGrow: 1 }}>
                <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary', mb: 1 }}>
                  Giai đoạn 1: Gieo giống & Canh tác sạch
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Bắt đầu vụ mùa tại trang trại <b>{batch.farmName}</b> vào ngày <b>{formatDate(batch.plantDate)}</b>. Nông dân ghi nhận đầy đủ lịch trình tưới nước, bón phân hữu cơ.
                </Typography>

                {/* Sub-timeline of logs */}
                {logs.length > 0 && (
                  <Paper variant="outlined" sx={{ p: 2, bgcolor: 'rgba(255, 255, 255, 0.65)', backdropFilter: 'blur(10px)', borderColor: 'rgba(46, 125, 50, 0.15)', borderRadius: 3 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 2, color: 'primary.main', display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Timeline fontSize="small" /> Nhật ký chăm sóc nông nghiệp
                    </Typography>
                    <Stack spacing={2}>
                      {logs.map((log) => (
                        <Box key={log.logId} sx={{ display: 'flex', alignItems: 'flex-start' }}>
                          <Box sx={{ mr: 1.5, mt: 0.5 }}>
                            {getLogIcon(log.activity)}
                          </Box>
                          <Box>
                            <Stack direction="row" alignItems="center" spacing={1}>
                              <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: '0.85rem', color: 'text.primary' }}>
                                {log.activity}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                • {formatDate(log.activityDate)}
                              </Typography>
                            </Stack>
                            {log.description && (
                              <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 0.2, mb: log.image ? 1 : 0 }}>
                                {log.description}
                              </Typography>
                            )}
                            {log.image && (
                              <Box sx={{ mt: 1, maxWidth: '100%', borderRadius: 1.5, overflow: 'hidden', border: '1px solid rgba(27, 94, 32, 0.08)' }}>
                                <img src={log.image} alt={log.activity} style={{ maxHeight: 180, objectFit: 'cover', borderRadius: '6px' }} />
                              </Box>
                            )}
                          </Box>
                        </Box>
                      ))}
                    </Stack>
                  </Paper>
                )}
              </Box>
            </Box>

            {/* STAGE 2: HARVEST */}
            <Box sx={{ display: 'flex', position: 'relative', pb: 5 }}>
              {/* Timeline dot */}
              <Box sx={{ 
                width: 34, height: 34, borderRadius: '50%', 
                bgcolor: 'primary.dark', border: '3px solid #2e7d32',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                zIndex: 2, mr: 3, flexShrink: 0
              }}>
                <Spa sx={{ fontSize: 16, color: '#4ade80' }} />
              </Box>
              
              <Box sx={{ flexGrow: 1 }}>
                <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary', mb: 1 }}>
                  Giai đoạn 2: Thu hoạch
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Trái cây được thu hoạch thủ công khi đạt độ chín hoàn hảo, đảm bảo độ tươi ngọt tối đa và chuyển trực tiếp tới đơn vị kiểm định.
                </Typography>
              </Box>
            </Box>

            {/* STAGE 3: INSPECTION */}
            <Box sx={{ display: 'flex', position: 'relative', pb: 5 }}>
              {/* Timeline dot */}
              <Box sx={{ 
                width: 34, height: 34, borderRadius: '50%', 
                bgcolor: 'secondary.dark', border: '3px solid #00b0ff',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                zIndex: 2, mr: 3, flexShrink: 0
              }}>
                <VerifiedUser sx={{ fontSize: 16, color: '#33c9dc' }} />
              </Box>
              
              <Box sx={{ flexGrow: 1 }}>
                <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary', mb: 1 }}>
                  Giai đoạn 3: Kiểm định chất lượng (Hợp tác xã)
                </Typography>

                {inspection ? (
                  <Box sx={{ bgcolor: 'rgba(46, 125, 50, 0.05)', border: '1px solid rgba(46,125,50,0.15)', p: 2.5, borderRadius: 3 }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                      <Chip label="ĐẠT CHUẨN SẠCH" color="success" size="small" sx={{ fontWeight: 700 }} />
                      <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                        Đánh giá ngày: {formatDate(inspection.inspectionDate)}
                      </Typography>
                    </Stack>
                    <Typography variant="body2" color="text.primary" sx={{ mb: 1 }}>
                      <b>Nhận xét:</b> {inspection.notes || 'Lô hàng được kiểm định đạt tiêu chuẩn an toàn thực phẩm, không tồn dư thuốc bảo vệ thực vật.'}
                    </Typography>
                    <Typography variant="caption" display="block" color="text.secondary" sx={{ mb: 0.5 }}>
                      Hợp tác xã kiểm định: <b>{batch.cooperativeName || 'Hợp tác xã liên kết'}</b>
                    </Typography>
                    <Typography variant="caption" display="block" color="text.secondary">
                      Kiểm định viên phụ trách: <b>{inspection.inspectorName}</b>
                    </Typography>
                  </Box>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    Lô hàng được <b>{batch.cooperativeName || 'Hợp tác xã quản lý'}</b> thẩm định kỹ lưỡng quy trình canh tác và phê duyệt chất lượng đạt tiêu chuẩn an toàn thực phẩm trước khi đưa vào đóng gói.
                  </Typography>
                )}
              </Box>
            </Box>

            {/* STAGE 4: PACKAGING */}
            <Box sx={{ display: 'flex', position: 'relative' }}>
              {/* Timeline dot */}
              <Box sx={{ 
                width: 34, height: 34, borderRadius: '50%', 
                bgcolor: 'primary.dark', border: '3px solid #4caf50',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                zIndex: 2, mr: 3, flexShrink: 0
              }}>
                <LocalShipping sx={{ fontSize: 16, color: '#81c784' }} />
              </Box>
              
              <Box sx={{ flexGrow: 1 }}>
                <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary', mb: 1 }}>
                  Giai đoạn 4: Đóng gói & Dán tem QR Code
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Doanh nghiệp <b>{batch.enterpriseName || 'đối tác'}</b> thực hiện đóng gói theo quy chuẩn bảo quản hoa quả sạch, dán tem QR Code truy xuất chống hàng giả và phân phối tới thị trường.
                </Typography>

                {qrcode && (
                  <Paper sx={{ mt: 2, p: 2, bgcolor: 'rgba(255, 255, 255, 0.65)', backdropFilter: 'blur(10px)', border: '1px solid rgba(46, 125, 50, 0.15)', borderRadius: 3 }}>
                    <Stack direction="row" spacing={2} alignItems="center">
                      <Store color="primary" />
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: '0.85rem', color: 'text.primary' }}>
                          Doanh nghiệp phân phối: {batch.enterpriseName || 'Đơn vị liên kết'}
                        </Typography>
                        <Typography variant="caption" display="block" color="text.secondary">
                          Sản phẩm thương mại đã được đóng gói và dán mã QR chính thức vào ngày {formatDate(qrcode.createdAt)}.
                        </Typography>
                      </Box>
                    </Stack>
                  </Paper>
                )}
              </Box>
            </Box>

          </Box>
        </Container>

        {/* Footer */}
        <Box sx={{ mt: 'auto', py: 4, borderTop: '1px solid rgba(27, 94, 32, 0.08)', bgcolor: 'rgba(255, 255, 255, 0.6)', backdropFilter: 'blur(10px)', textAlign: 'center', zIndex: 1, position: 'relative' }}>
          <Container maxWidth="md">
            <Typography variant="body2" color="text.secondary">
              © {new Date().getFullYear()} FruitChain Platform. Hệ thống truy xuất nguồn gốc chuỗi cung ứng trái cây sạch.
            </Typography>
            <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
              Dữ liệu được lưu trữ và xác thực đảm bảo tính minh bạch, bất biến.
            </Typography>
          </Container>
        </Box>

        {/* Floating AI Chatbot Widget */}
        <ChatWidget batchId={batchId} fruitName={batch?.fruitName} />
      </Box>
    </ThemeProvider>
  );
}

export default Trace;
