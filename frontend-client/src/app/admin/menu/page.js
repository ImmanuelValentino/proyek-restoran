"use client";
import { useState, useEffect } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

export default function AdminMenuPage() {
    const router = useRouter();
    const [menus, setMenus] = useState([]);
    const [loading, setLoading] = useState(true);

    // State Form
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState(null);
    const [formData, setFormData] = useState({
        nama_menu: "",
        harga: "",
        deskripsi: "",
        kategori_id: 1,
        gambar_url: "" // Nanti diisi otomatis oleh hasil upload
    });

    // State khusus untuk proses upload
    const [uploading, setUploading] = useState(false);

    // 1. Cek Login & Ambil Data
    useEffect(() => {
        const token = localStorage.getItem("pos_token");
        if (!token) router.push("/login");
        fetchMenus();
    }, []);

    const fetchMenus = async () => {
        try {
            const res = await axios.get("http://localhost:5000/api/menu");
            setMenus(res.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // --- FUNGSI BARU: HANDLE UPLOAD FILE ---
    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploading(true); // Nyalakan loading indicator

        const formPayload = new FormData();
        formPayload.append('image', file); // 'image' harus sama dengan di uploadRoutes.js backend

        try {
            // Kirim ke Backend kita
            const res = await axios.post("http://localhost:5000/api/upload", formPayload, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            // Sukses! Masukkan URL dari backend ke state form
            setFormData(prev => ({ ...prev, gambar_url: res.data.url }));
            alert("Upload gambar berhasil!");
        } catch (error) {
            console.error("Gagal upload:", error);
            alert("Gagal upload gambar. Cek backend/internet.");
        } finally {
            setUploading(false); // Matikan loading
        }
    };
    // ---------------------------------------

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEditing) {
                await axios.put(`http://localhost:5000/api/menu/${editId}`, formData);
                alert("Menu berhasil diupdate!");
            } else {
                await axios.post("http://localhost:5000/api/menu", formData);
                alert("Menu baru berhasil ditambahkan!");
            }
            resetForm();
            fetchMenus();
        } catch (error) {
            alert("Gagal menyimpan menu.");
        }
    };

    const handleDelete = async (id) => {
        if (confirm("Yakin mau hapus menu ini?")) {
            try {
                await axios.delete(`http://localhost:5000/api/menu/${id}`);
                fetchMenus();
            } catch (error) {
                alert("Gagal menghapus menu.");
            }
        }
    };

    const handleEditClick = (menu) => {
        setIsEditing(true);
        setEditId(menu.menu_id);
        setFormData({
            nama_menu: menu.nama_menu,
            harga: menu.harga,
            deskripsi: menu.deskripsi,
            kategori_id: 1,
            gambar_url: menu.gambar_url || ""
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const resetForm = () => {
        setIsEditing(false);
        setEditId(null);
        setFormData({ nama_menu: "", harga: "", deskripsi: "", kategori_id: 1, gambar_url: "" });
        // Reset input file manual
        const fileInput = document.getElementById("fileInput");
        if (fileInput) fileInput.value = "";
    };

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">🛠️ Admin: Kelola Menu</h1>
                    <button onClick={() => router.push('/kasir')} className="text-blue-600 hover:underline font-medium">
                        ← Kembali ke Kasir
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* --- KOLOM KIRI: FORM INPUT --- */}
                    <div className="bg-white p-6 rounded-xl shadow-md h-fit sticky top-8">
                        <h2 className="text-xl font-bold mb-4 text-gray-700 border-b pb-2">
                            {isEditing ? "✏️ Edit Menu" : "➕ Tambah Menu Baru"}
                        </h2>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Nama Menu</label>
                                <input
                                    type="text"
                                    name="nama_menu"
                                    value={formData.nama_menu}
                                    onChange={handleChange}
                                    className="w-full border border-gray-300 p-2 rounded mt-1 focus:ring-2 focus:ring-blue-500 outline-none transition"
                                    placeholder="Contoh: Nasi Goreng"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Harga (Rp)</label>
                                <input
                                    type="number"
                                    name="harga"
                                    value={formData.harga}
                                    onChange={handleChange}
                                    className="w-full border border-gray-300 p-2 rounded mt-1 focus:ring-2 focus:ring-blue-500 outline-none transition"
                                    placeholder="Contoh: 15000"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Deskripsi</label>
                                <textarea
                                    name="deskripsi"
                                    value={formData.deskripsi}
                                    onChange={handleChange}
                                    className="w-full border border-gray-300 p-2 rounded mt-1 focus:ring-2 focus:ring-blue-500 outline-none transition"
                                    rows="3"
                                    placeholder="Deskripsi singkat menu..."
                                ></textarea>
                            </div>

                            {/* INPUT GAMBAR (FILE UPLOAD) */}
                            <div className="bg-gray-50 p-3 rounded-lg border border-dashed border-gray-300">
                                <label className="block text-sm font-bold text-gray-700 mb-2">Foto Makanan</label>

                                {/* Preview Gambar */}
                                {formData.gambar_url ? (
                                    <div className="mb-3 relative group">
                                        <img
                                            src={formData.gambar_url}
                                            alt="Preview"
                                            className="w-full h-40 object-cover rounded-md border"
                                        />
                                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all"></div>
                                        <p className="text-xs text-green-600 mt-1 font-bold">✓ Gambar siap digunakan</p>
                                    </div>
                                ) : (
                                    <div className="text-xs text-gray-400 mb-2">Belum ada gambar dipilih</div>
                                )}

                                <input
                                    id="fileInput"
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileChange}
                                    className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                                />

                                {uploading && (
                                    <div className="flex items-center gap-2 mt-2 text-orange-500 text-xs font-bold animate-pulse">
                                        <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                                        Sedang mengupload ke Supabase...
                                    </div>
                                )}

                                {/* Input Hidden untuk menyimpan URL hasil upload */}
                                <input type="hidden" name="gambar_url" value={formData.gambar_url} />
                            </div>

                            <div className="pt-4 flex gap-2">
                                <button
                                    type="submit"
                                    disabled={uploading}
                                    className={`flex-1 py-3 rounded-lg font-bold text-white shadow-md transition-all active:scale-95 ${isEditing ? 'bg-orange-500 hover:bg-orange-600' : 'bg-blue-600 hover:bg-blue-700'} disabled:bg-gray-400 disabled:cursor-not-allowed`}
                                >
                                    {isEditing ? "Simpan Perubahan" : "Tambah Menu"}
                                </button>
                                {isEditing && (
                                    <button
                                        type="button"
                                        onClick={resetForm}
                                        className="px-4 py-3 bg-gray-200 hover:bg-gray-300 rounded-lg text-gray-700 font-bold transition"
                                    >
                                        Batal
                                    </button>
                                )}
                            </div>
                        </form>
                    </div>

                    {/* --- KOLOM KANAN: TABEL DAFTAR MENU --- */}
                    <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-md">
                        <h2 className="text-xl font-bold mb-4 text-gray-700 border-b pb-2">📋 Daftar Menu Saat Ini</h2>

                        {loading ? (
                            <div className="text-center py-10 text-gray-500">Sedang memuat data...</div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-gray-100 border-b text-gray-600 uppercase text-xs tracking-wider">
                                            <th className="p-4 rounded-tl-lg">Gambar</th>
                                            <th className="p-4">Detail Menu</th>
                                            <th className="p-4">Harga</th>
                                            <th className="p-4 text-center rounded-tr-lg">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-gray-700">
                                        {menus.map((menu) => (
                                            <tr key={menu.menu_id} className="border-b hover:bg-blue-50 transition-colors last:border-b-0">
                                                <td className="p-4">
                                                    <img
                                                        src={menu.gambar_url || "https://placehold.co/50x50?text=No+Img"}
                                                        alt={menu.nama_menu}
                                                        className="w-16 h-16 object-cover rounded-lg shadow-sm bg-gray-200"
                                                    />
                                                </td>
                                                <td className="p-4">
                                                    <p className="font-bold text-gray-800 text-lg">{menu.nama_menu}</p>
                                                    <p className="text-sm text-gray-500 line-clamp-2 max-w-xs">{menu.deskripsi}</p>
                                                </td>
                                                <td className="p-4 font-semibold text-orange-600">
                                                    Rp {parseInt(menu.harga).toLocaleString("id-ID")}
                                                </td>
                                                <td className="p-4">
                                                    <div className="flex justify-center items-center gap-2">
                                                        <button
                                                            onClick={() => handleEditClick(menu)}
                                                            className="bg-yellow-100 hover:bg-yellow-200 text-yellow-700 px-3 py-2 rounded-lg text-xs font-bold transition"
                                                        >
                                                            EDIT ✏️
                                                        </button>
                                                        <button
                                                            onClick={() => handleDelete(menu.menu_id)}
                                                            className="bg-red-100 hover:bg-red-200 text-red-700 px-3 py-2 rounded-lg text-xs font-bold transition"
                                                        >
                                                            HAPUS 🗑️
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}

                                        {menus.length === 0 && (
                                            <tr>
                                                <td colSpan="4" className="text-center p-8 text-gray-400 italic">
                                                    Belum ada menu. Silakan tambah menu baru di sebelah kiri.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                </div>
            </div>
        </div>
    );
}