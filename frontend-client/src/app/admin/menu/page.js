"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
    getMenus,
    createMenu,
    updateMenu,
    deleteMenu,
    fileToDataUrl,
    resetDemoData,
} from "@/lib/browserDb";

export default function AdminMenuPage() {
    const router = useRouter();
    const [menus, setMenus] = useState([]);
    const [loading, setLoading] = useState(true);

    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState(null);
    const [formData, setFormData] = useState({
        nama_menu: "",
        harga: "",
        deskripsi: "",
        kategori_id: 1,
        gambar_url: ""
    });

    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem("pos_token");
        if (!token) {
            router.push("/login");
            return;
        }
        fetchMenus();
    }, [router]);

    const fetchMenus = async () => {
        try {
            const data = await getMenus();
            setMenus(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploading(true);
        try {
            const dataUrl = await fileToDataUrl(file);
            setFormData((prev) => ({ ...prev, gambar_url: dataUrl }));
        } catch (error) {
            console.error("Gagal proses gambar:", error);
            alert("Gagal memproses gambar.");
        } finally {
            setUploading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEditing) {
                await updateMenu(editId, formData);
                alert("Menu berhasil diupdate!");
            } else {
                await createMenu(formData);
                alert("Menu baru berhasil ditambahkan!");
            }
            resetForm();
            fetchMenus();
        } catch (error) {
            console.error(error);
            alert("Gagal menyimpan menu.");
        }
    };

    const handleDelete = async (id) => {
        if (confirm("Yakin mau hapus menu ini?")) {
            try {
                await deleteMenu(id);
                fetchMenus();
            } catch (error) {
                console.error(error);
                alert("Gagal menghapus menu.");
            }
        }
    };

    const handleResetDemo = async () => {
        if (confirm("Reset semua menu & pesanan ke data demo awal?")) {
            await resetDemoData();
            fetchMenus();
            alert("Data demo berhasil direset!");
        }
    };

    const handleEditClick = (menu) => {
        setIsEditing(true);
        setEditId(menu.menu_id);
        setFormData({
            nama_menu: menu.nama_menu,
            harga: menu.harga,
            deskripsi: menu.deskripsi || "",
            kategori_id: menu.kategori_id || 1,
            gambar_url: menu.gambar_url || ""
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const resetForm = () => {
        setIsEditing(false);
        setEditId(null);
        setFormData({ nama_menu: "", harga: "", deskripsi: "", kategori_id: 1, gambar_url: "" });
        const fileInput = document.getElementById("fileInput");
        if (fileInput) fileInput.value = "";
    };

    return (
        <div className="min-h-screen bg-gray-100 p-4 md:p-8">
            <div className="max-w-6xl mx-auto">
                <div className="flex flex-wrap justify-between items-center gap-3 mb-8">
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-800">🛠️ Admin: Kelola Menu</h1>
                    <div className="flex items-center gap-4">
                        <button
                            onClick={handleResetDemo}
                            className="text-xs bg-gray-200 hover:bg-gray-300 text-gray-700 px-3 py-2 rounded-lg font-bold transition"
                        >
                            🔄 Reset Data Demo
                        </button>
                        <button onClick={() => router.push("/kasir")} className="text-blue-600 hover:underline font-medium">
                            ← Kembali ke Kasir
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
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
                                    className="w-full border border-gray-300 p-2 rounded mt-1 focus:ring-2 focus:ring-blue-500 outline-none transition text-gray-900"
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
                                    className="w-full border border-gray-300 p-2 rounded mt-1 focus:ring-2 focus:ring-blue-500 outline-none transition text-gray-900"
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
                                    className="w-full border border-gray-300 p-2 rounded mt-1 focus:ring-2 focus:ring-blue-500 outline-none transition text-gray-900"
                                    rows="3"
                                    placeholder="Deskripsi singkat menu..."
                                ></textarea>
                            </div>

                            <div className="bg-gray-50 p-3 rounded-lg border border-dashed border-gray-300">
                                <label className="block text-sm font-bold text-gray-700 mb-2">Foto Makanan (Disimpan di Browser)</label>

                                {formData.gambar_url ? (
                                    <div className="mb-3 relative group">
                                        <img
                                            src={formData.gambar_url}
                                            alt="Preview"
                                            className="w-full h-40 object-cover rounded-md border"
                                        />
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
                                        Memproses gambar...
                                    </div>
                                )}

                                <input type="hidden" name="gambar_url" value={formData.gambar_url} />
                            </div>

                            <div className="pt-4 flex gap-2">
                                <button
                                    type="submit"
                                    disabled={uploading}
                                    className={`flex-1 py-3 rounded-lg font-bold text-white shadow-md transition-all active:scale-95 ${isEditing ? "bg-orange-500 hover:bg-orange-600" : "bg-blue-600 hover:bg-blue-700"} disabled:bg-gray-400 disabled:cursor-not-allowed`}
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
                                                    Rp {parseInt(menu.harga, 10).toLocaleString("id-ID")}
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
