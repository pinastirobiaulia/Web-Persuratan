import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import disposisiIcon from "../../assets/icon/disposisi.svg";
import editIcon from "../../assets/icon/edit.svg";
import lihatIcon from "../../assets/icon/lihat.svg";
import periksaIcon from "../../assets/icon/lihatp.svg";
import cetakIcon from "../../assets/icon/selesai.svg";
import hapusIcon from "../../assets/icon/hapus.svg";

const TampilanDisposisi = () => {
    const [disposisi, setDisposisi] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [searchQuery, setSearchQuery] = useState("");
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [showModal, setShowModal] = useState(false);
    const [selectedId, setSelectedId] = useState(null);
    const [role, setRole] = useState(null);
    const navigate = useNavigate();

    const groupBySurat = (data) => {
        const grouped = {};

        data.forEach((item) => {
            const suratId = item.suratMasukId;
            if (!grouped[suratId]) {
                grouped[suratId] = {
                    suratMasukId: suratId,
                    tanggal: item.tanggal,
                    pengirim: item.SuratMasuk?.pengirim || "-",
                    perihal: item.SuratMasuk?.perihal || "-",
                    penerimaTugas: [item.pegawai?.nama || "-"],
                    status: item.status,
                    idList: [item.id],
                };
            } else {
                grouped[suratId].penerimaTugas.push(item.pegawai?.nama || "-");
                grouped[suratId].idList.push(item.id);
            }
        });

        return Object.values(grouped);
    };

    const fetchDisposisi = async () => {
        try {
            const token = sessionStorage.getItem("token");
            const storedRole = sessionStorage.getItem("role");
            setRole(storedRole);

            const endpoint = (storedRole === "admin" || storedRole === "kepalamuseum")
                ? "http://localhost:5000/api/alldisposisi"
                : "http://localhost:5000/api/disposisi/pegawai";

            const res = await axios.get(endpoint, {
                headers: { Authorization: `Bearer ${token}` },
            });

            console.log("DATA DARI BACKEND:", res.data);
            const grouped = groupBySurat(res.data);
            setDisposisi(grouped);
        } catch (error) {
            console.error("Gagal mengambil data disposisi:", error);
        }
    };

    const handleDelete = (suratMasukId) => {
        setSelectedId(suratMasukId);
        setShowModal(true);
    };

    const confirmDelete = async () => {
        try {
            const token = sessionStorage.getItem("token");
            await axios.delete(`http://localhost:5000/api/disposisi/by-surat/${selectedId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setDisposisi(prev => prev.filter(item => item.suratMasukId !== selectedId));
            setShowModal(false);
        } catch (error) {
            console.error("Gagal menghapus disposisi:", error);
        }
    };

    const cancelDelete = () => {
        setShowModal(false);
        setSelectedId(null);
    };

    const filteredData = disposisi.filter(item =>
        Object.values(item).some(val =>
            String(val).toLowerCase().includes(searchQuery.toLowerCase())
        )
    );

    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedData = filteredData.slice(startIndex, startIndex + itemsPerPage);

    useEffect(() => {
        fetchDisposisi();
    }, []);
    
    useEffect(() => {
        const storedRole = sessionStorage.getItem("role");
        setRole(storedRole);
    }, []);
    
    const handlePeriksaClick = async (disposisiId, suratMasukId) => {
        try {
            const token = sessionStorage.getItem('token');
            await axios.patch(
                `http://localhost:5000/api/disposisi/notifikasi/${disposisiId}/baca`,
                {}, // tidak perlu body karena status langsung di-set ke "Selesai"
                { headers: { Authorization: `Bearer ${token}` } }
            );

            // ✅ Arahkan ke detail disposisi setelah update status
            navigate(`/detaildisposisi/${suratMasukId}`);
        } catch (error) {
            console.error("Gagal update status disposisi:", error);
            alert("Gagal membuka disposisi. Silakan coba lagi.");
        }
    };

    const handleSelesaiDisposisiClick = async (disposisiId) => {
        try {
            const token = sessionStorage.getItem('token');
            await axios.patch(
                `http://localhost:5000/api/disposisi/${disposisiId}/status`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            );

            // Refresh data setelah status diubah
            fetchDisposisi();
        } catch (error) {
            console.error("Gagal menyelesaikan disposisi:", error);
            alert("Gagal menyelesaikan disposisi.");
        }
    };
    
    return (
        <div className="p-6 bg-white rounded-md shadow-md">
            {/* Judul */}
            <div className="flex items-center space-x-2 mb-4">
                <img src={disposisiIcon} alt="Disposisi Icon" className="h-6 w-6" />
                <h1 className="text-xl font-semibold">Data Disposisi</h1>
            </div>

            {/* Pencarian dan jumlah */}
            <div className="flex flex-col sm:flex-row justify-between mb-4 gap-4">
                <input
                    type="text"
                    placeholder="Cari disposisi..."
                    value={searchQuery}
                    onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setCurrentPage(1);
                    }}
                    className="border px-3 py-2 rounded-md w-full sm:w-80"
                />
                <div className="flex items-center gap-2">
                    <label className="text-sm">Tampilkan</label>
                    <select
                        value={itemsPerPage}
                        onChange={(e) => {
                            setItemsPerPage(Number(e.target.value));
                            setCurrentPage(1);
                        }}
                        className="border px-2 py-1 rounded-md text-sm"
                    >
                        <option value={10}>10</option>
                        <option value={25}>25</option>
                        <option value={50}>50</option>
                    </select>
                    <span className="text-sm">data per halaman</span>
                </div>
            </div>

            {/* Tabel Disposisi */}
            <div className="overflow-x-auto">
                <table className="min-w-full table-auto border border-gray-200">
                    <thead>
                        <tr className="bg-blue-100 text-left text-sm font-semibold text-gray-700">
                            <th className="px-2 py-1 border">No</th>
                            <th className="px-2 py-1 border">Status</th> 
                            <th className="px-2 py-1 border">Tanggal</th>
                            <th className="px-2 py-1 border">Pengirim</th>
                            <th className="px-2 py-1 border">Perihal</th>
                            <th className="px-2 py-1 border">Penerima Tugas</th>
                            <th className="px-2 py-1 border">Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedData.length > 0 ? (
                            paginatedData.map((item, index) => (
                                <tr key={`surat-${item.suratMasukId}`} className="text-sm text-gray-600 hover:bg-gray-50">
                                    <td className="px-2 py-1 border">{startIndex + index + 1}</td>
                                    <td className="px-2 py-1 border text-center">
                                        <span className={`px-2 py-1 rounded text-xs font-semibold
                                            ${item.status === 'Belum Dibaca' ? 'bg-gray-200 text-gray-700' :
                                            item.status === 'Sudah Dibaca' ? 'bg-orange-200 text-orange-800' :
                                                    item.status === 'Selesai' ? 'bg-green-200 text-green-800' :
                                                        'bg-red-200 text-red-800'}`}>
                                            {item.status}
                                        </span>
                                    </td>

                                    <td className="px-2 py-1 border">{item.tanggal}</td>
                                    <td className="px-2 py-1 border">{item.pengirim || "-"}</td>
                                    <td className="px-2 py-1 border">{item.perihal || "-"}</td>
                                    <td className="px-2 py-1 border">
                                        <ul className="list-disc ml-4">
                                            {item.penerimaTugas.map((nama, index) => (
                                                <li key={`${nama}-${index}`}>{nama}</li>
                                            ))}


                                        </ul>
                                    </td>
                                    <td className="px-2 py-1 border">
                                        <div className="flex gap-2 justify-center">
                                            {/* Tombol Edit hanya untuk admin dan kepalamuseum */}
                                            {/* {(role === "admin" || role === "kepalamuseum") && ( */}
                                            {(role === "kepalamuseum") && (
                                                <Link
                                                    to={`/editdisposisi/${item.suratMasukId}`}
                                                    className="bg-blue-500 p-2 rounded hover:bg-blue-700"
                                                >
                                                    <img src={editIcon} alt="Edit" className="w-4 h-4" />
                                                </Link>
                                            )}

                                            {/* Tombol Lihat untuk semua role */}
                                            {(role === 'admin' || role === 'kepalamuseum') && (
                                            <Link
                                                to={`/detaildisposisi/${item.suratMasukId}`}
                                                className="bg-gray-300 p-2 rounded hover:bg-gray-400"
                                            >
                                                <img src={lihatIcon} alt="Detail" className="w-4 h-4" />
                                            </Link>
                                            )}

                                            {(role !== 'admin' && role !== 'kepalamuseum') && (
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handlePeriksaClick(item.idList[0], item.suratMasukId)}
                                                        className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded shadow"
                                                        title="Periksa Disposisi"
                                                    >
                                                        <img src={periksaIcon} alt="Periksa" className="w-4 h-4" />
                                                    </button>

                                                    <button
                                                        onClick={() => handleSelesaiDisposisiClick(item.idList[0])}
                                                        className="bg-green-600 hover:bg-green-700 text-white p-2 rounded shadow"
                                                        title="Selesaikan Disposisi"
                                                    >
                                                        <img src={cetakIcon} alt="Selesai" className="w-4 h-4" />
                                                    </button>

                                                </div>
                                            )}


                                            {/* Tombol Hapus hanya untuk admin dan kepalamuseum */}
                                            {/* {(role === "admin" || role === "kepalamuseum") && ( */}
                                            {( role === "kepalamuseum") && (
                                                <button
                                                    onClick={() => handleDelete(item.suratMasukId)}
                                                    className="bg-red-500 p-2 rounded hover:bg-red-700"
                                                >
                                                    <img src={hapusIcon} alt="Hapus" className="w-4 h-4" />
                                                </button>
                                            )}
                                        </div>
                                    </td>

                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6" className="text-center py-4 text-gray-500">
                                    Tidak ada data disposisi.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            <div className="mt-4 flex justify-center space-x-2">
                {Array.from({ length: totalPages }, (_, i) => (
                    <button
                        key={i}
                        onClick={() => setCurrentPage(i + 1)}
                        className={`px-3 py-1 border rounded-md ${currentPage === i + 1 ? "bg-blue-600 text-white" : "bg-white text-blue-600 hover:bg-blue-100"}`}
                    >
                        {i + 1}
                    </button>
                ))}
            </div>

            {/* Modal konfirmasi */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg w-96 text-center">
                        <h2 className="text-lg font-semibold mb-4">Konfirmasi Hapus</h2>
                        <p className="mb-6">Yakin ingin menghapus disposisi ini?</p>
                        <div className="flex justify-center gap-4">
                            <button onClick={confirmDelete} className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700">
                                Hapus
                            </button>
                            <button onClick={cancelDelete} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                                Batal
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TampilanDisposisi;