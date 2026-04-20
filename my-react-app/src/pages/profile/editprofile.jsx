import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios"; 

const EditProfile = () => {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        nama: "",
        email: "",
        avatar: "/default-avatar.png",
        avatarFile: null,
    });

    const [passwordForm, setPasswordForm] = useState({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
    });

    const [passwordMessage, setPasswordMessage] = useState("");

    const [showSuccessModal, setShowSuccessModal] = useState(false); 

    useEffect(() => {
        const fetchUserProfile = async () => {
            const token = sessionStorage .getItem("token");

            try {
                const response = await axios.get("http://localhost:5000/api/pengguna/profile", {
                    headers: {
                        Authorization: `Bearer ${token}`, // Kirim token di sini
                    },
                });

                const { nama, email, avatar } = response.data;

                setForm((prev) => ({
                    ...prev,
                    nama: nama || "",
                    email: email || "",
                    avatar: avatar ? `https://api.administrasipersuratan.my.id${avatar}` : "/default-avatar.png",
                    avatarFile: null,
                }));
            } catch (error) {
                console.error("Gagal mengambil data pengguna:", error);
            }
        };

        fetchUserProfile();
    }, []);
    
    
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setForm((prev) => ({
                ...prev,
                avatarFile: file,
                avatar: URL.createObjectURL(file),
            }));
        }
    };

    const handleChange = (e) => {
        setForm((prev) => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));
    };

    const handlePasswordChange = (e) => {
        setPasswordForm((prev) => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));
    };

 
    // const handleSubmit = async (e) => {
    //     e.preventDefault();
    
    //     const token = sessionStorage .getItem("token"); // Ambil token
    
    //     const formData = new FormData();
    //     formData.append("nama", form.nama);
    //     formData.append("email", form.email);
    //     if (form.avatarFile) {
    //         formData.append("avatar", form.avatarFile);
    //     }
    
    //     try {
    //         await axios.put("http://localhost:5000/api/profil/avatar", formData, {
    //             headers: {
    //                 "Content-Type": "multipart/form-data",
    //                 Authorization: `Bearer ${token}`, // Kirim token di sini juga
    //             },
    //         });
    

    //         if (passwordForm.oldPassword && passwordForm.newPassword) {
    //             const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    //             if (!strongPasswordRegex.test(passwordForm.newPassword)) {
    //                 return setPasswordMessage("Password harus minimal 8 karakter dan mengandung huruf besar, kecil, dan angka.");
    //             }
    //             if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    //                 return setPasswordMessage("Password baru dan konfirmasi tidak cocok.");
    //             }

    //             try {
    //                 console.log("Password lama:", passwordForm.oldPassword);
    //                 console.log("Password baru:", passwordForm.newPassword);
    //                 console.log("Konfirmasi:", passwordForm.confirmPassword);

    //                 await axios.put("http://localhost:5000/api/pengguna/ubahpassword", {
    //                     oldPassword: passwordForm.oldPassword,
    //                     newPassword: passwordForm.newPassword,
    //                 }, {
    //                     headers: {
    //                         Authorization: `Bearer ${token}`,
    //                     },
    //                 });
    //                 setPasswordMessage("Password berhasil diubah.");
    //             } catch (err) {
    //                 setPasswordMessage(
    //                     err.response?.data?.message || "Gagal mengubah password."
    //                 );
    //             }
    //         }

    //         setShowSuccessModal(true);
    //     } catch (error) {
    //         console.error("Gagal menyimpan perubahan:", error);
    //         if (error.response) {
    //             console.log("Response error:", error.response.data);
    //         }
    //     }
    // };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const token = sessionStorage.getItem("token");

        try {
            // 🔹 Jika ada file avatar baru, kirim ke backend
            if (form.avatarFile) {
                const formData = new FormData();
                formData.append("avatar", form.avatarFile);
                await axios.put("http://localhost:5000/api/profil/avatar", formData, {
                    headers: {
                        "Content-Type": "multipart/form-data",
                        Authorization: `Bearer ${token}`,
                    },
                });
            }

            // 🔹 Jika ingin ubah password
            if (passwordForm.oldPassword && passwordForm.newPassword) {
                if (passwordForm.newPassword !== passwordForm.confirmPassword) {
                    return setPasswordMessage("Password baru dan konfirmasi tidak cocok.");
                }

                await axios.put("http://localhost:5000/api/pengguna/ubahpassword", {
                    oldPassword: passwordForm.oldPassword,
                    newPassword: passwordForm.newPassword,
                }, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                setPasswordMessage("Password berhasil diubah.");
            }

            setShowSuccessModal(true);
        } catch (error) {
            console.error("Gagal menyimpan perubahan:", error);
            if (error.response?.data?.message) {
                setPasswordMessage(error.response.data.message); // Tampilkan pesan error di UI
            }
        }
    };

    return (
        <div className="p-6 bg-white rounded-md shadow-md max-w-md mx-auto mt-2">
            <h2 className="text-2xl font-bold text-center mb-6">Edit Profile</h2>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="flex justify-center">
                    <img
                        src={form.avatar}
                        alt="Preview Foto Profil"
                        className="w-32 h-32 rounded-full border-4 border-gray-300 object-cover"
                    />
                </div>
                <div className="flex justify-center">
                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="mt-2"
                    />
                </div>
                <p className="text-xs text-gray-500 text-center mb-2">* Upload avatar baru jika ingin mengganti foto</p>

                <div>
                    <label className="block font-medium mb-1" htmlFor="nama">
                        Nama
                    </label>
                    <input
                        type="text"
                        id="nama"
                        name="nama"
                        value={form.nama}
                        onChange={handleChange}
                        readOnly
                        className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-100 text-gray-700 cursor-not-allowed"
                    />
                </div>

                <div>
                    <label className="block font-medium mb-1" htmlFor="email">
                        Email
                    </label>
                    <input
                        type="email"
                        id="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        readOnly
                        className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-100 text-gray-700 cursor-not-allowed"
                    />
                </div>

                <hr className="my-4 border-gray-300" />
                <h3 className="text-lg font-semibold">Ganti Password</h3>

                <div>
                    <label className="block text-sm mb-1">Password Lama</label>
                    <input
                        type="password"
                        name="oldPassword"
                        value={passwordForm.oldPassword}
                        onChange={handlePasswordChange}
                        className="w-full border px-3 py-2 rounded"
                    />
                </div>
                <div>
                    <label className="block text-sm mb-1">Password Baru</label>
                    <input
                        type="password"
                        name="newPassword"
                        value={passwordForm.newPassword}
                        onChange={handlePasswordChange}
                        className="w-full border px-3 py-2 rounded"
                    />
                </div>
                <div>
                    <label className="block text-sm mb-1">Konfirmasi Password Baru</label>
                    <input
                        type="password"
                        name="confirmPassword"
                        value={passwordForm.confirmPassword}
                        onChange={handlePasswordChange}
                        className="w-full border px-3 py-2 rounded"
                    />
                </div>

                {passwordMessage && (
                    <p className="text-sm text-red-600">{passwordMessage}</p>
                )}

                <div className="flex justify-end items-center mt-8">
                    <button
                        type="submit"
                        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
                    >
                        Simpan Perubahan
                    </button>
                </div>
            </form>

            {/* Modal Sukses */}
            {showSuccessModal && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg w-96 text-center">
                        <h2 className="text-lg font-semibold mb-4 text-green-700">
                            Berhasil Diedit
                        </h2>
                        <p className="mb-4">Profil berhasil disimpan.</p>
                        <button
                            onClick={() => {
                                setShowSuccessModal(false);
                                navigate("/profile");
                            }}
                            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                        >
                            OK
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default EditProfile;
