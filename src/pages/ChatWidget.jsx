import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  IconButton,
  Paper,
  Typography,
  TextField,
  InputAdornment,
  Avatar,
  Stack,
  CircularProgress,
  Slide,
  Divider,
  Fab
} from '@mui/material';
import {
  SmartToy,
  Send,
  Close,
  Chat
} from '@mui/icons-material';
import API from '../services/api';

function ChatWidget({ batchId, fruitName }) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'ai',
      text: `Xin chào! Tôi là Trợ lý ảo của hệ thống FruitChain. Tôi có thể giúp gì cho bạn về thông tin của lô ${fruitName || 'hoa quả'} này?`
    }
  ]);

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (e) => {
    if (e) e.preventDefault();
    if (!question.trim() || loading) return;

    const userQuestion = question.trim();
    setQuestion('');
    
    // Add user message
    const userMsgId = Date.now();
    setMessages(prev => [
      ...prev,
      { id: userMsgId, sender: 'user', text: userQuestion }
    ]);

    setLoading(true);

    try {
      // Call Backend API
      const response = await API.post('/api/ai/ask', {
        batchId: Number(batchId),
        question: userQuestion
      });

      // Add AI reply
      setMessages(prev => [
        ...prev,
        { 
          id: Date.now() + 1, 
          sender: 'ai', 
          text: response.data.answer || 'Xin lỗi, hiện tại tôi gặp sự cố khi xử lý câu hỏi này.' 
        }
      ]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [
        ...prev,
        { 
          id: Date.now() + 1, 
          sender: 'ai', 
          text: 'Rất tiếc, đã xảy ra lỗi kết nối đến máy chủ AI. Bạn vui lòng thử lại sau.' 
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ position: 'fixed', bottom: 24, right: 24, zIndex: 1000 }}>
      {/* Floating Action Button to Open Chat */}
      {!open && (
        <Fab 
          color="secondary" 
          aria-label="chat"
          onClick={() => setOpen(true)}
          sx={{ 
            boxShadow: '0 4px 20px rgba(0, 176, 255, 0.4)',
            transition: 'transform 0.2s',
            '&:hover': { transform: 'scale(1.1)' }
          }}
        >
          <Chat />
        </Fab>
      )}

      {/* Chat Window Panel */}
      <Slide direction="up" in={open} mountOnEnter unmountOnExit>
        <Paper
          elevation={12}
          sx={{
            width: { xs: 320, sm: 360 },
            height: 480,
            borderRadius: 4,
            border: '1px solid rgba(27, 94, 32, 0.08)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            bgcolor: 'background.paper',
            boxShadow: '0 12px 40px rgba(0,0,0,0.5)'
          }}
        >
          {/* Header */}
          <Box sx={{ p: 2, bgcolor: 'rgba(27, 94, 32, 0.01)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(27, 94, 32, 0.08)' }}>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Avatar sx={{ bgcolor: 'secondary.dark' }}>
                <SmartToy sx={{ color: 'secondary.light' }} />
              </Avatar>
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'text.primary' }}>
                  AI Trợ lý nguồn gốc
                </Typography>
                <Typography variant="caption" color="success.light" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'success.light' }} />
                  Đang trực tuyến
                </Typography>
              </Box>
            </Stack>
            <IconButton size="small" onClick={() => setOpen(false)} sx={{ color: 'text.secondary' }}>
              <Close fontSize="small" />
            </IconButton>
          </Box>

          {/* Messages Body */}
          <Box sx={{ flexGrow: 1, p: 2, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {messages.map((msg) => (
              <Box
                key={msg.id}
                sx={{
                  alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '85%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: msg.sender === 'user' ? 'flex-end' : 'flex-start'
                }}
              >
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: msg.sender === 'user' ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
                    bgcolor: msg.sender === 'user' ? 'primary.dark' : 'rgba(255,255,255,0.04)',
                    border: msg.sender === 'user' ? 'none' : '1px solid rgba(255,255,255,0.05)',
                    color: 'text.primary',
                    boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
                  }}
                >
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-line', lineHeight: 1.5 }}>
                    {msg.text}
                  </Typography>
                </Box>
                <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.7rem', px: 0.5 }}>
                  {msg.sender === 'user' ? 'Bạn' : 'AI Agent'}
                </Typography>
              </Box>
            ))}
            
            {/* Loading Indicator */}
            {loading && (
              <Box sx={{ alignSelf: 'flex-start', display: 'flex', gap: 1, alignItems: 'center', bgcolor: 'rgba(27, 94, 32, 0.01)', p: 1.5, borderRadius: 3 }}>
                <CircularProgress size={16} color="secondary" />
                <Typography variant="caption" color="text.secondary">AI đang soạn câu trả lời...</Typography>
              </Box>
            )}
            
            <div ref={messagesEndRef} />
          </Box>

          <Divider sx={{ bgcolor: 'rgba(27, 94, 32, 0.05)' }} />

          {/* Input Footer */}
          <Box component="form" onSubmit={handleSend} sx={{ p: 2, bgcolor: 'rgba(0,0,0,0.1)' }}>
            <TextField
              fullWidth
              size="small"
              placeholder="Hỏi AI về lô hoa quả này..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              disabled={loading}
              autoComplete="off"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton 
                      type="submit" 
                      color="secondary" 
                      disabled={!question.trim() || loading}
                      size="small"
                    >
                      <Send fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ),
                sx: { 
                  borderRadius: 3, 
                  bgcolor: 'background.default',
                  border: '1px solid rgba(27, 94, 32, 0.08)',
                  '& fieldset': { border: 'none' }
                }
              }}
            />
          </Box>
        </Paper>
      </Slide>
    </Box>
  );
}

export default ChatWidget;
