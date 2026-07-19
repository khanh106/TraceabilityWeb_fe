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
  CssBaseline,
  Avatar,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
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
  AccountBalanceWallet,
  NotificationsActive,
  HomeWork,
  Business
} from '@mui/icons-material';
import API from '../services/api';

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
      default: '#f5f7f2', // Clean light organic cream
      paper: '#ffffff',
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
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 24,
          padding: 8,
          border: '1px solid rgba(27, 94, 32, 0.08)'
        }
      }
    }
  },
});

function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [walletAddress, setWalletAddress] = useState('');
  const [openProfileModal, setOpenProfileModal] = useState(false);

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

  const handleOpenProfileModal = () => {
    setOpenProfileModal(true);
  };

  const handleCloseProfileModal = () => {
    setOpenProfileModal(false);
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
          { title: 'Phê duyệt tài khoản', desc: 'Phê duyệt kích hoạt tài khoản đăng ký tự do', icon: <NotificationsActive color="warning" />, path: '/admin/approvals' },
          { title: 'Quản lý tài khoản', desc: 'Quản lý thông tin tài khoản người dùng đã hoạt động', icon: <Person color="error" />, path: '/admin/accounts' },
          { title: 'Quản lý loại hoa quả', desc: 'Định nghĩa danh mục quả sạch trong hệ thống', icon: <Build color="error" />, path: '/admin/fruits' },
          { title: 'Quản lý trang trại', desc: 'Quản lý các cơ sở trang trại tham gia chuỗi cung ứng', icon: <Agriculture color="error" />, path: '/admin/farms' }
        ];
      case 'farmer':
        return [
          { title: 'Quản lý lô hàng', desc: 'Xem danh sách và tạo mới lô hoa quả sạch', icon: <Agriculture color="primary" />, path: '/farmer/dashboard' },
          { title: 'Ghi nhật ký canh tác', desc: 'Ghi lại hoạt động bón phân, tưới nước...', icon: <AccountTree color="primary" />, path: '/farmer/dashboard' },
          { title: 'Đăng ký trang trại', desc: 'Đăng ký và quản lý các trang trại gieo trồng sở hữu', icon: <HomeWork color="primary" />, path: '/farmer/farms' },
          { title: 'Liên kết doanh nghiệp', desc: 'Yêu cầu liên kết và theo dõi đối tác đóng gói', icon: <Business color="primary" />, path: '/farmer/enterprises' }
        ];
      case 'cooperative':
        return [
          { title: 'Phiếu kiểm định chất lượng', desc: 'Xét duyệt chất lượng lô hàng (Approved / Rejected)', icon: <VerifiedUser color="success" />, path: '/cooperative/dashboard' },
          { title: 'Phê duyệt nông dân', desc: 'Phê duyệt kích hoạt tài khoản đăng ký mới của nông dân liên kết', icon: <Person color="success" />, path: '/cooperative/approvals' }
        ];
      case 'enterprise':
        return [
          { title: 'Đóng gói & Sinh QR', desc: 'Tạo mã QR truy xuất và in tem đóng gói', icon: <QrCode color="secondary" />, path: '/enterprise/dashboard' },
          { title: 'Xuất bản Blockchain', desc: 'Ghi thông tin mã hóa bất biến lên Blockchain', icon: <AccountTree color="secondary" />, path: '/enterprise/dashboard' },
          { title: 'Duyệt liên kết Nông dân', desc: 'Phê duyệt các yêu cầu liên kết vận chuyển từ nông dân', icon: <Person color="secondary" />, path: '/enterprise/farmer-links' }
        ];
      default:
        return [];
    }
  };

  const actions = getActionsByRole(user.role);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', display: 'flex', bgcolor: 'background.default' }}>
        
        {/* Left Sidebar Layout */}
        <Box sx={{
          width: 280,
          flexShrink: 0,
          bgcolor: '#eaf2e3', borderRight: '1px solid rgba(27, 94, 32, 0.08)',
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          p: 3,
          zIndex: 10,
          height: '100vh',
          position: 'sticky',
          top: 0
        }}>
          {/* Logo */}
          <Box sx={{ mb: 4, display: 'flex', justifyContent: 'center' }}>
            <Box component="img" src="/logo.png" alt="FruitChain Logo" sx={{ height: 44, width: 'auto' }} />
          </Box>

          {/* Profile Quick View */}
          <Box 
            onClick={handleOpenProfileModal}
            sx={{ 
              textAlign: 'center', 
              mb: 4, 
              p: 2, 
              bgcolor: 'rgba(27, 94, 32, 0.04)', 
              borderRadius: '20px', 
              border: '1px solid rgba(27, 94, 32, 0.08)',
              cursor: 'pointer',
              transition: 'all 0.2s',
              '&:hover': {
                bgcolor: 'rgba(27, 94, 32, 0.08)'
              }
            }}
          >
            <Avatar 
              sx={{ width: 60, height: 60, mx: 'auto', mb: 1.5, border: '2px solid rgba(27, 94, 32, 0.08)', bgcolor: 'primary.main', color: '#fff' }}
            >
              <Person sx={{ fontSize: 32 }} />
            </Avatar>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'text.primary', fontSize: '0.95rem' }}>
              {user.fullName || 'Tên người dùng'}
            </Typography>
            <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1.5 }}>
              {user.email}
            </Typography>
            <Chip 
              icon={badge.icon}
              label={badge.label.split(' (')[0]} 
              color={badge.color} 
              size="small"
              sx={{ fontWeight: 700, fontSize: '0.75rem' }}
            />
          </Box>

          {/* Navigation Links */}
          <Stack spacing={1} sx={{ flexGrow: 1, overflowY: 'auto' }}>
            <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.05em', px: 1, mb: 0.5 }}>
              Chức năng chính
            </Typography>
            {actions.map((act, index) => (
              <Button
                key={index}
                variant="text"
                fullWidth
                onClick={() => act.path && navigate(act.path)}
                startIcon={act.icon}
                sx={{
                  justifyContent: 'flex-start',
                  px: 2,
                  py: 1.25,
                  borderRadius: '12px',
                  color: 'text.secondary',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  '&:hover': {
                    bgcolor: 'rgba(27, 94, 32, 0.06)',
                    color: 'primary.main',
                  }
                }}
              >
                {act.title}
              </Button>
            ))}
          </Stack>

          {/* Logout Button */}
          <Button
            variant="outlined"
            color="error"
            fullWidth
            startIcon={<ExitToApp />}
            onClick={handleLogout}
            sx={{ mt: 'auto', borderRadius: '12px', py: 1.25, fontWeight: 700, textTransform: 'none' }}
          >
            Đăng xuất
          </Button>
        </Box>

        {/* Right Main Content Panel */}
        <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', minWidth: 0, position: 'relative' }}>
          
          {/* Background Dotted Grids inside Main Panel */}
          <Box sx={{
            position: 'absolute',
            right: '2%',
            bottom: '5%',
            width: '120px',
            height: '240px',
            backgroundImage: 'radial-gradient(rgba(27, 94, 32, 0.06) 1.5px, transparent 1.5px)',
            backgroundSize: '18px 18px',
            zIndex: 1,
            pointerEvents: 'none',
            display: { xs: 'none', md: 'block' }
          }} />

          {/* Mobile Top Header (only visible on mobile layout, triggers profile modal too) */}
          <AppBar position="static" elevation={0} sx={{ display: { xs: 'flex', md: 'none' }, bgcolor: 'background.paper', borderBottom: '1px solid rgba(27, 94, 32, 0.08)', color: 'text.primary' }}>
            <Toolbar sx={{ justifyContent: 'space-between' }}>
              <Box component="img" src="/logo.png" alt="FruitChain Logo" sx={{ height: 36, width: 'auto' }} />
              <IconButton onClick={handleOpenProfileModal} sx={{ color: 'primary.main' }}>
                <Person />
              </IconButton>
            </Toolbar>
          </AppBar>

          {/* Profile Details Dialog Modal */}
          <Dialog
            open={openProfileModal}
            onClose={handleCloseProfileModal}
            maxWidth="xs"
            fullWidth
            slotProps={{
              backdrop: {
                sx: { backgroundColor: 'rgba(0, 0, 0, 0.4)', backdropFilter: 'blur(4px)' }
              }
            }}
          >
            <DialogTitle sx={{ fontWeight: 800, color: 'primary.main', pb: 1, fontFamily: "'Lexend', sans-serif" }}>
              Thông tin tài khoản
            </DialogTitle>
            <DialogContent sx={{ pt: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3, mt: 1 }}>
                <Avatar sx={{ width: 56, height: 56, bgcolor: 'rgba(27, 94, 32, 0.08)', color: 'primary.main', border: '2px solid rgba(27, 94, 32, 0.1)' }}>
                  <Person sx={{ fontSize: 32 }} />
                </Avatar>
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'text.primary', lineHeight: 1.2 }}>
                    {user.fullName || 'Tên người dùng'}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                    ID: #{user.id || 'N/A'}
                  </Typography>
                </Box>
              </Box>

              <Divider sx={{ my: 2, borderColor: 'rgba(27, 94, 32, 0.08)' }} />

              <Stack spacing={2}>
                <Box sx={{ textAlign: 'left' }}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Địa chỉ Email
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', mt: 0.5 }}>
                    {user.email || 'N/A'}
                  </Typography>
                </Box>

                <Box sx={{ textAlign: 'left' }}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Nhóm tài khoản
                  </Typography>
                  <Box sx={{ mt: 0.5 }}>
                    <Chip 
                      icon={badge.icon}
                      label={badge.label} 
                      color={badge.color} 
                      size="small"
                      sx={{ fontWeight: 700 }}
                    />
                  </Box>
                </Box>

                <Box sx={{ textAlign: 'left' }}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Trạng thái hoạt động
                  </Typography>
                  <Box sx={{ mt: 0.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#4ade80' }} />
                    <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                      Đã kích hoạt
                    </Typography>
                  </Box>
                </Box>

                {user.role?.toLowerCase() === 'enterprise' && walletAddress && (
                  <Box sx={{ textAlign: 'left' }}>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      Ví Blockchain đã liên kết
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600, color: 'primary.main', mt: 0.5, wordBreak: 'break-all' }}>
                      {walletAddress}
                    </Typography>
                  </Box>
                )}
              </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5 }}>
              <Button onClick={handleCloseProfileModal} variant="outlined" color="primary" sx={{ px: 3 }}>
                Đóng
              </Button>
            </DialogActions>
          </Dialog>

          {/* Main Scrollable Area */}
          <Box sx={{ p: { xs: 3, md: 5 }, flexGrow: 1, overflowY: 'auto', zIndex: 2 }}>
            
            {/* Header section with welcome title and profile button aligned horizontally */}
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              flexWrap: 'wrap', 
              gap: 2, 
              mb: 4 
            }}>
              <Box sx={{ textAlign: 'left' }}>
                <Typography variant="h4" sx={{ fontWeight: 900, color: 'primary.main', mb: 1, fontFamily: "'Lexend', sans-serif", fontSize: { xs: '1.75rem', md: '2.2rem' } }}>
                  Chào mừng quay trở lại!
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                  Dưới đây là các chức năng được phân quyền phù hợp cho nhóm tài khoản của bạn trên hệ thống FruitChain.
                </Typography>
              </Box>

              <Stack direction="row" spacing={2} alignItems="center">
                {/* MetaMask Wallet if Enterprise */}
                {user.role?.toLowerCase() === 'enterprise' && (
                  <Box>
                    {walletAddress ? (
                      <Chip
                        icon={<AccountBalanceWallet style={{ color: '#1b5e20', fontSize: 18 }} />}
                        label={'Ví: ' + walletAddress.substring(0, 6) + '...' + walletAddress.substring(walletAddress.length - 4)}
                        color="success"
                        variant="outlined"
                        sx={{ fontWeight: 700, borderColor: 'rgba(27, 94, 32, 0.2)', bgcolor: 'rgba(27, 94, 32, 0.04)', fontSize: '0.85rem' }}
                      />
                    ) : (
                      <Button
                        variant="outlined"
                        color="secondary"
                        size="small"
                        startIcon={<AccountBalanceWallet />}
                        onClick={connectWallet}
                        sx={{ borderRadius: 1.5, textTransform: 'none', fontWeight: 600, fontSize: '0.8rem' }}
                      >
                        Kết nối ví MetaMask
                      </Button>
                    )}
                  </Box>
                )}

                {/* Explicit Profile View Icon Button */}
                <Tooltip title="Xem thông tin tài khoản">
                  <IconButton 
                    onClick={handleOpenProfileModal}
                    sx={{ 
                      color: '#ffffff', 
                      bgcolor: 'primary.main', 
                      border: '1px solid rgba(27, 94, 32, 0.15)',
                      boxShadow: '0 4px 14px 0 rgba(27, 94, 32, 0.2)',
                      width: 44,
                      height: 44,
                      '&:hover': { 
                        bgcolor: 'primary.dark',
                        transform: 'translateY(-2px)'
                      },
                      transition: 'all 0.2s ease-in-out'
                    }}
                  >
                    <Person sx={{ fontSize: 24 }} />
                  </IconButton>
                </Tooltip>
              </Stack>
            </Box>

            <Divider sx={{ my: 3.5, borderColor: 'rgba(27, 94, 32, 0.08)' }} />

            {/* Quick Actions Panel Cards */}
            <Typography variant="h6" sx={{ fontWeight: 800, mb: 3, color: 'text.primary', fontFamily: "'Lexend', sans-serif", textAlign: 'left' }}>
              Bảng điều khiển nhanh
            </Typography>
            <Grid container spacing={3}>
              {actions.length > 0 ? (
                actions.map((act, index) => {
                  return (
                    <Grid item xs={12} sm={6} md={3} key={index} sx={{ display: 'flex' }}>
                      <Card 
                        onClick={() => act.path && navigate(act.path)}
                        sx={{ 
                          width: '100%',
                          height: 120,
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          borderRadius: '20px',
                          border: '1px solid rgba(27, 94, 32, 0.08)',
                          transition: 'all 0.3s cubic-bezier(0.165, 0.84, 0.44, 1)',
                          '&:hover': {
                            transform: 'translateY(-4px)',
                            boxShadow: '0 20px 40px -15px rgba(27, 94, 32, 0.12)',
                            borderColor: 'primary.main'
                          } 
                        }}
                      >
                        <CardContent sx={{ display: 'flex', gap: 1.5, alignItems: 'center', p: 2, flexGrow: 1 }}>
                          <Box sx={{ 
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            p: 1, 
                            bgcolor: 'rgba(27, 94, 32, 0.06)', 
                            color: 'primary.main',
                            borderRadius: '12px',
                            flexShrink: 0
                          }}>
                            {act.icon}
                          </Box>
                          <Box sx={{ textAlign: 'left', minWidth: 0 }}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'text.primary', fontSize: '0.85rem', lineHeight: 1.2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {act.title}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, fontWeight: 500, lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', fontSize: '0.7rem' }}>
                              {act.desc}
                            </Typography>
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  );
                })
              ) : (
                <Grid item xs={12}>
                  <Typography variant="body2" color="text.secondary" align="center">
                    Tài khoản này chưa được cấu hình phân hệ nghiệp vụ trực tuyến.
                  </Typography>
                </Grid>
              )}
            </Grid>

            {user.role?.toLowerCase() === 'admin' && (
              <Box sx={{ mt: 4, p: 2.5, bgcolor: 'rgba(27, 94, 32, 0.04)', borderRadius: 3, border: '1px solid rgba(27, 94, 32, 0.1)' }}>
                <Typography variant="body2" color="primary.main" sx={{ fontWeight: 600, textAlign: 'left' }}>
                  💡 <b>Mẹo cho Admin:</b> Bạn có quyền tối cao quản lý người dùng và danh mục loại hoa quả. Hãy truy cập cơ sở dữ liệu hoặc API Swagger để xem toàn diện lịch sử thay đổi.
                </Typography>
              </Box>
            )}
          </Box>

          {/* Footer inside Main Panel */}
          <Box sx={{ mt: 'auto', py: 3, borderTop: '1px solid rgba(27, 94, 32, 0.08)', bgcolor: 'background.paper', textAlign: 'center' }}>
            <Container maxWidth="lg">
              <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
                © 2026 FruitChain Platform. Cổng quản trị chuỗi cung ứng.
              </Typography>
            </Container>
          </Box>
        </Box>
      </Box>
    </ThemeProvider>
  );
}

export default Dashboard;
