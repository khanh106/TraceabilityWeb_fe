import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  AppBar,
  Toolbar,
  Stack,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Chip,
  Divider,
  ThemeProvider,
  createTheme,
  CssBaseline,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
  Alert,
  IconButton,
  CircularProgress
} from '@mui/material';
import {
  Agriculture,
  VerifiedUser,
  QrCode,
  SmartToy,
  Timeline,
  AccountTree,
  Storage,
  ArrowForward,
  Info,
  CloudUpload,
  PhotoCamera,
  Close
} from '@mui/icons-material';
import { Html5Qrcode } from 'html5-qrcode';

// Define a premium modern theme
const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#2e7d32', // Forest Green
      light: '#4caf50',
      dark: '#1b5e20',
    },
    secondary: {
      main: '#00b0ff', // Vivid Blue for Blockchain/AI
      light: '#33c9dc',
      dark: '#005b9f',
    },
    background: {
      default: '#0a192f', // Deep dark blue-gray
      paper: '#112240', // Slightly lighter blue-gray for cards
    },
    text: {
      primary: '#f8fafc',
      secondary: '#94a3b8',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 800,
      fontSize: '3.5rem',
      letterSpacing: '-0.02em',
    },
    h2: {
      fontWeight: 700,
      fontSize: '2.25rem',
      letterSpacing: '-0.01em',
    },
    h5: {
      fontWeight: 600,
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0 4px 20px rgba(0, 176, 255, 0.4)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          border: '1px solid rgba(255, 255, 255, 0.08)',
          background: 'linear-gradient(145deg, #112240 0%, #0c1a30 100%)',
          boxShadow: '0 10px 30px -15px rgba(2, 12, 27, 0.7)',
          transition: 'all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)',
          '&:hover': {
            transform: 'translateY(-4px)',
            borderColor: 'rgba(0, 176, 255, 0.3)',
            boxShadow: '0 20px 40px -15px rgba(0, 176, 255, 0.15)',
          },
        },
      },
    },
  },
});

function Landing() {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);

  // QR Scanner State
  const [openScanDialog, setOpenScanDialog] = useState(false);
  const [scanTab, setScanTab] = useState(0); // 0 = camera, 1 = file upload
  const [scanError, setScanError] = useState('');
  const [html5QrCodeInstance, setHtml5QrCodeInstance] = useState(null);
  const [cameraActive, setCameraActive] = useState(false);

  const startScanner = async () => {
    setScanError('');
    try {
      const html5QrCode = new Html5Qrcode("qr-reader-container");
      setHtml5QrCodeInstance(html5QrCode);
      setCameraActive(true);
      await html5QrCode.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: (width, height) => {
            const size = Math.min(width, height) * 0.7;
            return { width: size, height: size };
          }
        },
        (decodedText) => {
          handleScanSuccess(decodedText, html5QrCode);
        },
        (errorMessage) => {
          // Silent scan failure for bad frames
        }
      );
    } catch (err) {
      console.error(err);
      setScanError("Không thể truy cập camera. Vui lòng cấp quyền camera cho trình duyệt hoặc thử tải ảnh lên.");
      setCameraActive(false);
    }
  };

  const stopScanner = async (instance = html5QrCodeInstance) => {
    if (instance && instance.isScanning) {
      try {
        await instance.stop();
      } catch (err) {
        console.error("Lỗi khi dừng camera:", err);
      }
    }
    setCameraActive(false);
    setHtml5QrCodeInstance(null);
  };

  const handleScanSuccess = async (decodedText, scannerInstance) => {
    await stopScanner(scannerInstance);
    setOpenScanDialog(false);
    
    try {
      const url = new URL(decodedText);
      const pathname = url.pathname;
      const match = pathname.match(/\/trace\/(\d+)/);
      if (match && match[1]) {
        const batchId = match[1];
        navigate(`/trace/${batchId}`);
      } else {
        alert("Định dạng mã QR không phải liên kết truy xuất nguồn gốc FruitChain.");
      }
    } catch (err) {
      // Fallback if not URL: check if it's a numeric ID
      if (/^\d+$/.test(decodedText.trim())) {
        navigate(`/trace/${decodedText.trim()}`);
      } else {
        alert("Nội dung QR không hợp lệ: " + decodedText);
      }
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setScanError('');
    
    const html5QrCode = new Html5Qrcode("qr-reader-container-hidden");
    try {
      const decodedText = await html5QrCode.scanFile(file, true);
      handleScanSuccess(decodedText, html5QrCode);
    } catch (err) {
      console.error(err);
      setScanError("Không tìm thấy mã QR nào trong tệp ảnh này. Vui lòng thử lại với ảnh rõ hơn.");
    }
  };

  useEffect(() => {
    if (openScanDialog && scanTab === 0) {
      const timer = setTimeout(() => {
        startScanner();
      }, 300);
      return () => {
        clearTimeout(timer);
      };
    } else {
      stopScanner();
    }
  }, [openScanDialog, scanTab]);

  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, []);

  const steps = [
    {
      label: 'Nông dân (Farmer) - Gieo trồng & Chăm sóc',
      description: 'Lô hàng được tạo mới bởi nông dân với mã duy nhất (ví dụ: LOT-20260711-X4K2). Nông dân ghi nhận nhật ký bón phân, tưới nước đầy đủ lên hệ thống.',
      icon: <Agriculture color="primary" fontSize="large" />,
      chip: <Chip label="Bước 1: Khởi tạo" color="primary" size="small" variant="outlined" />
    },
    {
      label: 'Hợp tác xã (Cooperative) - Kiểm định chất lượng',
      description: 'Chuyên gia của Hợp tác xã thực hiện lấy mẫu kiểm định. Nếu đạt các chỉ tiêu an toàn thực phẩm, phiếu kiểm định sẽ được phê duyệt (Approved), sẵn sàng cho việc phân phối.',
      icon: <VerifiedUser color="success" fontSize="large" />,
      chip: <Chip label="Bước 2: Phê duyệt" color="success" size="small" variant="outlined" />
    },
    {
      label: 'Doanh nghiệp (Enterprise) - Đóng gói & Sinh mã QR',
      description: 'Doanh nghiệp tiếp nhận lô hàng, đóng gói, sinh mã QR truy xuất và xuất bản dữ liệu mã hóa lên Blockchain Sepolia Testnet.',
      icon: <QrCode color="secondary" fontSize="large" />,
      chip: <Chip label="Bước 3: Blockchain hóa" color="secondary" size="small" variant="outlined" />
    },
    {
      label: 'Người tiêu dùng (Consumer) - Quét mã & Hỏi AI Agent',
      description: 'Người tiêu dùng chỉ cần quét mã QR để xem toàn bộ hành trình lịch sử, đồng thời có thể đặt câu hỏi trực tiếp cho AI Agent để hiểu rõ quy trình canh tác.',
      icon: <SmartToy sx={{ color: '#e040fb' }} fontSize="large" />,
      chip: <Chip label="Bước 4: Minh bạch" sx={{ borderColor: '#e040fb', color: '#e040fb' }} size="small" variant="outlined" />
    },
  ];

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        
        {/* Navigation Bar */}
        <AppBar position="static" elevation={0} sx={{ background: 'transparent', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <Container maxWidth="lg">
            <Toolbar sx={{ justifycontent: 'space-between', py: 1 }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ flexGrow: 1 }}>
                <AccountTree sx={{ color: '#00b0ff', fontSize: 28 }} />
                <Typography variant="h6" component="div" sx={{ fontWeight: 800, letterSpacing: '0.05em', color: '#f8fafc' }}>
                  FRUIT<span style={{ color: '#00b0ff' }}>CHAIN</span>
                </Typography>
              </Stack>
              <Stack direction="row" spacing={3} sx={{ display: { xs: 'none', md: 'flex' }, mr: 4 }}>
                <Button color="inherit" href="#features">Quy trình</Button>
                <Button color="inherit" href="#demo">Trải nghiệm demo</Button>
                <Button color="inherit" href="#architecture">Kiến trúc</Button>
              </Stack>
              <Stack direction="row" spacing={2}>
                <Button 
                  variant="outlined" 
                  color="secondary" 
                  startIcon={<QrCode />}
                  onClick={() => setOpenScanDialog(true)}
                  sx={{ borderRadius: 2 }}
                >
                  Quét Tem QR
                </Button>
                <Button 
                  variant="contained" 
                  color="secondary" 
                  endIcon={<ArrowForward />}
                  onClick={() => navigate('/login')}
                  sx={{ borderRadius: 2 }}
                >
                  Đăng nhập Portal
                </Button>
              </Stack>
            </Toolbar>
          </Container>
        </AppBar>

        {/* Hero Section */}
        <Box sx={{
          pt: 12, pb: 8,
          background: 'radial-gradient(circle at 50% -20%, rgba(0, 176, 255, 0.15) 0%, rgba(10, 25, 47, 0) 60%)',
          textAlign: 'center'
        }}>
          <Container maxWidth="md">
            <Chip 
              icon={<VerifiedUser style={{ color: '#00b0ff' }} />} 
              label="Ứng dụng Blockchain & Trí tuệ nhân tạo (AI)" 
              sx={{ mb: 3, bgcolor: 'rgba(0, 176, 255, 0.1)', color: '#00b0ff', fontWeight: 600, border: '1px solid rgba(0,176,255,0.2)' }}
            />
            <Typography variant="h1" gutterBottom sx={{ lineHeight: 1.15 }}>
              Minh Bạch Nguồn Gốc<br />
              <span style={{ background: 'linear-gradient(90deg, #4caf50, #00b0ff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Hoa Quả Sạch Với Blockchain
              </span>
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ mt: 3, mb: 4, fontWeight: 400, maxWidth: '650px', mx: 'auto' }}>
              Giải pháp truy xuất nguồn gốc nông sản toàn diện từ trang trại đến bàn ăn. Bảo chứng niềm tin người tiêu dùng thông qua hợp đồng thông minh Blockchain và hỗ trợ AI giải đáp thắc mắc.
            </Typography>
            <Stack direction="row" spacing={2} justifyContent="center">
              <Button 
                variant="contained" 
                size="large" 
                color="secondary" 
                startIcon={<QrCode />} 
                onClick={() => setOpenScanDialog(true)}
              >
                Quét tem QR Code
              </Button>
              <Button 
                variant="outlined" 
                size="large" 
                color="primary" 
                startIcon={<Timeline />} 
                href="#demo"
              >
                Trải nghiệm Timeline
              </Button>
              <Button 
                variant="outlined" 
                size="large" 
                color="inherit" 
                startIcon={<SmartToy />} 
                href="#demo"
                sx={{ color: 'text.secondary', borderColor: 'rgba(255,255,255,0.1)' }}
              >
                Hỏi đáp AI Agent
              </Button>
            </Stack>
          </Container>
        </Box>

        {/* Core Features */}
        <Container id="features" maxWidth="lg" sx={{ py: 8 }}>
          <Box sx={{ textAlign: 'center', mb: 6 }}>
            <Typography variant="h2" gutterBottom>Mô hình Nghiệp vụ 4 Bên</Typography>
            <Typography variant="body1" color="text.secondary" sx={{ maxWidth: '600px', mx: 'auto' }}>
              Hệ thống liên kết chặt chẽ 4 tác nhân chính trong chuỗi cung ứng nông sản sạch.
            </Typography>
          </Box>
          <Grid container spacing={4}>
            {steps.map((step, idx) => (
              <Grid item xs={12} sm={6} md={3} key={idx}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box sx={{ mb: 2 }}>{step.icon}</Box>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 700 }}>
                      {step.label.split(' - ')[0]}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {step.description}
                    </Typography>
                  </CardContent>
                  <Box sx={{ px: 2, pb: 2 }}>
                    {step.chip}
                  </Box>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>

        {/* Interactive Timeline Demo */}
        <Box id="demo" sx={{ bgcolor: 'rgba(17, 34, 64, 0.5)', py: 8, borderTop: '1px solid rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
          <Container maxWidth="md">
            <Box sx={{ textAlign: 'center', mb: 6 }}>
              <Typography variant="h2" gutterBottom>Hành Trình Lô Hàng Thực Tế</Typography>
              <Typography variant="body1" color="text.secondary">
                Click vào từng bước dưới đây để xem cách dữ liệu được lưu trữ, kiểm định và bảo chứng.
              </Typography>
            </Box>

            <Paper elevation={0} sx={{ p: 4, bgcolor: '#112240', borderRadius: 4 }}>
              <Stepper activeStep={activeStep} orientation="vertical">
                {steps.map((step, index) => (
                  <Step key={index}>
                    <StepLabel 
                      onClick={() => setActiveStep(index)}
                      style={{ cursor: 'pointer' }}
                      icon={
                        <Box sx={{
                          width: 32, height: 32, borderRadius: '50%',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          bgcolor: activeStep === index ? 'primary.main' : 'rgba(255,255,255,0.1)',
                          color: '#fff', fontWeight: 'bold'
                        }}>
                          {index + 1}
                        </Box>
                      }
                    >
                      <Typography variant="subtitle1" sx={{ fontWeight: activeStep === index ? 700 : 500, color: activeStep === index ? '#f8fafc' : '#94a3b8' }}>
                        {step.label}
                      </Typography>
                    </StepLabel>
                    <StepContent>
                      <Box sx={{ pl: 1, py: 2 }}>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2, lineHeight: 1.6 }}>
                          {step.description}
                        </Typography>
                        {index === 0 && (
                          <Paper sx={{ p: 2, bgcolor: 'rgba(0,0,0,0.2)', fontFamily: 'monospace', fontSize: '0.8rem', color: '#4caf50' }}>
                            {"{\n  \"BatchCode\": \"LOT-20260711-X4K2\",\n  \"Fruit\": \"Xoài Cát Hòa Lộc\",\n  \"Quantity\": 500,\n  \"Unit\": \"Kg\",\n  \"Status\": \"Pending\"\n}"}
                          </Paper>
                        )}
                        {index === 1 && (
                          <Paper sx={{ p: 2, bgcolor: 'rgba(0,0,0,0.2)', fontFamily: 'monospace', fontSize: '0.8rem', color: '#81c784' }}>
                            {"{\n  \"Inspector\": \"Nguyễn Văn A (HTX Hòa Lộc)\",\n  \"Result\": \"Approved\",\n  \"Notes\": \"Đạt chuẩn VietGAP, dư lượng thuốc BVTV bằng 0\"\n}"}
                          </Paper>
                        )}
                        {index === 2 && (
                          <Paper sx={{ p: 2, bgcolor: 'rgba(0,0,0,0.2)', fontFamily: 'monospace', fontSize: '0.8rem', color: '#00b0ff' }}>
                            {"{\n  \"TxHash\": \"0x8f2a1b9c8d...\",\n  \"Contract\": \"0x5FbDB2315678...\",\n  \"IPFS_Hash\": \"QmYwAPzwh35...\",\n  \"QRCodeUrl\": \"https://api.qrserver.com/...\"\n}"}
                          </Paper>
                        )}
                        {index === 3 && (
                          <Box sx={{ borderLeft: '3px solid #e040fb', pl: 2, py: 1, bgcolor: 'rgba(224, 64, 251, 0.05)', borderRadius: 1 }}>
                            <Typography variant="body2" sx={{ fontStyle: 'italic', color: '#e040fb' }}>
                              🤖 <b>Hỏi AI:</b> "Xoài này được thu hoạch ngày nào và có được lưu trên Blockchain không?"
                            </Typography>
                            <Typography variant="body2" sx={{ mt: 1, color: '#f8fafc' }}>
                              👉 <b>AI Agent trả lời:</b> "Lô xoài này được thu hoạch ngày 11/07/2026 tại Trang Trại Hòa Lộc và đã được ghi nhận thành công lên Blockchain Sepolia tại Block #492810."
                            </Typography>
                          </Box>
                        )}
                        <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
                          <Button 
                            variant="contained" 
                            size="small" 
                            color={index === 3 ? 'success' : 'primary'}
                            onClick={() => setActiveStep((prev) => (prev + 1) % 4)}
                          >
                            {index === 3 ? 'Xem lại từ đầu' : 'Bước tiếp theo'}
                          </Button>
                        </Stack>
                      </Box>
                    </StepContent>
                  </Step>
                ))}
              </Stepper>
            </Paper>
          </Container>
        </Box>

        {/* Technical Architecture */}
        <Container id="architecture" maxWidth="lg" sx={{ py: 8 }}>
          <Grid container spacing={6} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography variant="h2" gutterBottom>Kiến Trúc Công Nghệ Hiện Đại</Typography>
              <Typography variant="body1" color="text.secondary" paragraph>
                Chúng tôi kết hợp những công nghệ hàng đầu để xây dựng một hệ thống phân tán, có hiệu năng cao và bảo mật tuyệt đối.
              </Typography>
              <Stack spacing={2} sx={{ mt: 4 }}>
                <Stack direction="row" spacing={2} alignItems="center">
                  <Storage sx={{ color: '#4caf50' }} />
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>ASP.NET Core Web API & SQL Server</Typography>
                    <Typography variant="body2" color="text.secondary">Lưu trữ chi tiết toàn bộ nhật ký canh tác và thông tin kiểm định.</Typography>
                  </Box>
                </Stack>
                <Stack direction="row" spacing={2} alignItems="center">
                  <VerifiedUser sx={{ color: '#00b0ff' }} />
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Blockchain Ethereum (Solidity + Hardhat)</Typography>
                    <Typography variant="body2" color="text.secondary">Lưu trữ hash mật mã của lô hàng để chống làm giả, bảo đảm tính bất biến.</Typography>
                  </Box>
                </Stack>
                <Stack direction="row" spacing={2} alignItems="center">
                  <SmartToy sx={{ color: '#e040fb' }} />
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>AI Agent (OpenAI API)</Typography>
                    <Typography variant="body2" color="text.secondary">Trợ lý hỗ trợ người tiêu dùng hỏi đáp nguồn gốc hoa quả thông qua ngôn ngữ tự nhiên.</Typography>
                  </Box>
                </Stack>
              </Stack>
            </Grid>
            <Grid item xs={12} md={6}>
              <Paper elevation={0} sx={{ p: 4, bgcolor: '#112240', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: 6 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Info color="primary" /> Thông tin Đồ án
                </Typography>
                <Divider sx={{ my: 2, bgcolor: 'rgba(255,255,255,0.1)' }} />
                <Typography variant="body2" paragraph color="text.secondary">
                  <b>Đề tài:</b> Xây dựng nền tảng truy xuất nguồn gốc hoa quả sạch ứng dụng Blockchain kết hợp AI Agent hỗ trợ trả lời câu hỏi của người dùng.
                </Typography>
                <Typography variant="body2" paragraph color="text.secondary">
                  <b>Công nghệ chính:</b> React 18, Material UI 5, .NET 8, Entity Framework Core, Solidity Smart Contract, OpenAI Assistants.
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  <b>Mục tiêu:</b> Mang lại sự minh bạch tối đa cho chuỗi giá trị nông sản chất lượng cao tại Việt Nam.
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        </Container>

        {/* Footer */}
        <Box sx={{ mt: 'auto', py: 4, borderTop: '1px solid rgba(255,255,255,0.05)', bgcolor: '#0b172a', textAlign: 'center' }}>
          <Container maxWidth="lg">
            <Typography variant="body2" color="text.secondary">
              © {new Date().getFullYear()} FruitChain Platform. Đồ án Tốt nghiệp chuyên ngành Công nghệ Thông tin.
            </Typography>
          </Container>
        </Box>

        {/* QR Code Scanner Dialog */}
        <Dialog
          open={openScanDialog}
          onClose={() => setOpenScanDialog(false)}
          fullWidth
          maxWidth="xs"
          PaperProps={{
            sx: { bgcolor: '#112240', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 4 }
          }}
        >
          <DialogTitle sx={{ borderBottom: '1px solid rgba(255,255,255,0.05)', pb: 2, textAlign: 'center', position: 'relative' }}>
            <Typography variant="h6" sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
              <QrCode color="secondary" /> Quét Tem Truy Xuất
            </Typography>
            <IconButton
              onClick={() => setOpenScanDialog(false)}
              sx={{ position: 'absolute', right: 8, top: 8, color: 'text.secondary' }}
            >
              <Close />
            </IconButton>
          </DialogTitle>
          
          <DialogContent sx={{ py: 3, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Tabs 
              value={scanTab} 
              onChange={(e, val) => setScanTab(val)} 
              textColor="secondary"
              indicatorColor="secondary"
              sx={{ mb: 3, borderBottom: '1px solid rgba(255,255,255,0.05)', width: '100%' }}
              variant="fullWidth"
            >
              <Tab label="Sử dụng Camera" icon={<PhotoCamera />} iconPosition="start" sx={{ textTransform: 'none', fontWeight: 600 }} />
              <Tab label="Tải ảnh mã QR" icon={<CloudUpload />} iconPosition="start" sx={{ textTransform: 'none', fontWeight: 600 }} />
            </Tabs>

            {scanError && (
              <Alert severity="error" sx={{ mb: 2, width: '100%', borderRadius: 2 }}>
                {scanError}
              </Alert>
            )}

            {scanTab === 0 ? (
              // Camera scanning tab
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
                <Box sx={{ 
                  position: 'relative', 
                  width: '100%', 
                  maxWidth: 280, 
                  height: 280, 
                  borderRadius: 3, 
                  overflow: 'hidden', 
                  bgcolor: '#070f1e',
                  border: '2px solid rgba(0, 176, 255, 0.3)',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
                  mb: 2,
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center'
                }}>
                  {/* The camera feed container */}
                  <Box id="qr-reader-container" sx={{ width: '100%', height: '100%', '& video': { width: '100% !important', height: '100% !important', objectFit: 'cover' } }} />
                  
                  {cameraActive && (
                    // Scanning laser animation line
                    <Box sx={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      height: '3px',
                      background: '#00b0ff',
                      boxShadow: '0 0 10px #00b0ff, 0 0 20px #00b0ff',
                      animation: 'scanAnimation 2s linear infinite',
                      zIndex: 10,
                      '@keyframes scanAnimation': {
                        '0%': { top: '10%' },
                        '50%': { top: '90%' },
                        '100%': { top: '10%' }
                      }
                    }} />
                  )}
                  
                  {!cameraActive && !scanError && (
                    <CircularProgress size={40} color="secondary" />
                  )}
                </Box>
                <Typography variant="caption" color="text.secondary" align="center" sx={{ px: 2 }}>
                  Đặt tem QR Code chứa thông tin trái cây trước camera của bạn để tự động quét.
                </Typography>
              </Box>
            ) : (
              // Image upload tab
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
                <Paper
                  component="label"
                  variant="outlined"
                  sx={{
                    width: '100%',
                    py: 5,
                    px: 3,
                    borderRadius: 3,
                    borderStyle: 'dashed',
                    borderColor: 'rgba(255,255,255,0.15)',
                    bgcolor: 'rgba(255,255,255,0.01)',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 1.5,
                    transition: 'all 0.2s',
                    '&:hover': {
                      borderColor: 'secondary.main',
                      bgcolor: 'rgba(0,176,255,0.02)'
                    }
                  }}
                >
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handleFileChange}
                  />
                  <CloudUpload color="secondary" sx={{ fontSize: 45 }} />
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    Chọn hoặc Kéo thả ảnh tem QR vào đây
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Hỗ trợ tệp PNG, JPG, JPEG hoặc ảnh chụp màn hình
                  </Typography>
                </Paper>
              </Box>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 2, borderTop: '1px solid rgba(255,255,255,0.05)', justifyContent: 'center' }}>
            <Button onClick={() => setOpenScanDialog(false)} color="inherit" sx={{ color: 'text.secondary' }}>
              Hủy bỏ
            </Button>
          </DialogActions>
        </Dialog>

        {/* Hidden scan div required by html5-qrcode for file scanning */}
        <div id="qr-reader-container-hidden" style={{ display: 'none' }} />

      </Box>
    </ThemeProvider>
  );
}

export default Landing;
