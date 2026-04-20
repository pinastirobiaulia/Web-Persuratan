import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from 'axios';
import editIcon from "../../assets/icon/edit.svg";
import hapusIcon from "../../assets/icon/hapus.svg";

const KlasifikasiSuratMasuk = () => {
    const [data, setData] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [itemsPerPage, setItemsPerPage] = useState(5);
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedId, setSelectedId] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [editId, setEditId] = useState(null);
    const [editKode, setEditKode] = useState("");
    const [editNama, setEditNama] = useState("");
    const [showEditModal, setShowEditModal] = useState(false);

    const fetchData = async () => {
        try {
            const response = await axios.get(`http://localhost:5000/api/klasifikasimasuk`);
            setData(response.data);
            console.log("Data dari API:", response.data);
        } catch (error) {
            console.error("Gagal mengambil data:", error);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const filteredData = data.filter((item) =>
        (item?.namaklasifikasi?.toLowerCase() ?? "").includes(searchQuery.toLowerCase()) ||
        (item?.kodeklasifikasi?.toLowerCase() ?? "").includes(searchQuery.toLowerCase())
    );    

    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    const paginatedData = filteredData.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const handleSearchChange = (e) => {
        setSearchQuery(e.target.value);
        setCurrentPage(1);
    };

    const handleItemsPerPageChange = (e) => {
        setItemsPerPage(Number(e.target.value));
        setCurrentPage(1);
    };

    const handleDelete = (id) => {
        setSelectedId(id);
        setShowDeleteModal(true);
    };

    const confirmDelete = async () => {
        try {
            await axios.delete(`http://localhost:5000/api/klasifikasimasuk/delete/${selectedId}`);
            setShowDeleteModal(false);
            setSelectedId(null);
            fetchData(); // Refresh data
        } catch (error) {
            console.error("Gagal menghapus data:", error);
        }
    };

    const cancelDelete = () => {
        setShowDeleteModal(false);
        setSelectedId(null);
    };

    const openEditModal = (item) => {
        setEditId(item.id);
        setEditKode(item.kodeklasifikasi);
        setEditNama(item.namaklasifikasi);
        setShowEditModal(true);
    };

    const saveEdit = async () => {
        try {
            await axios.put(`http://localhost:5000/api/klasifikasimasuk/update/${editId}`, {
                kodeklasifikasi: editKode,
                namaklasifikasi: editNama,
            });
            setShowEditModal(false);
            setEditId(null);
            setEditNama("");
            fetchData(); // Refresh data
        } catch (error) {
            console.error("Gagal mengedit data:", error);
        }
    };

    const cancelEdit = () => {
        setShowEditModal(false);
        setEditId(null);
        setEditNama("");
    };

    return (
        <div className="p-6 bg-white rounded-md shadow-md">
            <h1 className="text-2xl font-bold mb-6">Klasifikasi Surat Masuk</h1>

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
                <Link
                    to="/tklasifikasimasuk"
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                    Tambah Klasifikasi Surat Masuk
                </Link>

                <input
                    type="text"
                    placeholder="Cari klasifikasi..."
                    value={searchQuery}
                    onChange={handleSearchChange}
                    className="border px-3 py-2 rounded-md w-full sm:w-80"
                />
            </div>

            <div className="flex items-center gap-2 mb-4 text-sm">
                <label htmlFor="jumlah">Tampilkan</label>
                <select
                    id="jumlah"
                    value={itemsPerPage}
                    onChange={handleItemsPerPageChange}
                    className="border rounded px-2 py-1"
                >
                    <option value={5}>5</option>
                    <option value={10}>10</option>
                    <option value={25}>25</option>
                </select>
                <span>data per halaman</span>
            </div>

            {/* Tabel Data */}
            <div className="overflow-x-auto">
                <table className="min-w-full bg-white border rounded">
                    <thead>
                        <tr className="bg-gray-100 text-left">
                            <th className="px-4 py-2 border">No</th>
                            <th className="px-4 py-2 border">Kode Klasifikasi</th>
                            <th className="px-4 py-2 border">Nama Klasifikasi</th>
                            <th className="px-4 py-2 border">Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedData.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="text-center py-4 text-gray-500">
                                    Tidak ada data ditemukan.
                                </td>
                            </tr>
                        ) : (
                            paginatedData.map((item, index) => (
                                <tr key={item.id} className="hover:bg-gray-50">
                                    <td className="px-4 py-2 border">
                                        {(currentPage - 1) * itemsPerPage + index + 1}
                                    </td>
                                    <td className="px-4 py-2 border">{item.kodeklasifikasi}</td>
                                    <td className="px-4 py-2 border">{item.namaklasifikasi}</td>
                                    <td className="px-4 py-2 border space-x-2">
                                        <button
                                            onClick={() => openEditModal(item)}
                                            className="bg-[#4E82EA] p-1 rounded"
                                            title="Edit Klasifikasi"
                                        >
                                            <img src={editIcon} alt="Edit" className="w-5 h-5" />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(item.id)}
                                            className="bg-[#FF0909] p-1 rounded"
                                            title="Hapus Klasifikasi"
                                        >
                                            <img src={hapusIcon} alt="Hapus" className="w-5 h-5" />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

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
            {showDeleteModal && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg w-96 text-center">
                        <h2 className="text-lg font-semibold mb-4">Konfirmasi Hapus</h2>
                        <p className="mb-6">Yakin ingin menghapus klasifikasi ini?</p>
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

            {/* Modal Edit */}
            {showEditModal && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg w-96">
                        <h2 className="text-lg font-semibold mb-4 text-center">Edit Klasifikasi Surat Masuk</h2>
                        <label className="block mb-2 font-medium" htmlFor="editKode">
                            Kode Klasifikasi
                        </label>
                        <input
                            id="editKode"
                            type="text"
                            value={editKode}
                            onChange={(e) => setEditKode(e.target.value)}
                            className="border rounded w-full px-3 py-2 mb-4"
                        />
                        <label className="block mb-2 font-medium" htmlFor="editNama">
                            Nama Klasifikasi
                        </label>
                        <input
                            id="editNama"
                            type="text"
                            value={editNama}
                            onChange={(e) => setEditNama(e.target.value)}
                            className="border rounded w-full px-3 py-2 mb-4"
                        />
                        <div className="flex justify-end gap-4">
                            <button
                                onClick={saveEdit}
                                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                            >
                                Simpan
                            </button>
                            <button
                                onClick={cancelEdit}
                                className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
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

export default KlasifikasiSuratMasuk;
