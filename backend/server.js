require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');

const db = require('./config/db');
const logger = require('./middleware/logger');
const { errorHandler, notFound } = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const vehicleRoutes = require('./routes/vehicleRoutes');
const rentalRoutes = require('./routes/rentalRoutes');

db.connectDB();

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL || '*', credentials: true },
});
app.set('io', io); // supaya controller bisa emit event lewat req.app.get('io')

app.use(cors({ origin: process.env.CLIENT_URL || '*', credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use(logger);

app.use(express.static(path.join(__dirname, '..', 'frontend', 'public')));

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/rentals', rentalRoutes);

app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Server berjalan normal.' });
});

io.on('connection', (socket) => {
  console.log(`[SOCKET] Client terhubung: ${socket.id}`);
  socket.on('disconnect', () => console.log(`[SOCKET] Client terputus: ${socket.id}`));
});

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`[SERVER] Berjalan di port ${PORT}`));
