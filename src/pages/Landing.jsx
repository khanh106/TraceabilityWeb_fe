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
  Close,
  LocalShipping,
  Assessment,
  CheckCircle,
  Storefront,
  Home,
  Room,
  Inventory,
  BarChart,
  Settings,
  SupportAgent
} from '@mui/icons-material';
import { Html5Qrcode } from 'html5-qrcode';

// Define a premium modern theme
const theme = createTheme({
  palette: {
    mode: 'light', // Organic light theme
    primary: {
      main: '#2e7d32', // Deep green for nature/agriculture
      light: '#60ad5e',
      dark: '#005005',
    },
    secondary: {
      main: '#ff9800', // Warm orange accent
      light: '#ffc947',
      dark: '#c66900',
    },
    background: {
      default: '#fcfdf9', // Warm off-white
      paper: '#ffffff',
    },
    text: {
      primary: '#1e293b', // Dark Slate
      secondary: '#64748b', // Medium Slate
    },
  },
  typography: {
    fontFamily: '"Lexend", "Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontFamily: "'Lexend', 'Inter', sans-serif",
      fontWeight: 800,
      fontSize: '3.5rem',
      letterSpacing: '-0.02em',
      color: '#1b5e20', // Forest green
    },
    h2: {
      fontFamily: "'Lexend', 'Inter', sans-serif",
      fontWeight: 700,
      fontSize: '2.25rem',
      letterSpacing: '-0.01em',
      color: '#1b5e20',
    },
    h5: {
      fontFamily: "'Lexend', 'Inter', sans-serif",
      fontWeight: 600,
      color: '#1b5e20',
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
            boxShadow: '0 4px 20px rgba(46, 125, 50, 0.2)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          border: '1px solid rgba(46, 125, 50, 0.08)',
          background: '#ffffff',
          boxShadow: '0 10px 30px -15px rgba(0, 0, 0, 0.06)',
          transition: 'all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)',
          '&:hover': {
            transform: 'translateY(-4px)',
            borderColor: 'rgba(46, 125, 50, 0.25)',
            boxShadow: '0 20px 40px -15px rgba(46, 125, 50, 0.12)',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          background: '#ffffff',
          border: '1px solid rgba(46, 125, 50, 0.08)',
          boxShadow: '0 10px 30px -15px rgba(0, 0, 0, 0.05)',
        }
      }
    }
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
      stepLabel: 'Bước 1',
      label: 'NÔNG DÂN',
      description: 'Đăng ký trang trại, cập nhật nhật ký canh tác và nguồn gốc giống.',
      icon: <Agriculture sx={{ fontSize: 24, color: '#e65100' }} />,
      image: '/feature_farmer.png',
      badgeBg: 'rgba(255, 224, 178, 0.7)',
      badgeColor: '#e65100'
    },
    {
      stepLabel: 'Bước 2',
      label: 'HỢP TÁC XÃ',
      description: 'Quản lý thu mua, kiểm soát chất lượng sơ bộ và đóng gói đạt chuẩn.',
      icon: <Storefront sx={{ fontSize: 24, color: '#1b5e20' }} />,
      image: '/feature_cooperative.png',
      badgeBg: 'rgba(200, 230, 201, 0.7)',
      badgeColor: '#1b5e20'
    },
    {
      stepLabel: 'Bước 3',
      label: 'DOANH NGHIỆP',
      description: 'Xử lý logistic, vận chuyển lạnh, và phân phối đến các điểm bán.',
      icon: <LocalShipping sx={{ fontSize: 24, color: '#e65100' }} />,
      image: '/feature_enterprise.png',
      badgeBg: 'rgba(255, 224, 178, 0.7)',
      badgeColor: '#e65100'
    },
    {
      stepLabel: 'Bước 4',
      label: 'NGƯỜI TIÊU DÙNG',
      description: 'Quét mã QR để truy xuất toàn bộ hành trình, xác minh chất lượng sản phẩm.',
      icon: <QrCode sx={{ fontSize: 24, color: '#1b5e20' }} />,
      image: '/feature_consumer.png',
      badgeBg: 'rgba(200, 230, 201, 0.7)',
      badgeColor: '#1b5e20'
    },
  ];

  const timelineSteps = [
    {
      label: 'Bước 1: Nông trại - Gieo trồng & Canh tác',
      description: 'Nông dân khởi tạo lô quả sạch trên hệ thống, bắt đầu ghi chép nhật ký canh tác (giống cây, ngày trồng, nhật ký bón phân hữu cơ và tưới tiêu sinh học) bảo đảm nguồn gốc nông sản an toàn từ ban đầu.',
      icon: <Agriculture sx={{ color: '#2e7d32', fontSize: 24 }} />,
      code: "{\n  \"BatchCode\": \"LOT-20261010-F8K2\",\n  \"Farm\": \"Trang Trại Xoài Cát Hòa Lộc\",\n  \"Farmer\": \"Nguyễn Văn Ruộng\",\n  \"Cultivation\": {\n    \"SeedSource\": \"Giống ghép đầu dòng HTX\",\n    \"PlantingDate\": \"2026-04-10\",\n    \"Watering\": \"Hệ thống nhỏ giọt tự động\"\n  }\n}"
    },
    {
      label: 'Bước 2: Nhà vườn - Thu hoạch nông sản',
      description: 'Đến kỳ thu hoạch, nông dân tiến hành hái quả và ghi nhận nhật ký thu hoạch (thời gian, sản lượng, tình trạng trái cây chín đạt chuẩn ngọt) trước khi đưa về nơi tập kết chế biến.',
      icon: <LocalShipping sx={{ color: '#2e7d32', fontSize: 24 }} />,
      code: "{\n  \"Activity\": \"Harvesting\",\n  \"Quantity\": 1500,\n  \"Unit\": \"Kg\",\n  \"HarvestDate\": \"2026-10-12\",\n  \"QualityStatus\": \"Vỏ vàng sáng, trái căng mịn, độ ngọt Brix 14%\"\n}"
    },
    {
      label: 'Bước 3: Chế biến - Phân loại & Rửa sạch',
      description: 'Trái cây được đưa về nhà xưởng HTX rửa sạch qua bể nước ozone diệt khuẩn, sau đó phân loại kích cỡ đồng đều bằng dây chuyền để đạt tiêu chuẩn đóng gói chất lượng cao.',
      icon: <Assessment sx={{ color: '#2e7d32', fontSize: 24 }} />,
      code: "{\n  \"Processor\": \"Nhà xưởng Sơ chế Hòa Lộc\",\n  \"SortingMethod\": \"Dây chuyền cơ học tự động\",\n  \"Grade\": \"Loại 1 (Trọng lượng trung bình > 450g/quả)\",\n  \"Treatment\": \"Rửa sạch bằng nước Ozone khử khuẩn\"\n}"
    },
    {
      label: 'Bước 4: Kiểm định - Đạt chứng nhận VietGAP',
      description: 'Chuyên gia HTX lấy mẫu ngẫu nhiên kiểm nghiệm các chỉ tiêu an toàn sinh học. Phiếu kiểm định chất lượng được duyệt hoạt động, sẵn sàng phục vụ doanh nghiệp thu mua.',
      icon: <CheckCircle sx={{ color: '#ff9800', fontSize: 24 }} />,
      code: "{\n  \"Inspector\": \"Lê Văn Kiểm (Chuyên viên HTX)\",\n  \"InspectionDate\": \"2026-10-14\",\n  \"Result\": \"Approved (Đạt chuẩn)\",\n  \"Certificate\": \"VietGAP số 4928/G-CNKT\",\n  \"PesticideResidue\": \"0.0% (Không phát hiện)\"\n}"
    },
    {
      label: 'Bước 5: Vận chuyển - Vận tải & Logistics lạnh',
      description: 'Doanh nghiệp vận chuyển lô hàng bằng xe container đông lạnh chuyên dụng giữ nhiệt độ ổn định ở 8.5°C giúp bảo quản độ tươi ngon tuyệt đối trong suốt chặng đường logistics về điểm bán.',
      icon: <LocalShipping sx={{ color: '#ff9800', fontSize: 24 }} />,
      code: "{\n  \"LogisticsCompany\": \"Vận tải Lạnh Mekong Express\",\n  \"ContainerTemp\": \"8.5°C\",\n  \"ShipmentDate\": \"2026-10-15\",\n  \"Destination\": \"Hệ thống Siêu thị đối tác toàn quốc\"\n}"
    },
    {
      label: 'Bước 6: Điểm bán - Cửa hàng & Kích hoạt Blockchain',
      description: 'Doanh nghiệp tiếp nhận lô hàng tại siêu thị, dán tem QR Code truy xuất, ký xuất bản dữ liệu mã hóa lên Blockchain Sepolia để chống làm giả, bảo đảm minh bạch tuyệt đối.',
      icon: <Storefront sx={{ color: '#ff9800', fontSize: 24 }} />,
      code: "{\n  \"Retailer\": \"Hệ thống Siêu thị FruitStore - Chi nhánh 1\",\n  \"ActivationDate\": \"2026-10-16\",\n  \"BlockchainTx\": \"0x8f2a1b9c8d7e6f5a4b3c2d1e0f9a8b7c6d5e4f3a2b1c0d\",\n  \"Contract\": \"0x5FbDB2315678afecb367f032d93F642f64180aa3\",\n  \"IPFS_Hash\": \"QmYwAPzwh356485a3c2d1e0f...\"\n}"
    }
  ];

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        backgroundImage: "linear-gradient(rgba(254, 252, 245, 0.85), rgba(254, 252, 245, 0.85)), url('/hero_background.png')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }}>

        {/* Navigation Bar */}
        <AppBar position="static" elevation={0} sx={{ background: 'transparent', py: 1 }}>
          <Container maxWidth="lg">
            <Toolbar sx={{ justifyContent: 'space-between' }}>
              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                sx={{ flexGrow: 1, cursor: 'pointer' }}
                onClick={() => navigate('/')}
              >
                <Box
                  component="img"
                  src="/logo.png"
                  alt="FruitChain Logo"
                  sx={{
                    height: { xs: 38, sm: 48, md: 54 },
                    width: 'auto',
                    objectFit: 'contain'
                  }}
                />
              </Stack>
              <Stack direction="row" spacing={4} sx={{ display: { xs: 'none', md: 'flex' }, mr: 4 }}>
                <Button color="inherit" href="#features" sx={{ color: 'text.primary', fontWeight: 700, '&:hover': { color: 'primary.main' } }}>Quy trình</Button>
                <Button color="inherit" href="#demo" sx={{ color: 'text.primary', fontWeight: 700, '&:hover': { color: 'primary.main' } }}>Trải nghiệm demo</Button>
                <Button color="inherit" href="#architecture" sx={{ color: 'text.primary', fontWeight: 700, '&:hover': { color: 'primary.main' } }}>Kiến trúc</Button>
              </Stack>
              <Stack direction="row" spacing={2.5} alignItems="center">
                <Button
                  variant="contained"
                  onClick={() => setOpenScanDialog(true)}
                  sx={{
                    borderRadius: 5,
                    bgcolor: '#ff9800',
                    color: '#fff',
                    px: 3,
                    py: 1,
                    fontWeight: 700,
                    boxShadow: '0 4px 14px rgba(255, 152, 0, 0.4)',
                    '&:hover': {
                      bgcolor: '#f57c00',
                      transform: 'translateY(-2px)',
                      boxShadow: '0 6px 20px rgba(255, 152, 0, 0.6)'
                    }
                  }}
                  startIcon={<QrCode />}
                >
                  Quét Tem QR
                </Button>
                <Button
                  variant="text"
                  onClick={() => navigate('/login')}
                  sx={{
                    color: 'text.primary',
                    fontWeight: 700,
                    fontSize: '1rem',
                    '&:hover': {
                      color: 'primary.main',
                      background: 'transparent',
                      transform: 'translateY(-1px)'
                    }
                  }}
                >
                  Đăng nhập
                </Button>
              </Stack>
            </Toolbar>
          </Container>
        </AppBar>

        {/* Hero Section */}
        <Box sx={{
          pt: { xs: 6, md: 8 },
          pb: { xs: 8, md: 10 },
          background: 'transparent',
          position: 'relative',
          overflow: 'visible',
          zIndex: 2
        }}>
          {/* Background Dotted Grids */}
          <Box sx={{
            position: 'absolute',
            left: '3%',
            top: '20%',
            width: '180px',
            height: '260px',
            backgroundImage: 'radial-gradient(rgba(46, 125, 50, 0.15) 1.5px, transparent 1.5px)',
            backgroundSize: '18px 18px',
            zIndex: 1,
            display: { xs: 'none', md: 'block' }
          }} />
          <Box sx={{
            position: 'absolute',
            right: '3%',
            top: '25%',
            width: '180px',
            height: '260px',
            backgroundImage: 'radial-gradient(rgba(46, 125, 50, 0.15) 1.5px, transparent 1.5px)',
            backgroundSize: '18px 18px',
            zIndex: 1,
            display: { xs: 'none', md: 'block' }
          }} />

          {/* Organic Background Blobs */}
          {/* Top-Left Blurred Green Blob */}
          <Box sx={{
            position: 'absolute',
            left: '-10%',
            top: '-10%',
            width: '450px',
            height: '450px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(200, 230, 201, 0.35) 0%, rgba(200, 230, 201, 0) 70%)',
            filter: 'blur(50px)',
            zIndex: 1,
            pointerEvents: 'none'
          }} />
          {/* Top-Right Blurred Warm Blob */}
          <Box sx={{
            position: 'absolute',
            right: '-10%',
            top: '-5%',
            width: '500px',
            height: '500px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255, 224, 178, 0.4) 0%, rgba(255, 224, 178, 0) 70%)',
            filter: 'blur(60px)',
            zIndex: 1,
            pointerEvents: 'none'
          }} />
          {/* Bottom-Left Blurred Orange Blob */}
          <Box sx={{
            position: 'absolute',
            left: '-5%',
            bottom: '5%',
            width: '400px',
            height: '400px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255, 224, 178, 0.35) 0%, rgba(255, 224, 178, 0) 70%)',
            filter: 'blur(50px)',
            zIndex: 1,
            pointerEvents: 'none'
          }} />
          {/* Bottom-Right Blurred Green Blob */}
          <Box sx={{
            position: 'absolute',
            right: '2%',
            bottom: '-10%',
            width: '350px',
            height: '350px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(200, 230, 201, 0.4) 0%, rgba(200, 230, 201, 0) 70%)',
            filter: 'blur(40px)',
            zIndex: 1,
            pointerEvents: 'none'
          }} />

          {/* Curved Ring Visual Details in Corners */}
          {/* Top Right Orange Circle/Leaf Vector Shape */}
          <Box sx={{
            position: 'absolute',
            right: 0,
            top: '8%',
            width: 140,
            height: 280,
            border: '2px solid rgba(255, 152, 0, 0.08)',
            borderRight: 'none',
            borderRadius: '140px 0 0 140px',
            zIndex: 1,
            display: { xs: 'none', md: 'block' }
          }} />
          {/* Bottom Left Green Circle Vector Shape */}
          <Box sx={{
            position: 'absolute',
            left: '-50px',
            bottom: '15%',
            width: 220,
            height: 220,
            border: '2.5px solid rgba(76, 175, 80, 0.06)',
            borderRadius: '50%',
            zIndex: 1,
            display: { xs: 'none', md: 'block' }
          }} />

          {/* Floating Leaf 1 */}
          <Box sx={{
            position: 'absolute',
            left: '3%',
            top: '15%',
            width: 32,
            height: 16,
            bgcolor: '#81c784',
            borderRadius: '16px 0 16px 0',
            transform: 'rotate(-45deg)',
            zIndex: 1,
            animation: 'swayAnimation 6s ease-in-out infinite',
            '@keyframes swayAnimation': {
              '0%': { transform: 'rotate(-45deg) translateY(0px)' },
              '50%': { transform: 'rotate(-35deg) translateY(-8px)' },
              '100%': { transform: 'rotate(-45deg) translateY(0px)' }
            }
          }} />
          {/* Floating Leaf 2 */}
          <Box sx={{
            position: 'absolute',
            right: '4%',
            top: '8%',
            width: 38,
            height: 19,
            bgcolor: '#66bb6a',
            borderRadius: '19px 0 19px 0',
            transform: 'rotate(25deg)',
            zIndex: 1,
            animation: 'swayAnimation2 7s ease-in-out infinite',
            '@keyframes swayAnimation2': {
              '0%': { transform: 'rotate(25deg) translateY(0px)' },
              '50%': { transform: 'rotate(35deg) translateY(6px)' },
              '100%': { transform: 'rotate(25deg) translateY(0px)' }
            }
          }} />

          {/* Floating 3D Orange 1 (Bottom Left) */}
          <Box
            component="img"
            src="/floating_orange.png"
            alt="Quả cam tươi 3D"
            sx={{
              position: 'absolute',
              left: { xs: '-30px', sm: '2%', md: '5%' },
              bottom: '10%',
              width: { xs: 90, sm: 120, md: 160 },
              height: 'auto',
              zIndex: 5,
              filter: 'drop-shadow(0 15px 30px rgba(245, 124, 0, 0.25))',
              animation: 'floatAnimation 5s ease-in-out infinite',
              '@keyframes floatAnimation': {
                '0%': { transform: 'translateY(0px) rotate(0deg)' },
                '50%': { transform: 'translateY(-15px) rotate(5deg)' },
                '100%': { transform: 'translateY(0px) rotate(0deg)' }
              }
            }}
          />

          {/* Floating 3D Orange Slice (Top Right) */}
          <Box
            component="img"
            src="/orange_slice.png"
            alt="Lát cam 3D"
            sx={{
              position: 'absolute',
              right: { xs: '-20px', sm: '3%', md: '6%' },
              top: '12%',
              width: { xs: 70, sm: 90, md: 120 },
              height: 'auto',
              zIndex: 5,
              filter: 'drop-shadow(0 10px 20px rgba(251, 140, 0, 0.2))',
              animation: 'floatAnimation2 6s ease-in-out infinite',
              '@keyframes floatAnimation2': {
                '0%': { transform: 'translateY(0px) rotate(0deg)' },
                '50%': { transform: 'translateY(12px) rotate(-10deg)' },
                '100%': { transform: 'translateY(0px) rotate(0deg)' }
              }
            }}
          />

          {/* Cute AI Bot Avatar (Bottom Right) */}
          <Box sx={{
            position: 'absolute',
            right: { xs: '15px', sm: '1%', md: '3%' },
            bottom: { xs: '-70px', sm: '-50px', md: '-30px' },
            zIndex: 10,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            animation: 'botFloat 4s ease-in-out infinite',
            '@keyframes botFloat': {
              '0%': { transform: 'translateY(0px)' },
              '50%': { transform: 'translateY(-10px)' },
              '100%': { transform: 'translateY(0px)' }
            }
          }}>
            {/* Speech Bubble */}
            <Box sx={{
              bgcolor: '#ffffff',
              color: '#2e7d32',
              px: 2.5,
              py: 1,
              borderRadius: 3.5,
              boxShadow: '0 8px 24px rgba(46, 125, 50, 0.12)',
              border: '1px solid rgba(46, 125, 50, 0.15)',
              fontSize: '0.85rem',
              fontWeight: 800,
              mb: 1.5,
              position: 'relative',
              '&::after': {
                content: '""',
                position: 'absolute',
                bottom: '-6px',
                right: '30px',
                borderWidth: '6px 6px 0',
                borderStyle: 'solid',
                borderColor: '#ffffff transparent',
                display: 'block',
                width: 0
              },
              '&::before': {
                content: '""',
                position: 'absolute',
                bottom: '-8px',
                right: '30px',
                borderWidth: '7px 7px 0',
                borderStyle: 'solid',
                borderColor: 'rgba(46, 125, 50, 0.15) transparent',
                display: 'block',
                width: 0,
                zIndex: -1
              }
            }}>
              Tôi có thể hỗ trợ gì cho bạn?
            </Box>

            {/* Bot PNG Image */}
            <Box
              component="img"
              src="/bot_avatar.png"
              alt="AI Trợ Lý 3D"
              sx={{
                width: { xs: 85, md: 110 },
                height: 'auto',
                filter: 'drop-shadow(0 12px 24px rgba(0, 0, 0, 0.08))'
              }}
            />
          </Box>

          <Container maxWidth="lg">
            {/* Header Titles with High Contrast */}
            <Box sx={{ textAlign: 'center', mb: 6 }}>
              <Typography variant="h1" gutterBottom sx={{
                lineHeight: 1.2,
                fontSize: { xs: '2.4rem', md: '3.6rem' },
                fontFamily: "'Lexend', sans-serif",
                fontWeight: 900,
                color: '#1b5e20'
              }}>
                FruitChain: Từ Trang Trại Đến Bàn Ăn.<br />
                <span style={{ color: '#d84315' }}>
                  Từng Loại Quả, Được Theo Dõi.
                </span>
              </Typography>
              <Typography variant="body1" sx={{
                mt: 2.5,
                fontWeight: 700,
                color: '#334155',
                fontSize: '1.15rem',
                maxWidth: '680px',
                mx: 'auto',
                lineHeight: 1.6
              }}>
                Cách mạng hóa sự minh bạch của nông sản tươi ngon bằng công nghệ blockchain.
              </Typography>
            </Box>

            {/* Mockup Dashboard Panel as Static Image */}
            <Box
              component="img"
              src="/dashboard_mockup.png"
              alt="FruitChain Dashboard Mockup"
              sx={{
                width: '100%',
                maxWidth: '1040px',
                mx: 'auto',
                display: 'block',
                height: 'auto',
                borderRadius: 5,
                boxShadow: '0 20px 50px rgba(46, 125, 50, 0.08)',
                zIndex: 2,
                position: 'relative'
              }}
            />

            {/* Dark green pill CTA button */}
            <Box sx={{ mt: 6, textAlign: 'center' }}>
              <Button
                variant="contained"
                size="large"
                href="#demo"
                sx={{
                  borderRadius: 5,
                  bgcolor: '#1b5e20',
                  color: '#ffffff',
                  px: 5,
                  py: 1.75,
                  fontWeight: 800,
                  fontSize: '1rem',
                  boxShadow: '0 6px 20px rgba(27, 94, 32, 0.25)',
                  '&:hover': {
                    bgcolor: '#0e3a0e',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 8px 25px rgba(27, 94, 32, 0.35)'
                  }
                }}
              >
                Xem Bản Đồ Nhà Vườn
              </Button>
            </Box>
          </Container>
        </Box>

        {/* Core Features */}
        <Container id="features" maxWidth="lg" sx={{ py: 10, position: 'relative' }}>
          {/* Subtle background decoration to match the hero section */}
          <Box sx={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            width: '600px',
            height: '600px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(200, 230, 201, 0.15) 0%, rgba(200, 230, 201, 0) 70%)',
            filter: 'blur(80px)',
            zIndex: 1,
            pointerEvents: 'none'
          }} />

          {/* Dotted grids on the sides to match the reference image */}
          <Box sx={{
            position: 'absolute',
            left: '-60px',
            top: '20%',
            width: '120px',
            height: '240px',
            backgroundImage: 'radial-gradient(rgba(46, 125, 50, 0.15) 1.5px, transparent 1.5px)',
            backgroundSize: '18px 18px',
            zIndex: 1,
            display: { xs: 'none', lg: 'block' }
          }} />
          <Box sx={{
            position: 'absolute',
            right: '-60px',
            bottom: '25%',
            width: '120px',
            height: '240px',
            backgroundImage: 'radial-gradient(rgba(46, 125, 50, 0.15) 1.5px, transparent 1.5px)',
            backgroundSize: '18px 18px',
            zIndex: 1,
            display: { xs: 'none', lg: 'block' }
          }} />

          <Box sx={{ textAlign: 'center', mb: 8, zIndex: 2, position: 'relative' }}>
            <Typography variant="h2" gutterBottom sx={{
              fontWeight: 900,
              fontSize: { xs: '2.2rem', md: '2.8rem' },
              color: '#1b5e20',
              fontFamily: "'Lexend', sans-serif"
            }}>
              Mô hình Nghiệp vụ 4 Bên
            </Typography>
            <Typography variant="body1" sx={{ color: '#000000', fontWeight: 800, maxWidth: '650px', mx: 'auto', fontSize: '1.05rem', lineHeight: 1.6 }}>
              Hệ sinh thái kết nối Farmer, Coop, Enterprise và Consumer qua Blockchain
            </Typography>
          </Box>

          <Box sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
            gap: 4,
            zIndex: 2,
            position: 'relative',
            mt: 4
          }}>
            {steps.map((step, idx) => (
              <Box 
                key={idx} 
                sx={{
                  height: 420,
                  position: 'relative',
                  borderRadius: '24px',
                  overflow: 'hidden',
                  background: idx % 2 === 0 
                    ? 'linear-gradient(135deg, rgba(255, 152, 0, 0.08) 0%, rgba(255, 255, 255, 0.95) 100%)' 
                    : 'linear-gradient(135deg, rgba(76, 175, 80, 0.08) 0%, rgba(255, 255, 255, 0.95) 100%)',
                  border: '1px solid rgba(255, 255, 255, 0.8)',
                  boxShadow: '0 12px 30px rgba(0, 0, 0, 0.04)',
                  transition: 'all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1)',
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: '0 24px 50px rgba(46, 125, 50, 0.1)',
                    '& .mockup-browser': {
                      transform: 'translateY(-5px) scale(1.02)'
                    }
                  }
                }}
              >
                {/* Step Badge Pill */}
                <Box sx={{
                  position: 'absolute',
                  top: 20,
                  left: 20,
                  bgcolor: step.badgeBg,
                  color: step.badgeColor,
                  borderRadius: '30px',
                  px: 2.5,
                  py: 0.75,
                  fontWeight: 800,
                  fontSize: '0.85rem',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.03)',
                  border: '1px solid rgba(255,255,255,0.5)',
                  zIndex: 3
                }}>
                  {step.stepLabel}
                </Box>

                {/* Browser/Tablet Mockup Frame - Shifted to top/right */}
                <Box 
                  className="mockup-browser"
                  sx={{
                    position: 'absolute',
                    top: '60px',
                    right: '-5%',
                    width: '85%',
                    height: '240px',
                    borderRadius: '16px',
                    border: '1px solid rgba(0,0,0,0.06)',
                    boxShadow: '0 15px 35px rgba(0,0,0,0.08)',
                    overflow: 'hidden',
                    bgcolor: '#ffffff',
                    transition: 'transform 0.4s ease',
                    zIndex: 1,
                    display: 'flex',
                    flexDirection: 'column'
                  }}
                >
                  {/* Browser Window Header bar */}
                  <Box sx={{ 
                    height: '24px', 
                    bgcolor: '#f1f5f9', 
                    display: 'flex', 
                    alignItems: 'center', 
                    px: 1.5, 
                    gap: 0.75,
                    borderBottom: '1px solid rgba(0,0,0,0.05)'
                  }}>
                    <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#ef4444' }} />
                    <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#eab308' }} />
                    <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#22c55e' }} />
                  </Box>
                  {/* Mockup Image */}
                  <Box 
                    component="img"
                    src={step.image}
                    alt={step.label}
                    sx={{
                      width: '100%',
                      height: 'calc(100% - 24px)',
                      objectFit: 'cover',
                      objectPosition: 'top left'
                    }}
                  />
                </Box>

                {/* Bottom Text Panel - Overlaps the browser mockup */}
                <Box sx={{
                  position: 'absolute',
                  bottom: 16,
                  left: 16,
                  right: 16,
                  background: 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(10px)',
                  borderRadius: '20px',
                  p: 2.5,
                  border: '1px solid rgba(255, 255, 255, 0.8)',
                  boxShadow: '0 8px 30px rgba(0,0,0,0.06)',
                  zIndex: 2
                }}>
                  <Typography variant="h5" sx={{
                    fontWeight: 900,
                    color: '#1b5e20',
                    fontSize: '1.25rem',
                    fontFamily: "'Lexend', sans-serif",
                    mb: 1.5,
                    letterSpacing: '0.02em',
                    textAlign: 'left'
                  }}>
                    {step.label}
                  </Typography>
                  
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <Box sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      p: 0.75,
                      borderRadius: '10px',
                      bgcolor: step.badgeBg,
                      color: step.badgeColor,
                      flexShrink: 0
                    }}>
                      {step.icon}
                    </Box>
                    <Typography variant="body2" sx={{
                      color: '#334155',
                      fontWeight: 600,
                      lineHeight: 1.5,
                      fontSize: '0.85rem',
                      textAlign: 'left'
                    }}>
                      {step.description}
                    </Typography>
                  </Stack>
                </Box>
              </Box>
            ))}
          </Box>
        </Container>

        {/* Interactive Timeline Demo */}
        <Box id="demo" sx={{ bgcolor: 'rgba(46, 125, 50, 0.03)', py: 8, borderTop: '1px solid rgba(46, 125, 50, 0.08)', borderBottom: '1px solid rgba(46, 125, 50, 0.08)' }}>
          <Container maxWidth="md">
            <Box sx={{ textAlign: 'center', mb: 6 }}>
              <Typography variant="h2" gutterBottom>Hành Trình Lô Hàng Thực Tế</Typography>
              <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                Click vào từng bước dưới đây để xem cách dữ liệu được lưu trữ, kiểm định và bảo chứng.
              </Typography>
            </Box>

            <Paper elevation={0} sx={{ p: 4, bgcolor: '#ffffff', borderRadius: 4, border: '1px solid rgba(46, 125, 50, 0.12)' }}>
              <Stepper activeStep={activeStep} orientation="vertical">
                {timelineSteps.map((step, index) => (
                  <Step key={index}>
                    <StepLabel
                      onClick={() => setActiveStep(index)}
                      style={{ cursor: 'pointer' }}
                      icon={
                        <Box sx={{
                          width: 32, height: 32, borderRadius: '50%',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          bgcolor: activeStep === index ? 'primary.main' : 'rgba(46, 125, 50, 0.08)',
                          color: activeStep === index ? '#fff' : '#2e7d32', fontWeight: 'bold'
                        }}>
                          {index + 1}
                        </Box>
                      }
                    >
                      <Typography variant="subtitle1" sx={{ fontWeight: activeStep === index ? 800 : 700, color: activeStep === index ? 'primary.main' : 'text.secondary', display: 'flex', alignItems: 'center', gap: 1 }}>
                        {step.icon}
                        {step.label}
                      </Typography>
                    </StepLabel>
                    <StepContent>
                      <Box sx={{ pl: 1, py: 2 }}>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2, lineHeight: 1.6, fontWeight: 500 }}>
                          {step.description}
                        </Typography>

                        <Paper sx={{
                          p: 2,
                          bgcolor: index < 3 ? 'rgba(76, 175, 80, 0.08)' : index < 5 ? 'rgba(255, 152, 0, 0.08)' : 'rgba(2, 136, 209, 0.08)',
                          fontFamily: 'monospace',
                          fontSize: '0.8rem',
                          color: index < 3 ? '#1b5e20' : index < 5 ? '#e65100' : '#01579b',
                          border: `1px solid ${index < 3 ? 'rgba(76, 175, 80, 0.15)' : index < 5 ? 'rgba(255, 152, 0, 0.15)' : 'rgba(2, 136, 209, 0.15)'}`,
                          borderRadius: 2,
                          mb: index === 5 ? 2 : 0,
                          whiteSpace: 'pre-wrap'
                        }}>
                          {step.code}
                        </Paper>

                        {index === 5 && (
                          <Box sx={{ borderLeft: '3px solid #ab47bc', pl: 2, py: 1.5, bgcolor: 'rgba(171, 71, 188, 0.04)', borderRadius: 2 }}>
                            <Typography variant="body2" sx={{ fontStyle: 'italic', color: '#7b1fa2', fontWeight: 800 }}>
                              🤖 <b>Hỏi AI:</b> "Lô xoài này do ai trồng và đã lưu lên Blockchain chưa?"
                            </Typography>
                            <Typography variant="body2" sx={{ mt: 1, color: 'text.primary', fontWeight: 600 }}>
                              👉 <b>AI Agent trả lời:</b> "Lô xoài cát này được canh tác bởi nông dân Nguyễn Văn Ruộng tại Trang Trại Hòa Lộc và đã được kiểm định đạt chuẩn VietGAP vào ngày 14/10/2026. Lịch sử giao dịch đã được ghi nhận thành công trên Blockchain Sepolia tại mã giao dịch 0x8f2a1b9c8d... bảo chứng tính bất biến."
                            </Typography>
                          </Box>
                        )}

                        <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
                          <Button
                            variant="contained"
                            size="small"
                            color="primary"
                            onClick={() => setActiveStep((prev) => (prev + 1) % timelineSteps.length)}
                            sx={{ fontWeight: 800, borderRadius: 2 }}
                          >
                            {index === timelineSteps.length - 1 ? 'Xem lại từ đầu' : 'Bước tiếp theo'}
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
              <Typography variant="body1" color="text.secondary" sx={{ fontWeight: 600 }} paragraph>
                Chúng tôi kết hợp những công nghệ hàng đầu để xây dựng một hệ thống phân tán, có hiệu năng cao và bảo mật tuyệt đối.
              </Typography>
              <Stack spacing={2.5} sx={{ mt: 4 }}>
                <Stack direction="row" spacing={2} alignItems="center">
                  <Storage sx={{ color: '#2e7d32', fontSize: 28 }} />
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'text.primary' }}>ASP.NET Core Web API & SQL Server</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>Lưu trữ chi tiết toàn bộ nhật ký canh tác và thông tin kiểm định.</Typography>
                  </Box>
                </Stack>
                <Stack direction="row" spacing={2} alignItems="center">
                  <VerifiedUser sx={{ color: '#ff9800', fontSize: 28 }} />
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'text.primary' }}>Blockchain Ethereum (Solidity + Hardhat)</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>Lưu trữ hash mật mã của lô hàng để chống làm giả, bảo đảm tính bất biến.</Typography>
                  </Box>
                </Stack>
                <Stack direction="row" spacing={2} alignItems="center">
                  <SmartToy sx={{ color: '#9c27b0', fontSize: 28 }} />
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'text.primary' }}>AI Agent (OpenAI API)</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>Trợ lý hỗ trợ người tiêu dùng hỏi đáp nguồn gốc hoa quả thông qua ngôn ngữ tự nhiên.</Typography>
                  </Box>
                </Stack>
              </Stack>
            </Grid>
            <Grid item xs={12} md={6}>
              <Paper elevation={0} sx={{ p: 4, bgcolor: '#ffffff', border: '1px solid rgba(46, 125, 50, 0.12)', borderRadius: 6 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1, color: '#1b5e20' }}>
                  <Info color="primary" /> Thông tin Đồ án
                </Typography>
                <Divider sx={{ my: 2, bgcolor: 'rgba(46, 125, 50, 0.1)' }} />
                <Typography variant="body2" paragraph color="text.secondary" sx={{ fontWeight: 500 }}>
                  <b>Đề tài:</b> Xây dựng nền tảng truy xuất nguồn gốc hoa quả sạch ứng dụng Blockchain kết hợp AI Agent hỗ trợ trả lời câu hỏi của người dùng.
                </Typography>
                <Typography variant="body2" paragraph color="text.secondary" sx={{ fontWeight: 500 }}>
                  <b>Công nghệ chính:</b> React 18, Material UI 5, .NET 8, Entity Framework Core, Solidity Smart Contract, OpenAI Assistants.
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                  <b>Mục tiêu:</b> Mang lại sự minh bạch tối đa cho chuỗi giá trị nông sản chất lượng cao tại Việt Nam.
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        </Container>

        {/* Footer */}
        <Box sx={{ mt: 'auto', py: 4, borderTop: '1px solid rgba(0,0,0,0.06)', bgcolor: 'rgba(248, 250, 252, 0.95)', textAlign: 'center' }}>
          <Container maxWidth="lg">
            <Typography variant="body2" sx={{ color: '#000000', fontWeight: 700 }}>
              © {new Date().getFullYear()} FruitChain Platform, Hệ thống truy xuất nguồn gốc nông sản FruitChain.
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
            sx: { bgcolor: 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(16px)', border: '1px solid rgba(0,0,0,0.08)', borderRadius: 4 }
          }}
        >
          <DialogTitle sx={{ borderBottom: '1px solid rgba(0,0,0,0.06)', pb: 2, textAlign: 'center', position: 'relative' }}>
            <Typography variant="h6" sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, color: 'primary.main' }}>
              <QrCode color="primary" /> Quét Tem Truy Xuất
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
              textColor="primary"
              indicatorColor="primary"
              sx={{ mb: 3, borderBottom: '1px solid rgba(0,0,0,0.06)', width: '100%' }}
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
                  bgcolor: '#0f172a',
                  border: '2px solid rgba(46, 125, 50, 0.3)',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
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
                      background: '#2e7d32',
                      boxShadow: '0 0 10px #2e7d32, 0 0 20px #2e7d32',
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
                    <CircularProgress size={40} color="primary" />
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
                    borderColor: 'rgba(0,0,0,0.15)',
                    bgcolor: 'rgba(0,0,0,0.01)',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 1.5,
                    transition: 'all 0.2s',
                    '&:hover': {
                      borderColor: 'primary.main',
                      bgcolor: 'rgba(46,125,50,0.02)'
                    }
                  }}
                >
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handleFileChange}
                  />
                  <CloudUpload color="primary" sx={{ fontSize: 45 }} />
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
          <DialogActions sx={{ p: 2, borderTop: '1px solid rgba(0,0,0,0.06)', justifyContent: 'center' }}>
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
