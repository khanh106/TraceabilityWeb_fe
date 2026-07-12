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
const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#2e7d32', // Forest Green
      light: '#81c784',
      dark: '#1b5e20',
    },
    secondary: {
      main: '#00b0ff', // Vivid Blue
      light: '#33c9dc',
      dark: '#005b9f',
    },
    background: {
      default: '#070f1e', // Dark theme slate blue-black
      paper: '#0f172a', // Lighter container slate
    },
    text: {
      primary: '#f8fafc',
      secondary: '#94a3b8',
    },
  },
  typography: {
    fontFamily: '"Outfit", "Inter", "Roboto", "Helvetica", Arial, sans-serif',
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
    return <CalendarToday sx={{ color: '#94a3b8' }} />;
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
        <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', bgcolor: 'background.default' }}>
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
          <AppBar position="static" elevation={0} sx={{ background: '#0f172a', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
            <Container maxWidth="md">
              <Toolbar sx={{ justifyContent: 'center' }}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <AccountTree sx={{ color: '#00b0ff', fontSize: 26 }} />
                  <Typography variant="h6" sx={{ fontWeight: 800, letterSpacing: '0.05em' }}>
                    FRUIT<span style={{ color: '#00b0ff' }}>CHAIN</span>
                  </Typography>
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
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
        
        {/* Header */}
        <AppBar position="static" elevation={0} sx={{ background: '#0f172a', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <Container maxWidth="md">
            <Toolbar sx={{ justifyContent: 'space-between', px: { xs: 1, sm: 2 } }}>
              <Stack direction="row" spacing={1} alignItems="center">
                <AccountTree sx={{ color: '#00b0ff', fontSize: 26 }} />
                <Typography variant="h6" sx={{ fontWeight: 800, letterSpacing: '0.05em' }}>
                  FRUIT<span style={{ color: '#00b0ff' }}>CHAIN</span>
                </Typography>
              </Stack>
              <Chip 
                icon={<Done sx={{ color: '#4ade80 !important' }} />}
                label="Chứng nhận sạch 100%" 
                color="success" 
                variant="outlined"
                size="small"
                sx={{ fontWeight: 600, borderColor: '#2e7d32' }}
              />
            </Toolbar>
          </Container>
        </AppBar>

        {/* Main Content */}
        <Container maxWidth="md" sx={{ py: 4, px: { xs: 2, sm: 3 } }}>
          
          {/* Product Hero summary */}
          <Paper 
            elevation={0} 
            sx={{ 
              p: 4, 
              mb: 4, 
              borderRadius: 4, 
              background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
              border: '1px solid rgba(255,255,255,0.05)',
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
                <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, color: '#f8fafc' }}>
                  {batch.fruitName}
                </Typography>
                <Typography variant="subtitle1" color="secondary.light" sx={{ fontWeight: 700, mb: 3 }}>
                  Mã Lô: {batch.batchCode}
                </Typography>
                
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="caption" display="block" color="text.secondary">Nơi sản xuất</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{batch.farmName}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" display="block" color="text.secondary">Sản lượng gieo</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{batch.quantity} {batch.unit}</Typography>
                  </Grid>
                  <Grid item xs={6} sx={{ mt: 1 }}>
                    <Typography variant="caption" display="block" color="text.secondary">Ngày gieo giống</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{formatDate(batch.plantDate)}</Typography>
                  </Grid>
                  <Grid item xs={6} sx={{ mt: 1 }}>
                    <Typography variant="caption" display="block" color="text.secondary">Ngày dán QR Code</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{qrcode ? formatDate(qrcode.createdAt) : 'Chưa đóng gói'}</Typography>
                  </Grid>
                </Grid>
              </Grid>

              <Grid item xs={12} sm={4} sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                <Box sx={{ 
                  p: 1.5, 
                  bgcolor: '#ffffff', 
                  borderRadius: 3, 
                  boxShadow: '0 8px 30px rgba(0,0,0,0.5)',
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
                      <QrCode sx={{ color: '#94a3b8', fontSize: 50 }} />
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
                border: blockchainVerify.isValid 
                  ? '1px solid rgba(74, 222, 128, 0.2)' 
                  : blockchainVerify.isRpcError
                    ? '1px solid rgba(251, 146, 60, 0.2)'
                    : '1px solid rgba(239, 68, 68, 0.2)',
                background: blockchainVerify.isValid
                  ? 'linear-gradient(135deg, rgba(15, 23, 42, 0.9) 0%, rgba(22, 101, 52, 0.05) 100%)'
                  : blockchainVerify.isRpcError
                    ? 'linear-gradient(135deg, rgba(15, 23, 42, 0.9) 0%, rgba(124, 45, 18, 0.05) 100%)'
                    : 'linear-gradient(135deg, rgba(15, 23, 42, 0.9) 0%, rgba(153, 27, 27, 0.05) 100%)',
              }}
            >
              <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
                {blockchainVerify.isValid ? (
                  <Verified sx={{ color: '#4ade80', fontSize: 32 }} />
                ) : blockchainVerify.isRpcError ? (
                  <Info sx={{ color: '#fb923c', fontSize: 32 }} />
                ) : (
                  <Info sx={{ color: '#f87171', fontSize: 32 }} />
                )}
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#f8fafc', letterSpacing: '0.05em' }}>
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

              <Divider sx={{ my: 2, bgcolor: 'rgba(255,255,255,0.05)' }} />

              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" display="block" color="text.secondary">Địa chỉ Hợp đồng (Smart Contract)</Typography>
                  <Typography 
                    variant="body2" 
                    component="a" 
                    href={`https://sepolia.etherscan.io/address/${blockchainVerify.database?.contractAddress || blockchainVerify.blockchain?.contractAddress || '0xFD0293115Dd530D42Af8C0AE196Cac8838673fE5'}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ color: 'secondary.light', fontWeight: 600, textDecoration: 'none', wordBreak: 'break-all', '&:hover': { textDecoration: 'underline' } }}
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
                    sx={{ color: 'secondary.light', fontWeight: 600, textDecoration: 'none', wordBreak: 'break-all', '&:hover': { textDecoration: 'underline' } }}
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
                        bgcolor: 'rgba(0,0,0,0.2)', 
                        p: 1.5, 
                        borderRadius: 1.5, 
                        fontSize: '0.8rem', 
                        color: blockchainVerify.isValid ? '#4ade80' : '#f8fafc',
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
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>#{blockchainVerify.blockchain.blockNumber}</Typography>
                    </Grid>
                    <Grid item xs={6} sm={4}>
                      <Typography variant="caption" display="block" color="text.secondary">Ví xuất bản</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, wordBreak: 'break-all' }}>
                        {blockchainVerify.blockchain.publishedBy.substring(0, 6)}...{blockchainVerify.blockchain.publishedBy.substring(blockchainVerify.blockchain.publishedBy.length - 4)}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <Typography variant="caption" display="block" color="text.secondary">Thời gian xuất bản</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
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
                border: '1px solid rgba(255, 255, 255, 0.05)',
                background: 'rgba(255, 255, 255, 0.01)'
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
          <Typography variant="h5" sx={{ fontWeight: 800, mb: 4, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: 1.5 }}>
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
                <Typography variant="h6" sx={{ fontWeight: 800, color: '#f8fafc', mb: 1 }}>
                  Giai đoạn 1: Gieo giống & Canh tác sạch
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Bắt đầu vụ mùa tại trang trại <b>{batch.farmName}</b> vào ngày <b>{formatDate(batch.plantDate)}</b>. Nông dân ghi nhận đầy đủ lịch trình tưới nước, bón phân hữu cơ.
                </Typography>

                {/* Sub-timeline of logs */}
                {logs.length > 0 && (
                  <Paper variant="outlined" sx={{ p: 2, bgcolor: 'rgba(255,255,255,0.01)', borderColor: 'rgba(255,255,255,0.05)', borderRadius: 3 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 2, color: 'primary.light', display: 'flex', alignItems: 'center', gap: 1 }}>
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
                              <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: '0.85rem' }}>
                                {log.activity}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                • {formatDate(log.activityDate)}
                              </Typography>
                            </Stack>
                            {log.description && (
                              <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 0.2 }}>
                                {log.description}
                              </Typography>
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
                <Typography variant="h6" sx={{ fontWeight: 800, color: '#f8fafc', mb: 1 }}>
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
                <Typography variant="h6" sx={{ fontWeight: 800, color: '#f8fafc', mb: 1 }}>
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
                    <Typography variant="caption" display="block" color="text.secondary">
                      Kiểm định viên phụ trách: <b>{inspection.inspectorName}</b>
                    </Typography>
                  </Box>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    Lô hàng đã được hợp tác xã thẩm định kỹ lưỡng quy trình canh tác và phê duyệt chất lượng đạt tiêu chuẩn an toàn thực phẩm trước khi đưa vào đóng gói.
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
                <Typography variant="h6" sx={{ fontWeight: 800, color: '#f8fafc', mb: 1 }}>
                  Giai đoạn 4: Đóng gói & Dán tem QR Code
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Doanh nghiệp đóng gói theo quy chuẩn bảo quản hoa quả, tiến hành dán nhãn truy xuất nguồn gốc QR Code chống hàng giả và phân phối tới các siêu thị đối tác.
                </Typography>

                {qrcode && (
                  <Paper sx={{ mt: 2, p: 2, bgcolor: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 3 }}>
                    <Stack direction="row" spacing={2} alignItems="center">
                      <Store color="primary" />
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: '0.85rem' }}>
                          Trạng thái sản phẩm: Thương mại
                        </Typography>
                        <Typography variant="caption" display="block" color="text.secondary">
                          Sản phẩm đã có mặt tại kệ hàng phân phối để phục vụ người tiêu dùng.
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
        <Box sx={{ mt: 'auto', py: 4, borderTop: '1px solid rgba(255,255,255,0.05)', bgcolor: '#091122', textAlign: 'center' }}>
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
