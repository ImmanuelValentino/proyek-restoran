"use client";
import { useState, useEffect, Suspense } from "react";
import axios from "axios";
import { useSearchParams } from "next/navigation";

// 1. Komponen Utama (Logic Menu & Cart)
function MenuContent() {
  const searchParams = useSearchParams();
  // Ambil nomor meja dari URL (contoh: /?meja=5), kalau tidak ada default ke 1
  const mejaId = searchParams.get("meja") || 1;

  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState([]); // State untuk keranjang
  const [isOrdering, setIsOrdering] = useState(false); // State loading saat checkout

  // Ambil Menu dari Backend saat halaman dibuka
  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/menu");
        setMenus(response.data);
        setLoading(false);
      } catch (error) {
        console.error("Gagal ambil menu:", error);
        setLoading(false);
      }
    };
    fetchMenu();
  }, []);

  // Fungsi Tambah ke Keranjang
  const addToCart = (menu) => {
    setCart((prevCart) => {
      // Cek apakah item sudah ada di keranjang
      const existingItem = prevCart.find((item) => item.menu_id === menu.menu_id);

      if (existingItem) {
        // Jika ada, tambahkan jumlahnya
        return prevCart.map((item) =>
          item.menu_id === menu.menu_id
            ? { ...item, jumlah: item.jumlah + 1 }
            : item
        );
      } else {
        // Jika belum, masukkan item baru
        return [...prevCart, { ...menu, jumlah: 1 }];
      }
    });
  };

  // Hitung Total Harga & Item
  const totalHarga = cart.reduce((total, item) => total + (item.harga * item.jumlah), 0);
  const totalItem = cart.reduce((total, item) => total + item.jumlah, 0);

  // Fungsi Checkout (Kirim ke Backend)
  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setIsOrdering(true);

    // Format data sesuai permintaan Backend API
    const payload = {
      meja_id: parseInt(mejaId), // Gunakan ID Meja dari URL
      items: cart.map((item) => ({
        menu_id: item.menu_id,
        jumlah: item.jumlah,
        harga: item.harga // Sertakan harga saat ini
      })),
    };

    try {
      // Kirim POST request
      const response = await axios.post("http://localhost:5000/api/pesanan", payload);

      alert(`✅ Pesanan Berhasil untuk Meja ${mejaId}!\nID Order: ${response.data.order_id}`);
      setCart([]); // Kosongkan keranjang setelah sukses
    } catch (error) {
      console.error("Gagal pesan:", error);
      alert("❌ Gagal membuat pesanan. Pastikan Backend menyala.");
    } finally {
      setIsOrdering(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-32"> {/* Padding bawah besar agar tidak tertutup cart */}
      <div className="max-w-md mx-auto bg-white min-h-screen shadow-xl relative">

        {/* --- Header --- */}
        <div className="bg-white p-4 sticky top-0 z-10 shadow-sm border-b flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-gray-800">Restoran Enak 🍝</h1>
            <p className="text-xs text-gray-500">Silakan pilih menu favoritmu</p>
          </div>
          {/* Penanda Nomor Meja */}
          <div className="bg-orange-100 border border-orange-200 px-3 py-1 rounded-lg text-center">
            <p className="text-[10px] text-orange-600 font-bold uppercase">Meja Anda</p>
            <p className="text-xl font-extrabold text-orange-700 leading-none">{mejaId}</p>
          </div>
        </div>

        {/* --- Konten Menu --- */}
        <div className="p-4">
          {loading ? (
            <div className="text-center py-10 space-y-2">
              <div className="animate-spin w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full mx-auto"></div>
              <p className="text-gray-500 text-sm">Sedang mengambil menu...</p>
            </div>
          ) : (
            <div className="space-y-4">
              {menus.map((item) => (
                <div
                  key={item.menu_id}
                  className="flex border rounded-xl overflow-hidden shadow-sm bg-white hover:shadow-md transition-shadow duration-200"
                >
                  {/* Gambar Menu */}
                  <img
                    src={item.gambar_url || "https://placehold.co/150x150?text=No+Image"}
                    alt={item.nama_menu}
                    className="w-28 h-28 object-cover bg-gray-100"
                    onError={(e) => { e.target.src = "https://placehold.co/150x150?text=No+Image"; }}
                  />

                  {/* Detail Menu */}
                  <div className="p-3 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <h2 className="font-bold text-gray-800 text-sm line-clamp-2 leading-snug">
                          {item.nama_menu}
                        </h2>
                        {/* Badge Kategori (Opsional) */}
                        <span className="text-[10px] bg-gray-100 text-gray-600 px-1.5 rounded ml-1 whitespace-nowrap">
                          {item.nama_kategori}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                        {item.deskripsi}
                      </p>
                    </div>

                    <div className="flex justify-between items-end mt-2">
                      <span className="text-orange-600 font-bold text-base">
                        Rp {parseInt(item.harga).toLocaleString("id-ID")}
                      </span>
                      <button
                        onClick={() => addToCart(item)}
                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-1.5 rounded-lg text-xs font-bold shadow active:scale-95 transition-transform"
                      >
                        TAMBAH +
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* --- Floating Cart (Muncul jika ada item) --- */}
        {cart.length > 0 && (
          <div className="fixed bottom-0 left-0 right-0 z-50 p-4">
            <div className="max-w-md mx-auto bg-white rounded-xl shadow-[0_0_15px_rgba(0,0,0,0.1)] border border-gray-100 overflow-hidden">
              <div className="p-4 flex justify-between items-center">
                <div>
                  <p className="text-gray-500 text-xs font-medium mb-1">{totalItem} Item di keranjang</p>
                  <p className="text-xl font-extrabold text-gray-900 leading-none">
                    Rp {totalHarga.toLocaleString("id-ID")}
                  </p>
                </div>
                <button
                  onClick={handleCheckout}
                  disabled={isOrdering}
                  className={`px-6 py-3 rounded-lg font-bold shadow-md text-white transition-all ${isOrdering
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-orange-600 hover:bg-orange-700 active:scale-95"
                    }`}
                >
                  {isOrdering ? (
                    <span className="flex items-center gap-2">
                      <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></span>
                      Proses...
                    </span>
                  ) : (
                    "PESAN SEKARANG ➤"
                  )}
                </button>
              </div>
              {/* List Item Singkat (Opsional, untuk UX lebih bagus) */}
              <div className="bg-orange-50 px-4 py-2 text-[10px] text-orange-800 truncate border-t border-orange-100">
                Pesanan Anda: {cart.map(c => `${c.jumlah}x ${c.nama_menu}`).join(', ')}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

// 2. Export Default dengan Wrapper Suspense
// Ini WAJIB di Next.js App Router jika menggunakan useSearchParams
export default function Home() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-500 font-medium animate-pulse">Sedang memuat data meja...</p>
      </div>
    }>
      <MenuContent />
    </Suspense>
  );
}