import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import editIcon from "../../assets/icon/edit.svg";
import hapusIcon from "../../assets/icon/hapus.svg";

const DataPegawai = () => {
    const [pegawai, setPegawai] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [searchQuery, setSearchQuery] = useState("");
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [showModal, setShowModal] = useState(false);
    const [selectedId, setSelectedId] = useState(null);

    const [showHasAccountModal, setShowHasAccountModal] = useState(false);
    const [showErrorModal, setShowErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const response = await axios.get("http://localhost:5000/api/pegawai");
            setPegawai(response.data);
        } catch (error) {
            console.error("Gagal mengambil data pegawai:", error);
        }
    };
    
    const handleDelete = (id) => {
        setSelectedId(id);
        setShowModal(true);
    };

    const confirmDelete = async () => {
        try {
            const response = await axios.delete(`http://localhost:5000/api/pegawai/delete/${selectedId}`);

            if (response.status === 200) {
                fetchData();
                setShowModal(false);
                setSelectedId(null);
            }
        } catch (error) {
            const errorMessage = error.response?.data?.message || "Gagal menghapus pegawai.";
            console.error("Gagal menghapus pegawai:", errorMessage);

            if (errorMessage.toLowerCase().includes("masih memiliki akun")) {
                setShowHasAccountModal(true); // tampilkan modal khusus
            } else {
                setErrorMessage(errorMessage); 
                setErrorMessage(errorMessage);
            }
            setShowModal(false); // Tutup konfirmasi
            setShowErrorModal(true);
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

    const filteredData = pegawai.filter((p) =>
        Object.values(p).some((value) =>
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
                {/* Bisa tambahkan icon di sini jika mau */}
                <h1 className="text-xl font-semibold">Data Pegawai</h1>
            </div>

            {/* Tambah & Cari */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-4 gap-4">
                <Link
                    to="/tambahpegawai"
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 w-max"
                >
                    Tambah Pegawai
                </Link>
                <input
                    type="text"
                    placeholder="Cari pegawai..."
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

            {/* Tabel Pegawai */}
            <div className="overflow-x-auto">
                <table className="min-w-full table-auto border border-gray-200">
                    <thead>
                        <tr className="bg-blue-100 text-left text-sm font-semibold text-gray-700">
                            <th className="px-4 py-2 border">No</th>
                            <th className="px-4 py-2 border">Nama</th>
                            <th className="px-4 py-2 border">NIP</th>
                            <th className="px-4 py-2 border">Jabatan</th>
                            <th className="px-4 py-2 border">Email</th>
                            <th className="px-4 py-2 border">No Telpon</th>
                            <th className="px-4 py-2 border">Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedData.length > 0 ? (
                            paginatedData.map((p, index) => (
                                <tr key={p.id} className="text-sm text-gray-600 hover:bg-gray-50">
                                    <td className="px-4 py-2 border">{startIndex + index + 1}</td>
                                    <td className="px-4 py-2 border">{p.nama}</td>
                                    <td className="px-4 py-2 border">{p.nip}</td>
                                    <td className="px-4 py-2 border">{p.jabatan}</td>
                                    <td className="px-4 py-2 border">{p.email}</td>
                                    <td className="px-4 py-2 border">{p.notelp}</td>
                                    <td className="px-4 py-2 border max-w-[140px]">
                                        <div className="flex items-center justify-center gap-2">
                                            <Link
                                                to={`/kelolapegawai/edit/${p.id}`}
                                                className="bg-[#4E82EA] p-2 rounded hover:bg-blue-700"
                                                title="Edit Pegawai"
                                                style={{ minWidth: "36px", minHeight: "36px" }}
                                            >
                                                <img src={editIcon} alt="Edit" className="w-5 h-5 mx-auto" />
                                            </Link>
                                            <button
                                                onClick={() => handleDelete(p.id)}
                                                className="bg-[#FF0909] p-2 rounded hover:bg-red-700"
                                                style={{ minWidth: "36px", minHeight: "36px" }}
                                            >
                                                <img src={hapusIcon} alt="Hapus" className="w-5 h-5 mx-auto" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="7" className="text-center py-4 text-gray-500">
                                    Tidak ada data pegawai.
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
                        <p className="mb-6">Yakin ingin menghapus pegawai ini?</p>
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

            {/* Modal Gagal */}
            {showErrorModal && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg w-96 text-center">
                        <h2 className="text-lg font-semibold mb-4 text-red-700">
                            Gagal Menghapus
                        </h2>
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

            {showHasAccountModal && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg w-96 text-center">
                        <h2 className="text-lg font-semibold mb-4 text-red-700">
                            Tidak Dapat Menghapus Pegawai
                        </h2>
                        <p className="mb-4">
                            Pegawai ini masih memiliki akun pengguna aktif. Silakan hapus akun terlebih dahulu.
                        </p>
                        <button
                            onClick={() => setShowHasAccountModal(false)}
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

export default DataPegawai;