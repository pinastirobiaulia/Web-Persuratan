import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const TambahPengguna = () => {
    const [pegawaiList, setPegawaiList] = useState([]);
    const [showErrorModal, setShowErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [rolesList, setRolesList] = useState([]); // State baru untuk daftar peran
    const [hasAdmin, setHasAdmin] = useState(false);
    const [formErrors, setFormErrors] = useState({});

    const [form, setForm] = useState({
        email: "",
        password: "",
        role: "",
        pegawaiId: "",
    });
    const navigate = useNavigate();

    // Ambil data pegawai dari backend
    useEffect(() => {
        const fetchPegawai = async () => {
            try {
                const res = await axios.get("http://localhost:5000/api/pegawai");
                setPegawaiList(res.data);
            } catch (err) {
                console.error("Gagal mengambil data pegawai:", err);
            }
        };
        fetchPegawai();

        // Ambil daftar peran dari backend
        const fetchRoles = async () => {
            try {
                const token = sessionStorage.getItem("token"); // 1. Ambil token
                const res = await axios.get("http://localhost:5000/api/pengguna/roles", {
                    headers: {
                        Authorization: `Bearer ${token}`, // 2. Sertakan token di header
                    },
                }); 
                setRolesList(res.data);
            } catch (err) {
                console.error("Gagal mengambil data peran:", err);
            }
        };
        fetchRoles();
 
        // Cek apakah sudah ada admin
        // Cek apakah sudah ada admin
        const checkIfAdminExists = async () => {
            try {
                const token = sessionStorage.getItem("token");
                const res = await axios.get("http://localhost:5000/api/pengguna/admin-exists", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                // Asumsi response: { exists: true/false }
                setHasAdmin(res.data.exists === true);
            } catch (err) {
                console.error("Gagal memeriksa admin:", err);
            }
        };

        checkIfAdminExists();
        
    }, []);


    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validasi manual
        const errors = {};
        if (!form.email.trim()) errors.email = "Email wajib diisi";
        if (!form.password.trim()) errors.password = "Password wajib diisi";
        if (!form.role) errors.role = "Role wajib dipilih";
        if (!form.pegawaiId) errors.pegawaiId = "Pegawai wajib dipilih";

        setFormErrors(errors);

        if (Object.keys(errors).length > 0) return;

        // if (!form.role) {

        try {
            const token = sessionStorage.getItem("token");
            const res = await axios.post(
                "http://localhost:5000/api/pengguna/tambah",
                form,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );
            console.log("Respon dari server:", res.data);
            setShowSuccessModal(true);
        } catch (error) {
            const message = error.response?.data?.message || "Gagal menambahkan pengguna";
            setErrorMessage(message);
            setShowErrorModal(true);
            console.error("Gagal menambahkan pengguna:", message);
        }
        // }
    };
    
    return (
        <div className="p-6 bg-white rounded-md shadow-md">
            <h2 className="text-2xl font-bold mb-4">Tambah Pengguna</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <input
                    type="email"
                    name="email"
                    placeholder="Email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    className="border p-2 rounded w-full"
                />
                {formErrors.email && <p className="text-red-600 text-sm">{formErrors.email}</p>}
                <input
                    type="password"
                    name="password"
                    placeholder="Password"
                    value={form.password}
                    onChange={handleChange}
                    required
                    className="border p-2 rounded w-full"
                />
                {formErrors.password && <p className="text-red-600 text-sm">{formErrors.password}</p>}
                <select
                    name="role"
                    value={form.role}
                    onChange={handleChange}
                    className="border p-2 rounded w-full"
                >
                    <option value="">-- Pilih Role User --</option>
                    {rolesList
                        .filter((role) => !(hasAdmin && role === "admin"))
                        .map((role) => (
                            <option key={role} value={role}>
                                {role.charAt(0).toUpperCase() + role.slice(1)}
                            </option>
                        ))}

                </select>
                {formErrors.role && <p className="text-red-600 text-sm">{formErrors.role}</p>}

                <select
                    name="pegawaiId"
                    value={form.pegawaiId}
                    onChange={handleChange}
                    required
                    className="border p-2 rounded w-full"
                >
                    <option value="">-- Pilih Pegawai --</option>
                    {pegawaiList.map((p) => (
                        <option key={p.id} value={p.id}>
                            {p.nama}
                        </option>
                    ))}
                </select>
                {formErrors.pegawaiId && <p className="text-red-600 text-sm">{formErrors.pegawaiId}</p>}
                <div className="flex gap-4">
                    <button
                        type="submit"
                        className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                    >
                        Simpan
                    </button>
                    <button
                        type="button"
                        onClick={() => navigate("/kelolapengguna")}
                        className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
                    >
                        Batal
                    </button>
                </div>

                {showErrorModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
                        <div className="bg-white p-6 rounded-lg shadow-lg w-96 text-center">
                            <h2 className="text-lg font-semibold mb-4 text-red-700">Gagal Menambahkan</h2>
                            <p className="mb-4">{errorMessage}</p>
                            <button
                                onClick={() => setShowErrorModal(false)}
                                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                            >
                                OK
                            </button>
                        </div>
                    </div>
                )}

                {showSuccessModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
                        <div className="bg-white p-6 rounded-lg shadow-lg w-96 text-center">
                            <h2 className="text-lg font-semibold mb-4 text-green-700">Berhasil Ditambahkan</h2>
                            <p className="mb-4">Pengguna baru berhasil disimpan ke sistem.</p>
                            <button
                                onClick={() => {
                                    setShowSuccessModal(false);
                                    navigate("/kelolapengguna");
                                }}
                                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                            >
                                OK
                            </button>
                        </div>
                    </div>
                )}

            </form>
        </div>
    );
};

export default TambahPengguna; 