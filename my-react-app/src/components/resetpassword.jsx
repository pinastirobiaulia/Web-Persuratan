import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Logo from "../assets/logo/logo.png";

function ResetPassword() {
    const { token } = useParams();
    const navigate = useNavigate();

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setError("");

        if (password !== confirmPassword) {
            setError("Password dan konfirmasi tidak cocok.");
            return;
        }

        try {
            setLoading(true);
            const response = await axios.post(
                `http://localhost:5000/api/reset-password/${token}`,
                { password }
            );
            setSuccessMessage(response.data.message);
            setTimeout(() => navigate("/login"), 3000);
        } catch (err) {
            setError(
                err.response?.data?.message || "Gagal mereset password. Token mungkin sudah kadaluarsa."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col justify-center items-center min-h-screen bg-[#F0FAFF] px-4">
            <div className="bg-white p-8 rounded-2xl shadow-md w-full max-w-sm">
                <img src={Logo} alt="Logo" className="w-32 h-8 mx-auto mb-1" />
                <h1 className="text-2xl font-bold text-gray-800 mb-2 text-center">Reset Password</h1>
                <p className="text-sm text-gray-500 mb-6 text-center">Masukkan password baru Anda</p>

                {error && <p className="text-red-600 text-sm text-center mb-4">{error}</p>}
                {successMessage && (
                    <p className="text-green-600 text-sm text-center mb-4">{successMessage}</p>
                )}

                <form onSubmit={handleResetPassword} className="space-y-4">
                    <div>
                        <label className="block text-gray-700 text-sm font-medium mb-1">Password Baru</label>
                        <input
                            type="password"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            placeholder="Masukkan password baru"
                        />
                    </div>

                    <div>
                        <label className="block text-gray-700 text-sm font-medium mb-1">Konfirmasi Password</label>
                        <input
                            type="password"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                            placeholder="Ulangi password baru"
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-[#4E82EA] text-white py-2 rounded-lg font-semibold hover:bg-[#3a6fd9] transition disabled:opacity-50"
                        disabled={loading}
                    >
                        {loading ? "Mengirim..." : "Reset Password"}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default ResetPassword;
