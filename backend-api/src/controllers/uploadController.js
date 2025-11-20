const supabase = require('../config/db');

const uploadImage = async (req, res) => {
    try {
        const file = req.file;
        if (!file) return res.status(400).json({ message: 'Tidak ada file yang diupload' });

        // 1. Buat nama file unik (misal: 170988_nasi-goreng.jpg)
        const fileName = `${Date.now()}_${file.originalname.replace(/\s/g, '_')}`;

        // 2. Upload ke Supabase Storage
        // Ingat: 'menu-images' harus sesuai nama bucket di dashboard
        const { data, error } = await supabase.storage
            .from('menu-images')
            .upload(fileName, file.buffer, {
                contentType: file.mimetype
            });

        if (error) throw error;

        // 3. Ambil Public URL
        const { data: urlData } = supabase.storage
            .from('menu-images')
            .getPublicUrl(fileName);

        // 4. Kirim URL balik ke Frontend
        res.json({ url: urlData.publicUrl });

    } catch (error) {
        console.error("Upload Error:", error);
        res.status(500).json({ message: 'Gagal upload gambar', error: error.message });
    }
};

module.exports = { uploadImage };