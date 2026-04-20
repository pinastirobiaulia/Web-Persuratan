import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from 'axios';
import Logo from "../assets/logo/logoMU.png";

function LoginForm() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState(""); 
    const [showLoginFailedModal, setShowLoginFailedModal] = useState(false);
    const [loginFailedMessage, setLoginFailedMessage] = useState("");

    //lupa password
    const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);
    const [forgotPasswordEmail, setForgotPasswordEmail] = useState("");
    const [forgotPasswordMessage, setForgotPasswordMessage] = useState("");
    const [isForgotPasswordLoading, setIsForgotPasswordLoading] = useState(false);

    const [showForgotSuccessModal, setShowForgotSuccessModal] = useState(false);

    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            const response = await axios.post('http://localhost:5000/api/login', {
                email,
                password
            });

            // Simpan token dan user ke sessionStorage (per tab)
            const tabId = Date.now().toString();
            sessionStorage.setItem("token", response.data.token);
            sessionStorage.setItem("isLoggedIn", "true");
            sessionStorage.setItem("user", JSON.stringify(response.data.user));
            sessionStorage.setItem("tabId", tabId);
            sessionStorage.setItem("role", response.data.user.role); 

            // Setup auto logout saat tab ditutup
            const bc = new BroadcastChannel("logout_channel");
            window.addEventListener("beforeunload", async () => {
                const token = sessionStorage.getItem("token");
                const currentTabId = sessionStorage.getItem("tabId");

                if (token) {
                    try {
                        await axios.post("http://localhost:5000/api/logout", {}, {
                            headers: { Authorization: `Bearer ${token}` }
                        });

                        // Broadcast ke tab lain (hanya logoutkan tab ini)
                        bc.postMessage({ type: "logout", tabId: currentTabId });
                    } catch (err) {
                        console.error("Logout saat tab ditutup gagal:", err);
                    }
                }
            });

            navigate("/beranda");
            
        } catch (error) {
            const msg = error.response?.data?.message || "Login gagal";

            setLoginFailedMessage(msg);
            setShowLoginFailedModal(true);
            console.error("Login gagal:", msg);
        }
};

//lupa password
    const handleForgotPassword = async (e) => {
        e.preventDefault();
        console.log("SUBMIT FORGOT PASSWORD"); 
        try {
            console.log("Mengirim lupa password untuk email:", forgotPasswordEmail);

            // Panggil API backend untuk mengirim email reset password
            await axios.post('http://localhost:5000/api/forgot-password', { 
                email: forgotPasswordEmail 
            });

            // ✅ Tampilkan modal sukses
            setShowForgotSuccessModal(true); 
            setShowForgotPasswordModal(false);
            setForgotPasswordEmail("");
            
        } catch (error) {
            const msg = error.response?.data?.message || "Gagal mengirim email reset password.";
            setForgotPasswordMessage(msg); // tampilkan di modal input
            console.error("Gagal mengirim email reset password:", msg);
        
        } finally {
            setIsForgotPasswordLoading(false);
        }
    };

 
    return (
        <div className="flex flex-col justify-center items-center min-h-screen bg-[#F0FAFF] px-4">
            <div className="bg-white p-8 rounded-2xl shadow-md w-full max-w-sm">
                <img
                    src={Logo}
                    alt="Logo"
                    className="w-24 h-auto mx-auto mb-1 drop-shadow-sm"
                />

                <div className="text-center">
                    <span className="text-base font-semibold bg-gradient-to-r from-cyan-400 via-sky-500 to-blue-600 bg-clip-text text-transparent tracking-wide drop-shadow-md">
                        E-Surat Museum
                    </span>
                </div>
                <h1 className="text-2xl font-bold text-gray-800 mb-2 text-center">Selamat Datang,</h1>
                <p className="text-sm text-gray-500 mb-6 text-center">Login untuk melanjutkan</p>
                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <label className="block text-gray-700 text-sm font-medium mb-1">Email</label>
                        <input
                            type="email"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            placeholder="Masukkan email"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-sm font-medium mb-1">Password</label>
                        <input
                            type="password"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            placeholder="Masukkan password"
                        />
                    </div>
                    <p className="text-sm text-blue-600 text-right hover:underline cursor-pointer">
                        <button
                            type="button"
                            onClick={() => setShowForgotPasswordModal(true)}
                            className="text-sm text-blue-600 text-right hover:underline cursor-pointer w-full"
                        >
                            Lupa password Anda?
                        </button>
                    </p>

                    <button
                        type="submit"
                        className="w-full bg-[#4E82EA] text-white py-2 rounded-lg font-semibold hover:bg-[#3a6fd9] transition"
                    >
                        Login
                    </button>

                    {/* Modal Login Gagal */}
                    {showLoginFailedModal && (
                        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
                            <div className="bg-white p-6 rounded-lg shadow-lg w-96 text-center">
                                <h2 className="text-lg font-semibold mb-4 text-red-700">Login Gagal</h2>
                                <p className="mb-4">{loginFailedMessage}</p>
                                <button
                                    onClick={() => setShowLoginFailedModal(false)}
                                    className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                                >
                                    OK
                                </button>
                            </div>
                        </div>
                    )}
                </form>
                {/* Modal Lupa Password */}
                {showForgotPasswordModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
                        <div className="bg-white p-6 rounded-lg shadow-lg w-96">
                            <h2 className="text-lg font-semibold mb-4 text-center">Lupa Password</h2>
                            {forgotPasswordMessage === "" ? (
                                <form onSubmit={handleForgotPassword}>
                                    <p className="mb-4 text-sm text-gray-600 text-center">Masukkan alamat email Anda untuk menerima link reset password.</p>
                                    <input
                                        type="email"
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 mb-4"
                                        value={forgotPasswordEmail}
                                        onChange={(e) => setForgotPasswordEmail(e.target.value)}
                                        required
                                        placeholder="Email Anda"
                                    />
                                    <div className="flex justify-center gap-4">
                                        <button
                                            type="button"
                                            onClick={() => { setShowForgotPasswordModal(false); setForgotPasswordMessage(""); }}
                                            className="bg-gray-300 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-400"
                                            disabled={isForgotPasswordLoading}
                                        >
                                            Batal
                                        </button>
                                        <button
                                            type="submit"
                                            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-blue-300"
                                            disabled={isForgotPasswordLoading}
                                        >
                                            {isForgotPasswordLoading ? "Mengirim..." : "Kirim"}
                                        </button>
                                    </div>
                                </form>
                            ) : (
                                <div className="text-center">
                                    <p className="mb-4">{forgotPasswordMessage}</p>
                                    <button
                                        onClick={() => { setShowForgotPasswordModal(false); setForgotPasswordMessage(""); }}
                                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                                    >
                                        Tutup
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {showForgotSuccessModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
                        <div className="bg-white p-6 rounded-lg shadow-lg w-96 text-center">
                            <h2 className="text-lg font-semibold mb-4 text-green-700">Link Terkirim</h2>
                            <p className="mb-4">Email sudah dikirim. Silakan cek email Anda untuk reset password.</p>
                            <button
                                onClick={() => {
                                    setShowForgotSuccessModal(false);
                                    navigate("/login"); // Arahkan ke login
                                }}
                                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                            >
                                OK
                            </button>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}

export default LoginForm;