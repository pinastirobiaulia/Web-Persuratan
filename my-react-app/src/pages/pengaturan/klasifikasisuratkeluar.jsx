import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from 'axios';
import editIcon from "../../assets/icon/edit.svg";
import hapusIcon from "../../assets/icon/hapus.svg";

const KlasifikasiSuratKeluar = () => {
    const [data, setData] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [itemsPerPage, setItemsPerPage] = useState(5);
    const [currentPage, setCurrentPage] = useState(1);

    const [selectedId, setSelectedId] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    const [editId, setEditId] = useState(null);
    const [editKode, setEditKode] = useState(null);
    const [editNama, setEditNama] = useState("");
    const [showEditModal, setShowEditModal] = useState(false);

    const fetchData = async () => {
        try {
            const response = await axios.get(`http://localhost:5000/api/klasifikasikeluar`);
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

    // Delete handlers
    const handleDelete = (id) => {
        setSelectedId(id);
        setShowDeleteModal(true);
    };

    const confirmDelete = async () => {
        try {
            await axios.delete(`http://localhost:5000/api/klasifikasikeluar/delete/${selectedId}`);
            setData(prev => prev.filter(item => item.kodeklasifikasi !== selectedId));
            setShowDeleteModal(false);
            setSelectedId(null);
        } catch (error) {
            console.error("Gagal hapus data:", error);
        }
    };    

    const cancelDelete = () => {
        setShowDeleteModal(false);
        setSelectedId(null);
    };

    // Edit handlers
    const openEditModal = (item) => {
        setEditId(item.id);
        setEditKode(item.kodeklasifikasi);
        setEditNama(item.namaklasifikasi);
        setShowEditModal(true);
    };

    const saveEdit = async () => {
        if (!editNama.trim()) return alert("Nama klasifikasi tidak boleh kosong.");

        try {
            const response = await axios.put(`http://localhost:5000/api/klasifikasikeluar/update/${editId}`, {
                kodeklasifikasi: editKode, 
                namaklasifikasi: editNama,
            });
            const updated = response.data.data;
            setData(prev =>
                prev.map(item =>
                    item.id === editId ? updated : item
                )
            );
            // setData(prev =>
            //     prev.map(item =>
            //         item.kodeklasifikasi === editKode
            //             ? { ...item, namaklasifikasi: editNama }
            //             : item
            //     )
            // );
            cancelEdit();
        } catch (error) {
            console.error("Gagal edit data:", error);
        }
    };
    

    const cancelEdit = () => {
        setEditKode(null);
        setEditNama("");
        setShowEditModal(false);
    };

    return (
        <div className="p-6 bg-white rounded-md shadow-md">
            <h1 className="text-2xl font-bold mb-6">Klasifikasi Surat Keluar</h1>

            {/* Tambah & Cari */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-4 gap-4">
                <Link
                    to="/tklasifikasikeluar"
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 w-max"
                >
                    Tambah Klasifikasi Surat Keluar
                </Link>

                <input
                    type="text"
                    placeholder="Cari klasifikasi..."
                    value={searchQuery}
                    onChange={handleSearchChange}
                    className="border px-3 py-2 rounded-md w-full sm:w-80"
                />
            </div>

            {/* Jumlah per halaman */}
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

            {/* Tabel */}
            <div className="overflow-x-auto">
                <table className="min-w-full bg-white border rounded">
                    <thead className="bg-gray-100 text-left">
                        <tr>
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
                                <tr key={item.kodeklasifikasi} className="hover:bg-gray-50">
                                    <td className="px-4 py-2 border">
                                        {(currentPage - 1) * itemsPerPage + index + 1}
                                    </td>
                                    <td className="px-4 py-2 border">{item.kodeklasifikasi}</td>
                                    <td className="px-4 py-2 border">{item.namaklasifikasi}</td>
                                    <td className="px-4 py-2 border space-x-2">
                                        <button
                                            onClick={() => openEditModal(item)}
                                            className="bg-blue-500 p-1 rounded hover:bg-blue-600"
                                            title="Edit"
                                        >
                                            <img src={editIcon} alt="Edit" className="w-5 h-5 inline" />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(item.kodeklasifikasi)}
                                            className="bg-red-600 p-1 rounded hover:bg-red-700"
                                            title="Hapus"
                                        >
                                            <img src={hapusIcon} alt="Hapus" className="w-5 h-5 inline" />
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

            {/* Modal Hapus */}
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
                        <h2 className="text-lg font-semibold mb-4 text-center">
                            Edit Klasifikasi Surat Keluar
                        </h2>
                        <label className="block mb-2 font-medium" htmlFor="editId">
                            Kode Klasifikasi
                        </label>
                        <input
                            id="editId"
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
                            autoFocus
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

export default KlasifikasiSuratKeluar;