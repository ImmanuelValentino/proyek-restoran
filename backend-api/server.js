require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http'); // <--- 1. Import HTTP
const { Server } = require('socket.io'); // <--- 2. Import Socket.io

const menuRoutes = require('./src/routes/menuRoutes');
const orderRoutes = require('./src/routes/orderRoutes');
const authRoutes = require('./src/routes/authRoutes');
const uploadRoutes = require('./src/routes/uploadRoutes');

const app = express();
const server = http.createServer(app); // <--- 3. Bungkus app dengan server HTTP

// 4. Inisialisasi Socket.io
const io = new Server(server, {
    cors: {
        origin: "*", // Izinkan koneksi dari mana saja (Frontend nanti)
        methods: ["GET", "POST"]
    }
});

const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// 5. Middleware agar 'io' bisa dipakai di Controller
app.use((req, res, next) => {
    req.io = io;
    next();
});

// Gunakan Route
app.use('/api/menu', menuRoutes);
app.use('/api/pesanan', orderRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/upload', uploadRoutes);


// Event saat ada client connect (Untuk debugging)
io.on('connection', (socket) => {
    console.log('⚡ User terkoneksi ke Socket.io:', socket.id);

    socket.on('disconnect', () => {
        console.log('User disconnect');
    });
});

// Endpoint tes biasa
app.get('/', (req, res) => {
    res.send('Server POS Siap!');
});

// 6. PENTING: Ganti app.listen jadi server.listen
server.listen(PORT, () => {
    console.log(`Server Express + Socket.io jalan di http://localhost:${PORT}`);
});