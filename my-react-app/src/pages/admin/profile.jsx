import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from 'react-router-dom';

const AdminProfile = () => {
    const [admin, setAdmin] = useState(null);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const token = sessionStorage.getItem("token");
                if (!token) return;

                // Ambil data profil utama di authroute
                const res = await axios.get("http://localhost:5000/api/profile", {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const data = res.data;

                // Ambil hanya avatar
                const avatarRes = await axios.get("http://localhost:5000/api/profil/hanyaavatar", {
                    headers: { Authorization: `Bearer ${token}` },
                });

                setAdmin({
                    ...data,
                    avatar: avatarRes.data.avatar, // tambahkan avatar dari response kedua
                });
            } catch (error) {
                console.error("Gagal memuat profil:", error.response?.data || error.message);
            }
        };

        fetchProfile();
    }, []);
    

    if (!admin) return <p>Loading...</p>;

    return (
        <div className="p-6 bg-white rounded-md shadow-md">
            <div className="flex justify-center mb-6">
                {admin.avatar ? (
                    <img
                        src={`https://api.administrasipersuratan.my.id${admin.avatar}`}
                        alt="Avatar Admin"
                        className="w-24 h-24 rounded-full object-cover border-2 border-blue-500"
                    />
                
                ) : (
                    <div className="w-24 h-24 rounded-full bg-gray-300 flex items-center justify-center text-xl font-bold border-2 border-gray-400">
                        {admin.Pegawai?.nama?.charAt(0).toUpperCase() || 'A'}
                    </div>
                )}
            </div>

            {/* Info Dasar */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                    <label className="font-medium">Nama</label>
                    <p>{admin.Pegawai?.nama || "Nama tidak tersedia"}</p>
                </div>

                <div>
                    <label className="font-medium">Email</label>
                    <p>{admin.email}</p>
                </div>

                <div>
                    <label className="font-medium">Jabatan</label>
                    <p>{admin.Pegawai?.jabatan || "Jabatan tidak tersedia"}</p>
                </div>

                <div>
                    <label className="font-medium">Peran</label>
                    <p className="text-blue-600 font-semibold uppercase">{admin.role}</p>
                </div>
            </div>

            {/* Akses Panel Admin */}
            <div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Link to="/editprofile" className="bg-gray-700 text-white px-4 py-2 rounded text-center hover:bg-gray-800">
                        Kelola Profile
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default AdminProfile;