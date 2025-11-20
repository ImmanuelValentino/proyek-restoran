const supabase = require('../config/db');
const jwt = require('jsonwebtoken');

// KUNCI RAHASIA (Idealnya taruh di .env, tapi hardcode dulu gpp buat belajar)
const JWT_SECRET = 'kunci_rahasia_negara_api_12345';

const login = async (req, res) => {
    const { username, password } = req.body;

    try {
        // 1. Cari user di database
        const { data: users, error } = await supabase
            .from('pengguna')
            .select('*')
            .eq('username', username)
            .single();

        // 2. Cek apakah user ketemu & password cocok
        // (Catatan: Di app asli, password harus di-hash pakai bcrypt. Ini versi simple dulu)
        if (!users || users.password_hash !== password) {
            return res.status(401).json({ message: 'Username atau Password salah!' });
        }

        // 3. Kalau benar, buatkan Token (Tiket)
        const token = jwt.sign(
            { id: users.user_id, role: users.role },
            JWT_SECRET,
            { expiresIn: '12h' } // Token berlaku 12 jam
        );

        // 4. Kirim token ke frontend
        res.json({
            message: 'Login berhasil',
            token: token,
            user: { username: users.username, role: users.role }
        });

    } catch (error) {
        res.status(500).json({ message: 'Error server', error: error.message });
    }
};

module.exports = { login };