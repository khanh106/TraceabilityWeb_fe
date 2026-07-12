import React, { useState } from 'react';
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
  Paper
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
  Info
} from '@mui/icons-material';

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
              <Button 
                variant="contained" 
                color="secondary" 
                endIcon={<ArrowForward />}
                onClick={() => navigate('/login')}
              >
                Đăng nhập Portal
              </Button>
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
              <Button variant="contained" size="large" color="primary" startIcon={<Timeline />} href="#demo">
                Trải nghiệm Timeline
              </Button>
              <Button variant="outlined" size="large" color="secondary" startIcon={<SmartToy />} href="#demo">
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

      </Box>
    </ThemeProvider>
  );
}

export default Landing;
