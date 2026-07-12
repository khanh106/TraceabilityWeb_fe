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
  CircularProgress
} from '@mui/material';
import {
  AccountTree,
  ArrowBack,
  Refresh,
  QrCode,
  Print,
  Download,
  LocalShipping,
  Done,
  History,
  OpenInNew,
  HourglassEmpty,
  Verified,
  CloudUpload,
  AccountBalanceWallet
} from '@mui/icons-material';
import API from '../services/api';
import { ethers } from 'ethers';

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

function EnterpriseDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  
  // Data State
  const [batches, setBatches] = useState([]);
  const [qrcodes, setQrcodes] = useState([]);
  const [blockchainTxs, setBlockchainTxs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState(0);

  // Actions Progress State
  const [actionProgress, setActionProgress] = useState({});

  // View QR Dialog State
  const [openQRDialog, setOpenQRDialog] = useState(false);
  const [selectedQR, setSelectedQR] = useState(null);

  // Notification State
  const [notification, setNotification] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  const [walletAddress, setWalletAddress] = useState('');

  // Smart Contract & Hashing config
  const CONTRACT_ADDRESS = "0xFD0293115Dd530D42Af8C0AE196Cac8838673fE5";
  const contractABI = [
    "function publishBatch(uint256 _batchId, string _batchCode, string _dataHash) public",
    "function getBatch(uint256 _batchId) public view returns (string batchCode, string dataHash, address publishedBy, uint256 publishedAt, uint256 blockNumber, bool isExist)"
  ];

  const generateDataHash = async (batchCode, fruitName, farmName, quantity, unit) => {
    const dataString = `${batchCode}-${fruitName}-${farmName}-${quantity}-${unit}`;
    const encoder = new TextEncoder();
    const data = encoder.encode(dataString);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return "0x" + hashHex;
  };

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
      if (u.role?.toLowerCase() !== 'enterprise' && u.role?.toLowerCase() !== 'admin') {
        navigate('/dashboard');
        return;
      }
      setUser(u);

      // Load initial data
      loadDashboardData();
      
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
      showSnackbar('Không tìm thấy ví MetaMask. Vui lòng cài đặt tiện ích MetaMask trên trình duyệt!', 'error');
      return;
    }
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      if (accounts.length > 0) {
        setWalletAddress(accounts[0]);
        showSnackbar('Đã kết nối ví MetaMask thành công!', 'success');
      }
    } catch (err) {
      console.error(err);
      showSnackbar(err.message || 'Lỗi kết nối ví.', 'error');
    }
  };

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [batchesRes, qrcodesRes, txsRes] = await Promise.all([
        API.get('/api/batches'),
        API.get('/api/qrcodes'),
        API.get('/api/blockchaintransactions')
      ]);
      setBatches(batchesRes.data);
      setQrcodes(qrcodesRes.data);
      setBlockchainTxs(txsRes.data);
    } catch (err) {
      console.error(err);
      showSnackbar('Không thể tải dữ liệu lô hàng, mã QR hoặc lịch sử blockchain.', 'error');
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

  // Generate QR handler
  const handleGenerateQR = async (batchId) => {
    setActionProgress(prev => ({ ...prev, [batchId]: true }));
    try {
      const response = await API.post(`/api/qrcodes/generate/${batchId}`);
      showSnackbar('Đóng gói lô hàng & Sinh mã QR thành công!');
      
      // Update local states
      const newQR = response.data.qrCode;
      setQrcodes(prev => [newQR, ...prev]);
      
      // Auto open the QR Dialog to show the code to the user
      setSelectedQR(newQR);
      setOpenQRDialog(true);
      
      // Refresh batch statuses
      loadDashboardData();
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.message || 'Sinh mã QR không thành công.';
      showSnackbar(errMsg, 'error');
    } finally {
      setActionProgress(prev => ({ ...prev, [batchId]: false }));
    }
  };

  // Publish to Blockchain handler
  const handlePublishToBlockchain = async (batch) => {
    const batchId = batch.batchId;
    setActionProgress(prev => ({ ...prev, [batchId]: true }));
    try {
      if (!window.ethereum) {
        showSnackbar('Không tìm thấy ví MetaMask. Vui lòng cài đặt tiện ích MetaMask trên trình duyệt!', 'error');
        return;
      }

      const provider = new ethers.BrowserProvider(window.ethereum);
      await window.ethereum.request({ method: 'eth_requestAccounts' });
      const signer = await provider.getSigner();

      const network = await provider.getNetwork();
      const sepoliaChainId = 11155111n;
      
      if (network.chainId !== sepoliaChainId) {
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: '0xaa36a7' }], // 11155111 in hex
          });
        } catch (switchError) {
          if (switchError.code === 4902) {
            try {
              await window.ethereum.request({
                method: 'wallet_addEthereumChain',
                params: [{
                  chainId: '0xaa36a7',
                  chainName: 'Sepolia Test Network',
                  nativeCurrency: { name: 'Sepolia ETH', symbol: 'ETH', decimals: 18 },
                  rpcUrls: ['https://ethereum-sepolia-rpc.publicnode.com'],
                  blockExplorerUrls: ['https://sepolia.etherscan.io']
                }]
              });
            } catch (addError) {
              throw new Error('Không thể thêm mạng Sepolia vào MetaMask.');
            }
          } else {
            throw new Error('Vui lòng chuyển mạng MetaMask sang Sepolia để tiếp tục.');
          }
        }
      }

      const dataHash = await generateDataHash(
        batch.batchCode,
        batch.fruitName,
        batch.farmName,
        batch.quantity,
        batch.unit
      );

      const contract = new ethers.Contract(CONTRACT_ADDRESS, contractABI, signer);
      showSnackbar('Đang tiến hành gửi yêu cầu giao dịch lên MetaMask. Vui lòng xác nhận...', 'info');
      
      const tx = await contract.publishBatch(batchId, batch.batchCode, dataHash);
      showSnackbar('Giao dịch đã được gửi. Đang đợi xác nhận từ mạng Sepolia...', 'info');
      
      const receipt = await tx.wait();
      showSnackbar('Giao dịch Blockchain thành công! Đang ghi nhận thông tin vào hệ thống...', 'success');

      await API.post('/api/blockchaintransactions', {
        batchId: batchId,
        dataHash: dataHash,
        transactionHash: receipt.hash,
        blockNumber: Number(receipt.blockNumber),
        network: 'Sepolia',
        contractAddress: CONTRACT_ADDRESS,
        status: 'Success'
      });

      showSnackbar('Lô hàng đã được bảo mật thành công trên Blockchain Sepolia!');
      loadDashboardData();
    } catch (err) {
      console.error(err);
      let errMsg = err.message || 'Lỗi xuất bản Blockchain.';
      if (err.code === 'ACTION_REJECTED' || err.message?.includes('user rejected')) {
        errMsg = 'Giao dịch đã bị từ chối ký bởi người dùng.';
      } else if (err.response?.data?.message) {
        errMsg = err.response.data.message;
      }
      showSnackbar(errMsg, 'error');
    } finally {
      setActionProgress(prev => ({ ...prev, [batchId]: false }));
    }
  };

  // View Existing QR handler
  const handleOpenQRDialog = (qrcode) => {
    setSelectedQR(qrcode);
    setOpenQRDialog(true);
  };

  const handleCloseQRDialog = () => {
    setOpenQRDialog(false);
    setSelectedQR(null);
  };

  // Download QR Code image
  const handleDownloadQR = async (imageUrl, batchCode) => {
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `QRCode-${batchCode}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      showSnackbar('Bắt đầu tải ảnh QR Code về máy.');
    } catch (err) {
      console.error(err);
      // Fallback: open in new tab
      window.open(imageUrl, '_blank');
    }
  };

  // Print QR Label
  const handlePrintQR = (qr) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      showSnackbar('Vui lòng cho phép trình duyệt mở popup để in tem nhãn.', 'warning');
      return;
    }
    
    printWindow.document.write(`
      <html>
        <head>
          <title>In Tem Nhãn - ${qr.batchCode}</title>
          <style>
            body { 
              font-family: 'Inter', Arial, sans-serif; 
              text-align: center; 
              padding: 20px; 
              color: #1e293b;
              background-color: #ffffff;
            }
            .container { 
              border: 3px solid #0f172a; 
              padding: 30px; 
              display: inline-block; 
              border-radius: 12px; 
              margin-top: 40px; 
              box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
            }
            img { 
              width: 200px; 
              height: 200px; 
              margin-bottom: 15px; 
            }
            h2 { 
              margin: 10px 0 5px 0; 
              font-size: 20px; 
              font-weight: 800;
              letter-spacing: 0.05em;
            }
            p { 
              margin: 5px 0; 
              font-size: 14px; 
              color: #475569;
            }
            .brand {
              font-size: 11px;
              color: #2e7d32;
              font-weight: bold;
              text-transform: uppercase;
              letter-spacing: 0.1em;
              margin-top: 15px;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <img src="${qr.qrimageUrl}" alt="QR Code" />
            <h2>LÔ QUẢ: ${qr.batchCode}</h2>
            <p>Sản phẩm đã được kiểm định chất lượng sạch</p>
            <p>Ngày đóng gói: ${formatDate(qr.createdAt)}</p>
            <div class="brand">FruitChain Traceability</div>
          </div>
          <script>
            window.onload = function() {
              window.print();
              window.onafterprint = function() { window.close(); };
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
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

  // Group Approved Batches by QR possession
  const qrMap = new Map(qrcodes.map(q => [q.batchId, q]));
  const txMap = new Map(blockchainTxs.map(t => [t.batchId, t]));
  
  const approvedBatches = batches.filter(b => b.status?.toLowerCase() === 'approved');
  
  const pendingPackBatches = approvedBatches.filter(b => !qrMap.has(b.batchId));
  const packedBatches = approvedBatches.filter(b => qrMap.has(b.batchId));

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
                  Phân hệ Doanh nghiệp
                </Typography>
              </Stack>
              <Stack direction="row" spacing={2} alignItems="center">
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
                
                <Button 
                  variant="text" 
                  color="inherit" 
                  startIcon={<ArrowBack />} 
                  onClick={() => navigate('/dashboard')}
                  sx={{ color: '#94a3b8' }}
                >
                  Quay lại Dashboard
                </Button>
              </Stack>
            </Toolbar>
          </Container>
        </AppBar>

        {/* Main Content */}
        <Container maxWidth="lg" sx={{ py: 6 }}>
          
          {/* Header Panel */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <QrCode color="secondary" sx={{ fontSize: 35 }} /> Đóng gói & Quản lý nhãn QR Code
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Tiếp nhận các lô hàng nông sản sạch đã được phê duyệt, thực hiện dán tem truy xuất nguồn gốc và phân phối ra thị trường.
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
              onChange={handleTabChange} 
              textColor="secondary"
              indicatorColor="secondary"
            >
              <Tab 
                label={
                  <Stack direction="row" spacing={1} alignItems="center">
                    <HourglassEmpty fontSize="small" />
                    <span>Lô hàng chờ đóng gói ({pendingPackBatches.length})</span>
                  </Stack>
                } 
                sx={{ fontWeight: 600, textTransform: 'none' }}
              />
              <Tab 
                label={
                  <Stack direction="row" spacing={1} alignItems="center">
                    <History fontSize="small" />
                    <span>Kho mã QR đã đóng gói ({packedBatches.length})</span>
                  </Stack>
                } 
                sx={{ fontWeight: 600, textTransform: 'none' }}
              />
            </Tabs>
          </Box>

          {/* Tab Panels */}
          {activeTab === 0 ? (
            /* Pending Packaging Table */
            <Card sx={{ border: '1px solid rgba(255, 255, 255, 0.08)', bgcolor: '#112240', borderRadius: 3 }}>
              <TableContainer component={Paper} elevation={0} sx={{ bgcolor: 'transparent' }}>
                <Table sx={{ minWidth: 650 }}>
                  <TableHead sx={{ bgcolor: 'rgba(255,255,255,0.02)' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Mã lô hàng</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Loại quả</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Trang trại</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Sản lượng</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Ngày trồng</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Trạng thái</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)', pr: 4 }}>Đóng gói</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {pendingPackBatches.length > 0 ? (
                      pendingPackBatches.map((batch) => (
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
                          <TableCell>
                            <Chip icon={<Done />} label="Đã duyệt sạch" color="success" size="small" sx={{ fontWeight: 600 }} />
                          </TableCell>
                          <TableCell align="right" sx={{ pr: 3 }}>
                            <Button
                              variant="contained"
                              color="primary"
                              size="small"
                              startIcon={actionProgress[batch.batchId] ? <CircularProgress size={16} color="inherit" /> : <LocalShipping />}
                              onClick={() => handleGenerateQR(batch.batchId)}
                              disabled={actionProgress[batch.batchId]}
                              sx={{ borderRadius: 1.5, textTransform: 'none', fontWeight: 600 }}
                            >
                              Đóng gói & Tạo QR
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={7} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                          {loading ? 'Đang tải danh sách...' : 'Không có lô hàng được duyệt nào đang chờ đóng gói.'}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Card>
          ) : (
            /* Packed Batches Table */
            <Card sx={{ border: '1px solid rgba(255, 255, 255, 0.08)', bgcolor: '#112240', borderRadius: 3 }}>
              <TableContainer component={Paper} elevation={0} sx={{ bgcolor: 'transparent' }}>
                <Table sx={{ minWidth: 650 }}>
                  <TableHead sx={{ bgcolor: 'rgba(255,255,255,0.02)' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Mã lô hàng</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Loại quả</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Trang trại</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Sản lượng</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Ngày đóng gói</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Blockchain</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, color: 'text.primary', borderBottom: '1px solid rgba(255,255,255,0.08)', pr: 4 }}>Nhãn QR</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {packedBatches.map((batch) => {
                      const qr = qrMap.get(batch.batchId);
                      const tx = txMap.get(batch.batchId);
                      return (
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
                            {qr ? formatDate(qr.createdAt) : 'Chưa rõ'}
                          </TableCell>
                          <TableCell>
                            {tx ? (
                              <Chip
                                icon={<Verified style={{ color: '#4ade80' }} />}
                                label="Đã lên Blockchain"
                                color="success"
                                variant="outlined"
                                size="small"
                                clickable
                                component="a"
                                href={`https://sepolia.etherscan.io/tx/${tx.transactionHash}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                sx={{ fontWeight: 600, borderColor: '#2e7d32' }}
                              />
                            ) : (
                              <Button
                                variant="contained"
                                color="secondary"
                                size="small"
                                startIcon={actionProgress[batch.batchId] ? <CircularProgress size={14} color="inherit" /> : <CloudUpload />}
                                onClick={() => handlePublishToBlockchain(batch)}
                                disabled={actionProgress[batch.batchId]}
                                sx={{ 
                                  borderRadius: 1.5, 
                                  textTransform: 'none', 
                                  fontWeight: 600, 
                                  bgcolor: 'secondary.dark', 
                                  '&:hover': { bgcolor: 'secondary.main' } 
                                }}
                              >
                                Xuất bản Blockchain
                              </Button>
                            )}
                          </TableCell>
                          <TableCell align="right" sx={{ pr: 3 }}>
                            {qr && (
                              <Button
                                variant="outlined"
                                color="secondary"
                                size="small"
                                startIcon={<QrCode />}
                                onClick={() => handleOpenQRDialog(qr)}
                                sx={{ borderRadius: 1.5, textTransform: 'none', fontWeight: 600 }}
                              >
                                Xem mã QR
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                    {packedBatches.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={7} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                          {loading ? 'Đang tải danh sách...' : 'Chưa có lô hàng nào được đóng gói.'}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Card>
          )}
        </Container>

        {/* View QR Code & Print Tag Dialog */}
        <Dialog
          open={openQRDialog}
          onClose={handleCloseQRDialog}
          fullWidth
          maxWidth="xs"
          PaperProps={{
            sx: { bgcolor: '#112240', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 3 }
          }}
        >
          <DialogTitle sx={{ borderBottom: '1px solid rgba(255,255,255,0.05)', pb: 2, textAlign: 'center' }}>
            <Typography variant="h6" sx={{ fontWeight: 800 }}>
              Tem Truy Xuất Nguồn Gốc
            </Typography>
            <Typography variant="caption" color="secondary.light">
              Mã Lô: {selectedQR?.batchCode}
            </Typography>
          </DialogTitle>
          
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 4 }}>
            {selectedQR && (
              <Box sx={{ 
                p: 2, 
                bgcolor: '#ffffff', 
                borderRadius: 3, 
                boxShadow: '0 10px 15px -3px rgba(0,0,0,0.3)',
                mb: 3,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                width: 230,
                height: 230
              }}>
                <img 
                  src={selectedQR.qrimageUrl} 
                  alt="QR Code" 
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
              </Box>
            )}

            <Typography variant="body2" color="text.secondary" align="center" sx={{ px: 2, mb: 1 }}>
              Quét mã QR trên bằng điện thoại để xem toàn bộ nguồn gốc, trang trại sản xuất và nhật ký chăm sóc của lô trái cây sạch này.
            </Typography>

            {selectedQR && (
              <Button
                variant="text"
                color="secondary"
                size="small"
                endIcon={<OpenInNew />}
                href={selectedQR.qrcode}
                target="_blank"
                sx={{ textTransform: 'none', mb: 3 }}
              >
                Liên kết truy xuất công khai
              </Button>
            )}

            <Divider sx={{ width: '100%', mb: 3, bgcolor: 'rgba(255,255,255,0.05)' }} />

            <Stack direction="row" spacing={2} sx={{ width: '100%' }}>
              <Button
                variant="outlined"
                color="inherit"
                fullWidth
                startIcon={<Download />}
                onClick={() => handleDownloadQR(selectedQR?.qrimageUrl, selectedQR?.batchCode)}
                sx={{ borderRadius: 2, fontWeight: 600, borderColor: 'rgba(255,255,255,0.1)' }}
              >
                Tải ảnh
              </Button>
              <Button
                variant="contained"
                color="secondary"
                fullWidth
                startIcon={<Print />}
                onClick={() => handlePrintQR(selectedQR)}
                sx={{ borderRadius: 2, fontWeight: 600 }}
              >
                In nhãn
              </Button>
            </Stack>
          </DialogContent>
          
          <DialogActions sx={{ p: 2, borderTop: '1px solid rgba(255,255,255,0.05)', justifyContent: 'center' }}>
            <Button onClick={handleCloseQRDialog} color="inherit" sx={{ color: 'text.secondary' }}>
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

export default EnterpriseDashboard;
