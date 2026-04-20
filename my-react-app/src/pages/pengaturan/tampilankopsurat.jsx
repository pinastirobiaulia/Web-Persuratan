import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import editIcon from "../../assets/icon/edit.svg";
import lihatIcon from "../../assets/icon/lihat.svg";
import hapusIcon from "../../assets/icon/hapus.svg";

const TampilanKopSurat = () => {
    const [kopSurat, setKopSurat] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [showModal, setShowModal] = useState(false);
    const [selectedId, setSelectedId] = useState(null);

    useEffect(() => {
        const fetchKopSurat = async () => {
            try {
                const res = await axios.get("http://localhost:5000/api/kopsurat", {
                    withCredentials: true
                });
                setKopSurat(res.data);
            } catch (err) {
                console.error("Gagal mengambil data kop surat:", err);
            }
        };

        fetchKopSurat();
    }, []);

    const handleDelete = (id) => {
        setSelectedId(id);
        setShowModal(true);
    };

    const confirmDelete = async () => {
        try {
            await axios.delete(`http://localhost:5000/api/kopsurat/${selectedId}`, {
                withCredentials: true,
            });
            setKopSurat(prev => prev.filter(item => item.id !== selectedId));
        } catch (error) {
            console.error("Gagal menghapus data:", error);
            alert("Gagal menghapus data kop surat.");
        } finally {
            setShowModal(false);
            setSelectedId(null);
        }
    };    

    const cancelDelete = () => {
        setShowModal(false);
        setSelectedId(null);
    };

    const handleItemsPerPageChange = (e) => {
        setItemsPerPage(Number(e.target.value));
        setCurrentPage(1);
    };

    const handleSearchChange = (e) => {
        setSearchQuery(e.target.value);
        setCurrentPage(1);
    };

    const filteredData = kopSurat.filter(item =>
        Object.values(item).some(val =>
            String(val).toLowerCase().includes(searchQuery.toLowerCase())
        )
    );

    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedData = filteredData.slice(startIndex, startIndex + itemsPerPage);

    return (
        <div className="p-6 bg-white rounded-md shadow-md">
            {/* Judul */}
            <div className="flex items-center space-x-2 mb-4">
                <h1 className="text-xl font-semibold">Data Kop Surat</h1>
            </div>

            {/* Tambah & Pencarian */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-4 gap-4">
                <div className="flex flex-col gap-2">
                    <Link
                        to="/tambahkopsurat"
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 w-max"
                    >
                        Tambah Kop Surat
                    </Link>

                    <div className="flex items-center gap-2">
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
                </div>

                <div className="flex items-center gap-2">
                    <input
                        type="text"
                        placeholder="Cari surat..."
                        value={searchQuery}
                        onChange={handleSearchChange}
                        className="border px-3 py-2 rounded-md w-full sm:w-80"
                    />
                </div>
            </div>

            {/* Tabel */}
            <div className="overflow-x-auto">
                <table className="min-w-full table-auto border border-gray-200">
                    <thead className="bg-blue-100 text-sm text-gray-700">
                        <tr>
                            <th className="px-3 py-2 border">No</th>
                            <th className="px-3 py-2 border">Nama Museum</th>
                            {/* <th className="px-3 py-2 border">Nama Kecamatan</th>
                            <th className="px-3 py-2 border">Nama Kalurahan</th> */}
                            <th className="px-3 py-2 border">Logo</th>
                            <th className="px-3 py-2 border">Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedData.length > 0 ? (
                            paginatedData.map((item, index) => (
                                <tr key={item.id} className="text-sm hover:bg-gray-50">
                                    <td className="px-3 py-2 border">{startIndex + index + 1}</td>
                                    <td className="px-3 py-2 border">{item.namaPemerintahan}</td>
                                    {/* <td className="px-3 py-2 border">{item.namaKecamatan}</td>
                                    <td className="px-3 py-2 border">{item.namaKalurahan}</td> */}
                                    <td className="px-3 py-2 border">{item.logo}</td>
                                    <td className="px-3 py-2 border text-center">
                                        <div className="flex justify-center gap-2">
                                            <Link to={`/editkopsurat/${item.id}`} className="bg-blue-500 p-2 rounded hover:bg-blue-700">
                                                <img src={editIcon} alt="Edit" className="w-4 h-4" />
                                            </Link>
                                            <Link to={`/detailkopsurat/${item.id}`} className="bg-gray-400 p-2 rounded hover:bg-gray-500">
                                                <img src={lihatIcon} alt="Lihat" className="w-4 h-4" />
                                            </Link>
                                            <button onClick={() => handleDelete(item.id)} className="bg-red-500 p-2 rounded hover:bg-red-700">
                                                <img src={hapusIcon} alt="Hapus" className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6" className="text-center py-4 text-gray-500">
                                    Tidak ada data kop surat.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            <div className="mt-4 flex justify-center gap-2">
                {Array.from({ length: totalPages }, (_, i) => (
                    <button
                        key={i}
                        onClick={() => setCurrentPage(i + 1)}
                        className={`px-3 py-1 border rounded ${currentPage === i + 1 ? "bg-blue-600 text-white" : "hover:bg-blue-100 text-blue-600"}`}
                    >
                        {i + 1}
                    </button>
                ))}
            </div>

            {/* Modal Konfirmasi */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
                    <div className="bg-white p-6 rounded shadow-lg text-center w-80">
                        <h2 className="text-lg font-semibold mb-3">Konfirmasi Hapus</h2>
                        <p className="mb-4">Yakin ingin menghapus data ini?</p>
                        <div className="flex justify-center gap-4">
                            <button onClick={confirmDelete} className="bg-red-600 px-4 py-2 text-white rounded hover:bg-red-700">Hapus</button>
                            <button onClick={cancelDelete} className="bg-blue-600 px-4 py-2 text-white rounded hover:bg-blue-700">Batal</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TampilanKopSurat;