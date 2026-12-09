require('dotenv').config();
const dns = require('node:dns');
try { dns.setDefaultResultOrder('ipv4first'); } catch (e) { }

const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

// Import Routes
const menuRoutes = require('./src/routes/menuRoutes');
const orderRoutes = require('./src/routes/orderRoutes');
const authRoutes = require('./src/routes/authRoutes');
const uploadRoutes = require('./src/routes/uploadRoutes');
const paymentRoutes = require('./src/routes/paymentRoutes');

const app = express();
const server = http.createServer(app);

// Setup Socket.io
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Middleware Socket
app.use((req, res, next) => {
    req.io = io;
    next();
});

// Pasang Routes
app.use('/api/menu', menuRoutes);
app.use('/api/pesanan', orderRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/payment', paymentRoutes);

io.on('connection', (socket) => {
    console.log('⚡ User Connect:', socket.id);
});

app.get('/', (req, res) => {
    res.send('Server POS Jalan!');
});

server.listen(PORT, () => {
    console.log(`Server Express jalan di http://localhost:${PORT}`);
});