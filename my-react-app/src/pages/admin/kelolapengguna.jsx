import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { io } from "socket.io-client";
import editIcon from "../../assets/icon/edit.svg";
import hapusIcon from "../../assets/icon/hapus.svg";

const KelolaPengguna = () => {
    const [pegawaiList, setPegawaiList] = useState([]);
    const [users, setUsers] = useState([]);
    const [editUserId, setEditUserId] = useState(null);
    const [editForm, setEditForm] = useState({ email: "", role: "" });
    const [searchQuery, setSearchQuery] = useState("");
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [showModal, setShowModal] = useState(false);
    const [deleteUserId, setDeleteUserId] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [showFailedEditModal, setShowFailedEditModal] = useState(false);
    const [showFailedDeleteModal, setShowFailedDeleteModal] = useState(false);
    const [rolesList, setRolesList] = useState([]);

    useEffect(() => {
        // Ambil daftar pegawai
        const fetchPegawai = async () => {
            try {
                const res = await axios.get("http://localhost:5000/api/pegawai");
                setPegawaiList(res.data);
            } catch (err) {
                console.error("Gagal ambil pegawai:", err);
            }
        };

        // Ambil daftar pengguna
        const fetchUsers = async () => {
            try {
                const token = sessionStorage .getItem("token"); // Ambil token dari sessionStorage 
                const res = await axios.get("http://localhost:5000/api/pengguna/all", {
                    headers: {
                        Authorization: `Bearer ${token}`, // Sertakan token di header
                    },
                });
                setUsers(res.data);
            } catch (err) {
                console.error("Gagal ambil pengguna:", err);
            }
        };        

        fetchPegawai();
        fetchUsers();
    }, []);    

    useEffect(() => {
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
 }, []);

    useEffect(() => {
        const socket = io("https://api.administrasipersuratan.my.id");

        socket.on("userStatusChanged", ({ userId, status }) => {
            setUsers((prevUsers) =>
                prevUsers.map((user) =>
                    user.id === userId ? { ...user, status } : user
                )
            );
        });

        return () => {
            socket.disconnect();
        };

        
    }, []);
    
    const getPegawaiName = (id) => {
        const pegawai = pegawaiList.find(p => p.id === id);
        return pegawai ? pegawai.nama : "Tidak ditemukan";
    };

    const handleEditChange = (e) => {
        setEditForm({ ...editForm, [e.target.name]: e.target.value });
    };

    const handleEditClick = (user) => {
        setEditUserId(user.id);
        setEditForm({ email: user.email, role: user.role });
    };

    const handleSaveEdit = async (id) => {
        try {
            const token = sessionStorage.getItem("token");
            await axios.put(`http://localhost:5000/api/pengguna/update/${id}`, editForm, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            const updated = users.map(u => u.id === id ? { ...u, ...editForm } : u);
            setUsers(updated);
            setEditUserId(null);
        } catch (err) {
            console.error("Gagal update pengguna:", err);
            setShowFailedEditModal(true);
        }
    };    

    const handleDeleteUser = (id) => {
        setDeleteUserId(id);
        setShowModal(true);
    };

    const confirmDelete = async () => {
        try {
            const token = sessionStorage .getItem("token");
            await axios.delete(`http://localhost:5000/api/pengguna/delete/${deleteUserId}`, {
                headers: {
                    Authorization: `Bearer ${token}`, // Kirim token ke backend
                },
            });
            setUsers(users.filter(user => user.id !== deleteUserId));
            setShowModal(false);
            setDeleteUserId(null);
        } catch (err) {
            console.error("Gagal hapus pengguna:", err);
            setShowModal(false);
            setShowFailedDeleteModal(true);
        }
    };
    
    const cancelDelete = () => {
        setShowModal(false);
        setDeleteUserId(null);
    };

    const handleSearchChange = (e) => {
        setSearchQuery(e.target.value);
        setCurrentPage(1);
    };

    const handleItemsPerPageChange = (e) => {
        setItemsPerPage(Number(e.target.value));
        setCurrentPage(1);
    };

    const filteredUsers = users.filter(user => {
        const pegawaiName = getPegawaiName(user.pegawaiId).toLowerCase();
        return (
            user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
            pegawaiName.includes(searchQuery.toLowerCase())
        );
    });

    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedUsers = filteredUsers.slice(startIndex, startIndex + itemsPerPage);

    const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);

    return (
        <div className="p-6 bg-white rounded-md shadow-md">
            <div className="flex items-center gap-2 mb-4">
                <h1 className="text-xl font-bold">Kelola Pengguna</h1>
            </div>

            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-4 gap-4">
                <Link
                    to="/tambahpengguna"
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 w-max"
                >
                    Tambah Pengguna
                </Link>
                <input
                    type="text"
                    placeholder="Cari pengguna..."
                    value={searchQuery}
                    onChange={handleSearchChange}
                    className="border px-3 py-2 rounded-md w-full sm:w-80"
                />
            </div>

            <div className="flex items-center gap-2 mb-4">
                <label htmlFor="jumlah-data" className="text-sm">Menampilkan</label>
                <select
                    id="jumlah-data"
                    value={itemsPerPage}
                    onChange={handleItemsPerPageChange}
                    className="border px-2 py-1 rounded-md text-sm"
                >
                    <option value="10">10</option>
                    <option value="25">25</option>
                    <option value="50">50</option>
                    <option value="100">100</option>
                </select>
                <span className="text-sm">Data Per Halaman</span>
            </div>

            <table className="w-full border border-gray-300 text-sm">
                <thead className="bg-gray-100">
                    <tr>
                        <th className="border px-3 py-2">Nama Pegawai</th>
                        <th className="border px-3 py-2">Email</th>
                        <th className="border px-3 py-2">Peran</th>
                        <th className="border px-3 py-2">Status</th>
                        <th className="border px-3 py-2">Aksi</th>
                    </tr>
                </thead>
                <tbody>
                    {paginatedUsers.map((user) => (
                        <tr key={user.id} className="hover:bg-gray-50">
                            <td className="border px-3 py-2">{getPegawaiName(user.pegawaiId)}</td>
                            <td className="border px-3 py-2">
                                {editUserId === user.id ? (
                                    <input
                                        type="email"
                                        name="email"
                                        value={editForm.email}
                                        onChange={handleEditChange}
                                        className="border p-1 rounded w-full"
                                    />
                                ) : user.email}
                            </td>
                            <td className="border px-3 py-2">
                                {editUserId === user.id ? (
                                    <select
                                        name="role"
                                        value={editForm.role}
                                        onChange={handleEditChange}
                                        className="border p-1 rounded w-full"
                                    >
                                            {/* <option value="">-- Pilih Role User --</option> */}
                                            {rolesList.map((role) => (
                                                <option key={role} value={role}>
                                                    {role.charAt(0).toUpperCase() + role.slice(1)} {/* Kapitalisasi huruf pertama */}
                                                </option>
                                            ))}
                                    </select>
                                ) : user.role}
                            </td>
                            <td className="border px-3 py-2">
                                <span
                                    className={`text-xs font-semibold px-2 py-1 rounded ${user.status === "online"
                                        ? "bg-green-100 text-green-700"
                                        : "bg-red-100 text-red-700"
                                        }`}
                                >
                                    {user.status}
                                </span>
                            </td>
                            <td className="border px-3 py-2 space-x-2">
                                {editUserId === user.id ? (
                                    <button
                                        onClick={() => handleSaveEdit(user.id)}
                                        className="bg-green-600 text-white px-2 py-1 rounded"
                                    >
                                        Simpan
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => handleEditClick(user)}
                                            className="bg-[#4E82EA] p-2 rounded hover:bg-blue-700"
                                    >
                                         <img src={editIcon} alt="Edit" className="w-5 h-5 mx-auto" />
                                    </button>
                                )}

                                <button
                                    onClick={() => handleDeleteUser(user.id)}
                                    className="bg-[#FF0909] p-2 rounded hover:bg-red-700"
                                >
                                    <img src={hapusIcon} alt="Hapus" className="w-5 h-5 mx-auto" />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {/* Pagination */}
            <div className="flex justify-between items-center mt-4 text-sm">
                <span>Halaman {currentPage} dari {totalPages}</span>
                <div className="space-x-2">
                    <button
                        onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className="px-2 py-1 border rounded disabled:opacity-50"
                    >
                        Sebelumnya
                    </button>
                    <button
                        onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className="px-2 py-1 border rounded disabled:opacity-50"
                    >
                        Selanjutnya
                    </button>
                </div>
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg w-96 text-center">
                        <h2 className="text-lg font-semibold mb-4">Konfirmasi Hapus</h2>
                        <p className="mb-6">Yakin ingin menghapus pengguna ini?</p>
                        <div className="flex justify-center gap-4">
                            <button
                                onClick={confirmDelete}
                                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                            >
                                Hapus
                            </button>
                            <button
                                onClick={cancelDelete}
                                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                            >
                                Batal
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showFailedEditModal && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg w-96 text-center">
                        <h2 className="text-lg font-semibold mb-4 text-red-700">Gagal Menyimpan Perubahan</h2>
                        <p className="mb-4">Terjadi kesalahan saat menyimpan perubahan pengguna.</p>
                        <button
                            onClick={() => setShowFailedEditModal(false)}
                            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                        >
                            OK
                        </button>
                    </div>
                </div>
            )}

            {showFailedDeleteModal && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg w-96 text-center">
                        <h2 className="text-lg font-semibold mb-4 text-red-700">Gagal Menghapus Pengguna</h2>
                        <p className="mb-4">Terjadi kesalahan saat menghapus pengguna dari sistem.</p>
                        <button
                            onClick={() => setShowFailedDeleteModal(false)}
                            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                        >
                            OK
                        </button>
                    </div>
                </div>
            )}

        </div>
    );
};

export default KelolaPengguna;