import { useState } from "react";
import { Link } from "react-router-dom";
import { useEffect } from "react";
import axios from "axios";
import persuratanIcon from "../../assets/icon/persuratan.svg";
import editIcon from "../../assets/icon/edit.svg";
import lihatIcon from "../../assets/icon/lihat.svg";
import hapusIcon from "../../assets/icon/hapus.svg";

const SuratKeluar = () => {
    const [suratKeluar, setSuratKeluar] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [searchQuery, setSearchQuery] = useState("");
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [showModal, setShowModal] = useState(false);
    const [selectedId, setSelectedId] = useState(null);

    const [userRole, setUserRole] = useState("");

    useEffect(() => {
        // Ambil token dari sessionStorage
        const token = sessionStorage.getItem("token");
        if (token) {
            const payload = JSON.parse(atob(token.split('.')[1]));
            setUserRole(payload.role); // Asumsikan token punya key 'role'
        }
    }, []);

    useEffect(() => {
        const fetchSuratKeluar = async () => {
            try {
                const token = sessionStorage.getItem("token");
                const res = await axios.get("http://localhost:5000/api/suratkeluar", {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                
                setSuratKeluar(res.data);
            } catch (err) {
                console.error("Gagal mengambil surat keluar:", err.response?.data || err.message);
            }
        };

        fetchSuratKeluar();
    }, []);

    const handleDelete = (id) => {
        setSelectedId(id);
        setShowModal(true);
    };

    const confirmDelete = async () => {
        try {
            await axios.delete(`http://localhost:5000/api/suratkeluar/delete/${selectedId}`, {
                withCredentials: true
            });
            setSuratKeluar(prevData => prevData.filter(surat => surat.id !== selectedId));
            setShowModal(false);
            setSelectedId(null);
        } catch (err) {
            console.error("Gagal menghapus surat:", err);
            alert("Gagal menghapus surat.");
        }
    };    

    const cancelDelete = () => {
        setShowModal(false);
        setSelectedId(null);
    };

    const handleSearchChange = (e) => {
        setSearchQuery(e.target.value);
        setCurrentPage(1);
    };
 
    const handleItemsPerPageChange = (e) => {
        setItemsPerPage(Number(e.target.value));
        setCurrentPage(1);
    };

    const filteredData = suratKeluar.filter((surat) =>
        Object.values(surat).some((value) =>
            String(value).toLowerCase().includes(searchQuery.toLowerCase())
        )
    );

    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedData = filteredData.slice(startIndex, startIndex + itemsPerPage);

    return (
        <div className="p-6 bg-white rounded-md shadow-md">
            {/* Judul */}
            <div className="flex items-center space-x-2 mb-4">
                <img src={persuratanIcon} alt="Persuratan Icon" className="h-6 w-6" />
                <h1 className="text-xl font-semibold">Data Surat Keluar</h1>
            </div>

            {/* Tambah & Cari */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-4 gap-4">
                {userRole !== "kepalamuseum" && (
                <Link
                    to="/tsuratkeluar"
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 w-max"
                >
                    Tambah Surat Keluar
                </Link>
                )}
                <input
                    type="text"
                    placeholder="Cari surat..."
                    value={searchQuery}
                    onChange={handleSearchChange}
                    className="border px-3 py-2 rounded-md w-full sm:w-80"
                />
            </div>

            {/* Dropdown jumlah data */}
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

            {/* Tabel Surat */}
            <div className="overflow-x-auto">
                <table className="min-w-full table-auto border border-gray-200">
                    <thead>
                        <tr className="bg-blue-100 text-left text-sm font-semibold text-gray-700">
                            <th className="px-4 py-2 border">No</th>
                            <th className="px-4 py-2 border">Nomor Surat</th>
                            <th className="px-4 py-2 border">Perihal</th>
                            <th className="px-4 py-2 border">Penerima</th>
                            <th className="px-4 py-2 border">Tanggal Surat</th>
                            <th className="px-4 py-2 border">Sifat</th>
                            <th className="px-4 py-2 border">Status</th>
                            <th className="px-4 py-2 border">Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedData.length > 0 ? (
                            paginatedData.map((surat, index) => (
                                <tr key={surat.id} className="text-sm text-gray-600 hover:bg-gray-50">
                                    <td className="px-4 py-2 border">{startIndex + index + 1}</td>
                                    <td className="px-4 py-2 border">{surat.nomorSurat}</td>
                                    <td className="px-4 py-2 border">{surat.perihal}</td>
                                    <td className="px-4 py-2 border">{surat.penerima}</td>
                                    {/* <td className="px-4 py-2 border">{surat.tglSurat}</td> */}
                                    <td className="px-4 py-2 border">
                                        {new Date(surat.tglSurat).toLocaleDateString('id-ID')}
                                    </td>
                                    <td className="px-4 py-2 border">{surat.sifat}</td>
                                    <td className="px-4 py-2 border">
                                        <span
                                            className={`px-2 py-1 rounded font-semibold whitespace-nowrap text-xs  ${surat.status === "Diajukan ke Kepala Museum"
                                                    ? "bg-yellow-100 text-yellow-800"
                                                    : surat.status === "Perlu Revisi"
                                                        ? "bg-red-100 text-red-800"
                                                        : surat.status === "Diajukan Ulang"
                                                            ? "bg-blue-100 text-blue-800"
                                                            : surat.status === "Disetujui Kepala Museum"
                                                                ? "bg-green-100 text-green-800"
                                                                : "bg-gray-100 text-gray-800"
                                                }`}
                                        >
                                            {surat.status}
                                        </span>

                                    </td>

                                    <td className="px-4 py-2 border max-w-[140px]">
                                        <div className="flex items-center justify-center gap-2">
                                            {/* penambahan surat.status === "Perlu Revisi" && menghapus button edit jika surat disetujui/diajukan ke kepalamuseum*/}
                                            {/* {userRole !== "kepalamuseum" && surat.status === "Perlu Revisi" &&( */}
                                            {userRole !== "kepalamuseum" && (
                                            <Link
                                                to={`/suratkeluar/edit/${surat.id}`}
                                                className="bg-[#4E82EA] p-2 rounded hover:bg-blue-700"
                                                title="Edit Surat"
                                                style={{ minWidth: "36px", minHeight: "36px" }}
                                            >
                                                <img src={editIcon} alt="Edit" className="w-5 h-5 mx-auto" />
                                            </Link>
                                            )}
                                            {userRole === "kepalamuseum" ? (
                                                <Link
                                                    to={`/dtlsuratkeluar/${surat.id}`}
                                                    className="bg-green-500 p-2 rounded hover:bg-green-600"
                                                    title="Periksa Surat"
                                                    style={{ minWidth: "36px", minHeight: "36px" }}
                                                >
                                                    <span className="text-white text-xs font-semibold">Periksa</span>
                                                </Link>
                                            ) : (
                                            <>
                                            <Link
                                                to={`/dtlsuratkeluar/${surat.id}`}
                                                className="bg-gray-300 p-2 rounded hover:bg-gray-400"
                                                style={{ minWidth: "36px", minHeight: "36px" }}
                                            >
                                                <img src={lihatIcon} alt="Lihat" className="w-5 h-5 mx-auto" />
                                            </Link>

                                            {userRole !== "kepalamuseum" && (
                                            <button
                                                onClick={() => handleDelete(surat.id)}
                                                className="bg-[#FF0909] p-2 rounded hover:bg-red-700"
                                                style={{ minWidth: "36px", minHeight: "36px" }}
                                            >
                                                <img src={hapusIcon} alt="Hapus" className="w-5 h-5 mx-auto" />
                                            </button>
                                            )}
                                            </>
                                        )}
                                        </div>
                                    </td>

                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="8" className="text-center py-4 text-gray-500">
                                    Tidak ada data surat keluar.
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
                        key={i + 1}
                        onClick={() => setCurrentPage(i + 1)}
                        className={`px-3 py-1 border rounded-md ${currentPage === i + 1
                            ? "bg-blue-600 text-white"
                            : "bg-white text-blue-600 hover:bg-blue-100"
                            }`}
                    >
                        {i + 1}
                    </button>
                ))}
            </div>

            {/* Modal Konfirmasi Hapus */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg w-96 text-center">
                        <h2 className="text-lg font-semibold mb-4">Konfirmasi Hapus</h2>
                        <p className="mb-6">Yakin ingin menghapus surat ini?</p>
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
        </div>
    );
};

export default SuratKeluar;
