import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import connectDB from './config/database.js';
import authRoutes from './routes/auth.js';
import submissionRoutes from './routes/submissions.js';
import gamificationRoutes from './routes/gamification.js';
import communityRoutes from './routes/community.js';
import leaderboardRoutes from './routes/leaderboards.js';
import groupRoutes from './routes/groups.js';
import { startCronJobs } from './cron/scheduler.js';
import { createServer } from 'http';
import { Server } from 'socket.io';

console.log("ANTHROPIC_API_KEY:", process.env.ANTHROPIC_API_KEY);

// Initialize express
const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Only start cron jobs if not in test environment
if (process.env.NODE_ENV !== 'test') {
  startCronJobs();
}

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.trim() : 'http://localhost:5173',
  credentials: true
}));
app.use(express.json({ limit: '10mb' })); // Increased limit for code submissions
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check route
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok',
    message: 'CodeMentor API is running',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/submissions', submissionRoutes);
app.use('/api/gamification', gamificationRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/leaderboards', leaderboardRoutes);
app.use('/api/groups', groupRoutes);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ 
    success: false,
    message: 'Route not found' 
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ 
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Create HTTP server
const httpServer = createServer(app);

// Setup Socket.io
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.trim() : 'http://localhost:5173',
    methods: ['GET', 'POST']
  }
});

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  socket.on('join_group', (groupId) => {
    socket.join(groupId);
    console.log(`User joined group: ${groupId}`);
  });

  socket.on('send_message', (data) => {
    // data: { groupId, message, senderId, senderName }
    io.to(data.groupId).emit('receive_message', data);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected');
  });
});

// Start server
httpServer.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════╗
║   🚀 CodeMentor AI Backend API       ║
║   Environment: ${process.env.NODE_ENV || 'development'}              ║
║   Port: ${PORT}                         ║
║   URL: http://localhost:${PORT}         ║
╚═══════════════════════════════════════╝
  `);
});

export default app;
