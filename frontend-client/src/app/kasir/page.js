"use client";
import { useState, useEffect } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import { useRouter } from "next/navigation";

export default function KasirDashboard() {
    const router = useRouter();
    const [orders, setOrders] = useState([]);
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        // Cek apakah ada token di saku celana (localStorage)
        const token = localStorage.getItem("pos_token");

        if (!token) {
            // Kalau tidak ada, tendang ke login
            alert("Eits! Anda harus login dulu.");
            router.push("/login");
        }
    }, []);
    // 1. Setup Socket.io (Realtime Listener)
    useEffect(() => {
        // Hubungkan ke Backend (Port 5000)
        const socketInstance = io("http://localhost:5000");

        socketInstance.on("connect", () => {
            setIsConnected(true);
            console.log("Terhubung ke Socket Server!");
        });

        // SAAT ADA PESANAN BARU:
        socketInstance.on("new_order", (newOrder) => {
            // Mainkan suara notifikasi (Opsional)
            const audio = new Audio("https://www.soundjay.com/buttons/sounds/button-3.mp3");
            audio.play().catch(e => console.log("Audio error:", e));

            alert(`🔔 PESANAN BARU! Meja: ${newOrder.meja_id}`);

            // Tambahkan pesanan baru ke paling atas list
            // Karena format data socket dari backend agak beda (belum ada detail menu lengkap),
            // cara paling aman adalah refresh data dari API agar lengkap.
            fetchOrders();
        });

        socketInstance.on("disconnect", () => {
            setIsConnected(false);
        });

        // Bersihkan koneksi saat halaman ditutup
        return () => {
            socketInstance.disconnect();
        };
    }, []);

    // 2. Fetch Data Pesanan Awal (Load Pertama kali)
    const fetchOrders = async () => {
        try {
            const response = await axios.get("http://localhost:5000/api/pesanan");
            setOrders(response.data);
        } catch (error) {
            console.error("Gagal ambil order:", error);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    // 3. Fungsi Update Status (Tombol Aksi)
    const updateStatus = async (orderId, newStatus) => {
        try {
            await axios.put(`http://localhost:5000/api/pesanan/${orderId}/status`, {
                status: newStatus,
            });
            // Refresh tampilan setelah update
            fetchOrders();
        } catch (error) {
            alert("Gagal update status");
            console.error(error);
        }
    };

    // Helper untuk warna badge status
    const getStatusColor = (status) => {
        switch (status) {
            case "pending": return "bg-yellow-100 text-yellow-800";
            case "confirmed": return "bg-blue-100 text-blue-800";
            case "serving": return "bg-purple-100 text-purple-800";
            case "completed": return "bg-green-100 text-green-800";
            case "cancelled": return "bg-red-100 text-red-800";
            default: return "bg-gray-100 text-gray-800";
        }
    };

    const handleLogout = () => {
        // Hapus token tiket
        localStorage.removeItem("pos_token");
        // Tendang ke halaman login
        router.push("/login");
    };

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">👨‍🍳 Dashboard Dapur & Kasir</h1>
                    <div className={`px-4 py-2 rounded-full text-sm font-bold ${isConnected ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                        {isConnected ? "● LIVE SYSTEM" : "○ DISCONNECTED"}
                    </div>
                    <button
                        onClick={handleLogout}
                        className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded font-bold text-sm transition"
                    >
                        KELUAR 🚪
                    </button>
                </div>

                <div className="grid gap-6">
                    {orders.map((order) => (
                        <div key={order.pesanan_id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                            {/* Header Order */}
                            <div className="bg-gray-50 p-4 border-b flex justify-between items-center">
                                <div>
                                    <span className="font-bold text-lg text-gray-800">Meja {order.nomor_meja?.nomor_meja || order.meja_id}</span>
                                    <span className="text-gray-500 text-sm ml-3">ID: #{order.pesanan_id}</span>
                                    <p className="text-xs text-gray-400">
                                        {new Date(order.waktu_pesanan).toLocaleString()}
                                    </p>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${getStatusColor(order.status_pesanan)}`}>
                                    {order.status_pesanan}
                                </span>
                            </div>

                            {/* Body Order (Menu List) */}
                            <div className="p-4">
                                <ul className="space-y-2 mb-4">
                                    {order.items && order.items.map((item, idx) => (
                                        <li key={idx} className="flex justify-between text-sm text-gray-700 border-b border-dashed pb-2 last:border-0">
                                            <span>
                                                <span className="font-bold mr-2">{item.jumlah}x</span>
                                                {item.menu?.nama_menu || "Menu Dihapus"}
                                            </span>
                                            <span>Rp {(item.harga_saat_pesan * item.jumlah).toLocaleString()}</span>
                                        </li>
                                    ))}
                                </ul>

                                <div className="flex justify-between items-center border-t pt-4">
                                    <span className="font-bold text-lg">Total: Rp {parseInt(order.total_harga).toLocaleString()}</span>

                                    {/* Tombol Aksi Berdasarkan Status */}
                                    <div className="space-x-2">
                                        {order.status_pesanan === 'pending' && (
                                            <>
                                                <button
                                                    onClick={() => updateStatus(order.pesanan_id, 'cancelled')}
                                                    className="px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 font-medium text-sm"
                                                >
                                                    Tolak
                                                </button>
                                                <button
                                                    onClick={() => updateStatus(order.pesanan_id, 'confirmed')}
                                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-bold text-sm"
                                                >
                                                    Terima Pesanan (Masak)
                                                </button>
                                            </>
                                        )}

                                        {order.status_pesanan === 'confirmed' && (
                                            <button
                                                onClick={() => updateStatus(order.pesanan_id, 'serving')}
                                                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-bold text-sm"
                                            >
                                                Sajikan ke Meja
                                            </button>
                                        )}

                                        {order.status_pesanan === 'serving' && (
                                            <button
                                                onClick={() => updateStatus(order.pesanan_id, 'completed')}
                                                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-bold text-sm"
                                            >
                                                Selesai & Bayar
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}

                    {orders.length === 0 && (
                        <div className="text-center py-20 text-gray-400">Belum ada pesanan masuk hari ini.</div>
                    )}
                </div>
            </div>
        </div>
    );
}
