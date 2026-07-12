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
  Chip,
  Divider,
  Grid,
  Paper,
  ThemeProvider,
  createTheme,
  CssBaseline
} from '@mui/material';
import {
  AccountTree,
  ExitToApp,
  Person,
  Agriculture,
  VerifiedUser,
  QrCode,
  AdminPanelSettings,
  Build,
  AccountBalanceWallet
} from '@mui/icons-material';

// Theme configuration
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

function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [walletAddress, setWalletAddress] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');

    if (!token || !userStr) {
      // Clear anything corrupt and redirect
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/login');
      return;
    }

    try {
      const u = JSON.parse(userStr);
      setUser(u);

      if (u.role?.toLowerCase() === 'enterprise') {
        const initWallet = () => {
          checkWalletConnection();
          if (window.ethereum) {
            window.ethereum.on('accountsChanged', (accounts) => {
              if (accounts.length > 0) {
                setWalletAddress(accounts[0]);
              } else {
                setWalletAddress('');
              }
            });
          }
        };

        if (window.ethereum) {
          initWallet();
        } else {
          window.addEventListener('ethereum#initialized', initWallet, { once: true });
          const interval = setInterval(() => {
            if (window.ethereum) {
              initWallet();
              clearInterval(interval);
            }
          }, 100);
          setTimeout(() => clearInterval(interval), 2000);
        }
      }
    } catch (e) {
      console.error(e);
      navigate('/login');
    }
  }, [navigate]);

  const checkWalletConnection = async () => {
    if (window.ethereum) {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          setWalletAddress(accounts[0]);
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert('Không tìm thấy ví MetaMask. Vui lòng cài đặt tiện ích MetaMask trên trình duyệt!');
      return;
    }
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      if (accounts.length > 0) {
        setWalletAddress(accounts[0]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  if (!user) {
    return null; // Don't render anything while checking auth in useEffect
  }

  // Get color and icon based on Role Name
  const getRoleBadge = (roleName) => {
    switch (roleName?.toLowerCase()) {
      case 'admin':
        return {
          color: 'error',
          icon: <AdminPanelSettings sx={{ mr: 0.5 }} />,
          label: 'Quản trị viên (Admin)'
        };
      case 'farmer':
        return {
          color: 'primary',
          icon: <Agriculture sx={{ mr: 0.5 }} />,
          label: 'Nông dân (Farmer)'
        };
      case 'cooperative':
        return {
          color: 'success',
          icon: <VerifiedUser sx={{ mr: 0.5 }} />,
          label: 'Hợp tác xã (Cooperative)'
        };
      case 'enterprise':
        return {
          color: 'secondary',
          icon: <QrCode sx={{ mr: 0.5 }} />,
          label: 'Doanh nghiệp (Enterprise)'
        };
      default:
        return {
          color: 'default',
          icon: <Person sx={{ mr: 0.5 }} />,
          label: roleName || 'Người dùng (User)'
        };
    }
  };

  const badge = getRoleBadge(user.role);

  // Define mock actions based on User Role to simulate features
  const getActionsByRole = (roleName) => {
    switch (roleName?.toLowerCase()) {
      case 'admin':
        return [
          { title: 'Quản lý tài khoản', desc: 'Thêm mới nông dân, hợp tác xã, doanh nghiệp', icon: <Person color="error" />, path: '/admin/accounts' },
          { title: 'Quản lý loại hoa quả', desc: 'Định nghĩa danh mục quả sạch trong hệ thống', icon: <Build color="error" />, path: '/admin/fruits' },
          { title: 'Quản lý trang trại', desc: 'Quản lý các cơ sở trang trại tham gia chuỗi cung ứng', icon: <Agriculture color="error" />, path: '/admin/farms' }
        ];
      case 'farmer':
        return [
          { title: 'Quản lý lô hàng', desc: 'Xem danh sách và tạo mới lô hoa quả sạch', icon: <Agriculture color="primary" />, path: '/farmer/dashboard' },
          { title: 'Ghi nhật ký canh tác', desc: 'Ghi lại hoạt động bón phân, tưới nước...', icon: <AccountTree color="primary" />, path: '/farmer/dashboard' }
        ];
      case 'cooperative':
        return [
          { title: 'Phiếu kiểm định chất lượng', desc: 'Xét duyệt chất lượng lô hàng (Approved / Rejected)', icon: <VerifiedUser color="success" />, path: '/cooperative/dashboard' }
        ];
      case 'enterprise':
        return [
          { title: 'Đóng gói & Sinh QR', desc: 'Tạo mã QR truy xuất và in tem đóng gói', icon: <QrCode color="secondary" />, path: '/enterprise/dashboard' },
          { title: 'Xuất bản Blockchain', desc: 'Ghi thông tin mã hóa bất biến lên Blockchain', icon: <AccountTree color="secondary" />, path: '/enterprise/dashboard' }
        ];
      default:
        return [];
    }
  };

  const actions = getActionsByRole(user.role);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        
        {/* Navigation Header */}
        <AppBar position="static" elevation={0} sx={{ background: '#112240', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <Container maxWidth="lg">
            <Toolbar sx={{ justifyContent: 'space-between' }}>
              <Stack direction="row" spacing={1} alignItems="center">
                <AccountTree sx={{ color: '#00b0ff', fontSize: 26 }} />
                <Typography variant="h6" sx={{ fontWeight: 800, letterSpacing: '0.05em' }}>
                  FRUIT<span style={{ color: '#00b0ff' }}>CHAIN</span>
                </Typography>
                <Chip 
                  label="Portal Quản trị" 
                  size="small" 
                  sx={{ ml: 2, bgcolor: 'rgba(0,176,255,0.1)', color: '#00b0ff', fontWeight: 600 }} 
                />
              </Stack>
              <Stack direction="row" spacing={2} alignItems="center">
                {user.role?.toLowerCase() === 'enterprise' && (
                  <>
                    {walletAddress ? (
                      <Chip
                        icon={<AccountBalanceWallet style={{ color: '#4ade80' }} />}
                        label={`Đã kết nối: ${walletAddress.substring(0, 6)}...${walletAddress.substring(walletAddress.length - 4)}`}
                        color="success"
                        variant="outlined"
                        sx={{ fontWeight: 600, borderColor: '#2e7d32' }}
                      />
                    ) : (
                      <Button
                        variant="outlined"
                        color="secondary"
                        size="small"
                        startIcon={<AccountBalanceWallet />}
                        onClick={connectWallet}
                        sx={{ borderRadius: 1.5, textTransform: 'none', fontWeight: 600 }}
                      >
                        Kết nối ví MetaMask
                      </Button>
                    )}
                  </>
                )}

                <Button 
                  variant="outlined" 
                  color="inherit" 
                  startIcon={<ExitToApp />} 
                  onClick={handleLogout}
                  sx={{ borderColor: 'rgba(255,255,255,0.2)' }}
                >
                  Đăng xuất
                </Button>
              </Stack>
            </Toolbar>
          </Container>
        </AppBar>

        {/* Dashboard Content */}
        <Container maxWidth="lg" sx={{ py: 6 }}>
          <Grid container spacing={4}>
            
            {/* User Profile Card */}
            <Grid item xs={12} md={4}>
              <Card sx={{ height: '100%', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                <CardContent sx={{ p: 4, textAlign: 'center' }}>
                  <Box sx={{
                    width: 80, height: 80, borderRadius: '50%',
                    bgcolor: 'rgba(0, 176, 255, 0.1)', color: '#00b0ff',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    mx: 'auto', mb: 3
                  }}>
                    <Person sx={{ fontSize: 45 }} />
                  </Box>
                  <Typography variant="h5" gutterBottom sx={{ fontWeight: 700 }}>
                    {user.fullName || 'Tên người dùng'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    {user.email || 'email@example.com'}
                  </Typography>

                  <Divider sx={{ my: 2, bgcolor: 'rgba(255,255,255,0.05)' }} />

                  <Box sx={{ mt: 2 }}>
                    <Typography variant="caption" display="block" color="text.secondary" sx={{ mb: 1, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      Vai trò tài khoản
                    </Typography>
                    <Chip 
                      icon={badge.icon}
                      label={badge.label} 
                      color={badge.color} 
                      sx={{ fontWeight: 600, px: 1 }}
                    />
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            {/* Actions Panel */}
            <Grid item xs={12} md={8}>
              <Paper elevation={0} sx={{ p: 4, height: '100%', bgcolor: '#112240', borderRadius: 4, border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                <Typography variant="h5" gutterBottom sx={{ fontWeight: 700, mb: 3 }}>
                  Chào mừng quay trở lại!
                </Typography>
                <Typography variant="body2" color="text.secondary" paragraph>
                  Dưới đây là các chức năng được phân quyền phù hợp cho nhóm tài khoản của bạn trên hệ thống FruitChain.
                </Typography>

                <Divider sx={{ my: 3, bgcolor: 'rgba(255,255,255,0.05)' }} />

                <Grid container spacing={3} sx={{ mt: 1 }}>
                  {actions.length > 0 ? (
                    actions.map((act, index) => (
                      <Grid item xs={12} sm={6} key={index}>
                        <Card 
                          onClick={() => act.path && navigate(act.path)}
                          sx={{ 
                            height: '100%',
                            cursor: 'pointer',
                            '&:hover': {
                              transform: 'translateY(-2px)',
                              borderColor: 'primary.main'
                            } 
                          }}
                        >
                          <CardContent sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                            <Box sx={{ p: 1, bgcolor: 'rgba(255,255,255,0.03)', borderRadius: 2 }}>
                              {act.icon}
                            </Box>
                            <Box>
                              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                                {act.title}
                              </Typography>
                              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                {act.desc}
                              </Typography>
                            </Box>
                          </CardContent>
                        </Card>
                      </Grid>
                    ))
                  ) : (
                    <Grid item xs={12}>
                      <Typography variant="body2" color="text.secondary" align="center">
                        Tài khoản này chưa được cấu hình phân hệ nghiệp vụ trực tuyến.
                      </Typography>
                    </Grid>
                  )}
                </Grid>

                {user.role?.toLowerCase() === 'admin' && (
                  <Box sx={{ mt: 4, p: 2, bgcolor: 'rgba(46, 125, 50, 0.1)', borderRadius: 2, border: '1px solid rgba(46, 125, 50, 0.2)' }}>
                    <Typography variant="body2" color="success.light">
                      💡 <b>Mẹo cho Admin:</b> Bạn có quyền tối cao quản lý người dùng và danh mục loại hoa quả. Hãy truy cập cơ sở dữ liệu hoặc API Swagger để xem toàn diện lịch sử thay đổi.
                    </Typography>
                  </Box>
                )}
              </Paper>
            </Grid>

          </Grid>
        </Container>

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

export default Dashboard;
