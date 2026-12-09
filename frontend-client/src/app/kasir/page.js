"use client";
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";

export default function KasirDashboard() {
    const router = useRouter();
    const [orders, setOrders] = useState([]);
    const [isConnected, setIsConnected] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem("pos_token");
        if (!token) {
            router.push("/login");
        }
    }, [router]);

    const fetchOrders = useCallback(async () => {
        try {
            const response = await api.get("/api/pesanan");
            setOrders(response.data);
            setIsConnected(true);
        } catch (error) {
            console.error("Gagal ambil order:", error);
            setIsConnected(false);
        }
    }, []);

    useEffect(() => {
        let active = true;
        api
            .get("/api/pesanan")
            .then((response) => {
                if (active) {
                    setOrders(response.data);
                    setIsConnected(true);
                }
            })
            .catch((error) => {
                console.error("Gagal ambil order:", error);
                if (active) setIsConnected(false);
            });

        const intervalId = setInterval(() => {
            if (active) fetchOrders();
        }, 5000);

        return () => {
            active = false;
            clearInterval(intervalId);
        };
    }, [fetchOrders]);

    const updateStatus = async (orderId, newStatus) => {
        try {
            await api.put(`/api/pesanan/${orderId}/status`, {
                status: newStatus,
            });
            fetchOrders();
        } catch (error) {
            alert("Gagal update status");
            console.error(error);
        }
    };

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
        localStorage.removeItem("pos_token");
        router.push("/login");
    };

    return (
        <div className="min-h-screen bg-gray-100 p-4 md:p-8">
            <div className="max-w-6xl mx-auto">
                <div className="flex flex-wrap justify-between items-center gap-3 mb-8">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-gray-800">👨‍🍳 Dashboard Dapur & Kasir</h1>
                        <p className="text-xs text-gray-500 mt-1">Auto-refresh setiap 5 detik</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        <div className={`px-4 py-2 rounded-full text-xs font-bold ${isConnected ? "bg-green-500 text-white" : "bg-red-500 text-white"}`}>
                            {isConnected ? "● TERHUBUNG" : "○ OFFLINE"}
                        </div>
                        <button
                            onClick={fetchOrders}
                            className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-3 py-2 rounded font-bold text-sm transition"
                        >
                            🔄 Refresh
                        </button>
                        <Link
                            href="/admin/menu"
                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-bold text-sm transition"
                        >
                            🛠️ Kelola Menu
                        </Link>
                        <Link
                            href="/"
                            className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded font-bold text-sm transition"
                        >
                            🍽️ Menu Pelanggan
                        </Link>
                        <button
                            onClick={handleLogout}
                            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded font-bold text-sm transition"
                        >
                            KELUAR 🚪
                        </button>
                    </div>
                </div>

                <div className="grid gap-6">
                    {orders.map((order) => (
                        <div key={order.pesanan_id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                            <div className="bg-gray-50 p-4 border-b flex justify-between items-center">
                                <div>
                                    <span className="font-bold text-lg text-gray-800">
                                        Meja {order.nomor_meja?.nomor_meja || order.meja_id}
                                    </span>
                                    <span className="text-gray-500 text-sm ml-3">ID: #{order.pesanan_id}</span>
                                    <p className="text-xs text-gray-400">
                                        {new Date(order.waktu_pesanan).toLocaleString("id-ID")}
                                    </p>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${getStatusColor(order.status_pesanan)}`}>
                                    {order.status_pesanan}
                                </span>
                            </div>

                            <div className="p-4">
                                <ul className="space-y-2 mb-4">
                                    {order.items && order.items.map((item, idx) => (
                                        <li key={idx} className="flex justify-between text-sm text-gray-700 border-b border-dashed pb-2 last:border-0">
                                            <span>
                                                <span className="font-bold mr-2">{item.jumlah}x</span>
                                                {item.menu?.nama_menu || "Menu Dihapus"}
                                            </span>
                                            <span>Rp {(item.harga_saat_pesan * item.jumlah).toLocaleString("id-ID")}</span>
                                        </li>
                                    ))}
                                </ul>

                                <div className="flex justify-between items-center border-t pt-4">
                                    <span className="font-bold text-lg text-gray-900">
                                        Total: Rp {parseInt(order.total_harga, 10).toLocaleString("id-ID")}
                                    </span>

                                    <div className="space-x-2">
                                        {order.status_pesanan === "pending" && (
                                            <>
                                                <button
                                                    onClick={() => updateStatus(order.pesanan_id, "cancelled")}
                                                    className="px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 font-medium text-sm"
                                                >
                                                    Tolak
                                                </button>
                                                <button
                                                    onClick={() => updateStatus(order.pesanan_id, "confirmed")}
                                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-bold text-sm"
                                                >
                                                    Terima Pesanan (Masak)
                                                </button>
                                            </>
                                        )}

                                        {order.status_pesanan === "confirmed" && (
                                            <button
                                                onClick={() => updateStatus(order.pesanan_id, "serving")}
                                                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-bold text-sm"
                                            >
                                                Sajikan ke Meja
                                            </button>
                                        )}

                                        {order.status_pesanan === "serving" && (
                                            <button
                                                onClick={() => updateStatus(order.pesanan_id, "completed")}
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
