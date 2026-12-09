"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";

export default function LoginPage() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await api.post("/api/auth/login", {
                username,
                password,
            });

            localStorage.setItem("pos_token", response.data.token);
            router.push("/kasir");
        } catch (err) {
            setError(
                err?.response?.data?.message || "Login Gagal: Cek username/password"
            );
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
            <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-sm">
                <h1 className="text-2xl font-bold text-center mb-6 text-gray-800">🔐 Login Kasir</h1>

                {error && <div className="bg-red-100 text-red-600 p-3 rounded mb-4 text-sm text-center">{error}</div>}

                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Username</label>
                        <input
                            type="text"
                            className="w-full border p-2 rounded mt-1 text-gray-900"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Password</label>
                        <input
                            type="password"
                            className="w-full border p-2 rounded mt-1 text-gray-900"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 text-white py-2 rounded font-bold hover:bg-blue-700 transition disabled:bg-gray-400"
                    >
                        {loading ? "MEMPROSES..." : "MASUK"}
                    </button>
                </form>
                <p className="text-xs text-center mt-4 text-gray-400">Gunakan: admin / rahasia123</p>
                <div className="mt-4 text-center">
                    <Link href="/" className="text-xs text-blue-600 hover:underline">
                        ← Kembali ke Halaman Menu Pelanggan
                    </Link>
                </div>
            </div>
        </div>
    );
}
