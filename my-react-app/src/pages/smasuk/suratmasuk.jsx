import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import persuratanIcon from "../../assets/icon/persuratan.svg";
import editIcon from "../../assets/icon/edit.svg";
import lihatIcon from "../../assets/icon/lihat.svg";
import hapusIcon from "../../assets/icon/hapus.svg";

const SuratMasuk = () => {
    const [suratMasuk, setSuratMasuk] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [searchQuery, setSearchQuery] = useState("");
    const [itemsPerPage, setItemsPerPage] = useState(10);

    const [showModal, setShowModal] = useState(false);
    const [selectedId, setSelectedId] = useState(null);

    const [errorMessage, setErrorMessage] = useState("");
    const [showErrorModal, setShowErrorModal] = useState(false);
    const [hasDisposisi, setHasDisposisi] = useState(false);

    const navigate = useNavigate();

    const role = sessionStorage.getItem("role");

    const handleDelete = async (id) => {
        const surat = suratMasuk.find(s => s.id === id);

        if (!surat) return;

        setSelectedId(id);

        if (parseInt(surat.jumlahDisposisi) > 0) {
            setHasDisposisi(true); // 👈 tambahkan ini
            setErrorMessage("Surat ini sudah pernah didisposisikan. Menghapus surat ini juga akan menghapus semua disposisinya.");
        } else {
            setHasDisposisi(false); // 👈 tambahkan ini juga
            setErrorMessage("Yakin ingin menghapus surat ini?");
        }

        setShowModal(true);
    };    
    

    const confirmDelete = async () => {
        try {
            await axios.delete(`http://localhost:5000/api/suratmasuk/${selectedId}`);
            setSuratMasuk((prevData) => prevData.filter((surat) => surat.id !== selectedId));
            setShowModal(false);
            setSelectedId(null);
        } catch (error) {
            console.error("Gagal menghapus surat:", error);

            if (error.response && error.response.data && error.response.data.message) {
                setErrorMessage(error.response.data.message); // Ambil pesan dari backend
            } else {
                setErrorMessage("Terjadi kesalahan saat menghapus surat.");
            }

            setShowErrorModal(true);
            setShowModal(false);
            setSelectedId(null);
        }
    };
    
    
    const handleLihat = async (id) => {
        const token = sessionStorage.getItem("token");
        try {
            await axios.get(`http://localhost:5000/api/suratmasuk/${id}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            navigate(`/dtlsuratmasuk/${id}`);
        } catch (error) {
            console.error("Gagal membuka surat:", error);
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

    const filteredData = suratMasuk.filter((surat) =>
        Object.values(surat).some((value) =>
            String(value).toLowerCase().includes(searchQuery.toLowerCase())
        )
    );

    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedData = filteredData.slice(startIndex, startIndex + itemsPerPage);

    useEffect(() => {
        const role = sessionStorage.getItem("role");
        console.log("Role yang sedang login:", role);
        const token = sessionStorage.getItem("token");
        const fetchSuratMasuk = async () => {
            try {
                const response = await axios.get("http://localhost:5000/api/suratmasuk", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    }
                });
                setSuratMasuk(response.data);

            } catch (error) {
                console.error("Gagal mengambil data surat:", error);
            }
        };
        fetchSuratMasuk();
    }, []);

    return (
        <div className="p-6 bg-white rounded-md shadow-md">
            {/* Judul */}
            <div className="flex items-center space-x-2 mb-4">
                <img src={persuratanIcon} alt="Persuratan Icon" className="h-6 w-6" />
                <h1 className="text-xl font-semibold">Data Surat Masuk</h1>
            </div>

            {/* Tambah Surat Masuk & Pencarian */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-4 gap-4">
                {/* Kiri: Tambah Surat & Dropdown */}
                <div className="flex flex-col gap-2">
                    {(role === "admin" || role === "staffkepala") && (
                        <Link
                            to="/tsuratmasuk"
                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 w-max"
                        >
                            Tambah Surat Masuk
                        </Link>
                    )}

                    {/* Dropdown jumlah data selalu tampil */}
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

                {/* Kanan: Pencarian */}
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


            {/* Tabel Surat */}
            <div className="overflow-x-auto w-full">
                <table className="min-w-full table-auto border border-gray-200">
                    <thead>
                        <tr className="bg-blue-100 text-left text-sm font-semibold text-gray-700">
                            <th className="px-2 py-1 border">No</th>
                            <th className="px-2 py-1 border">Nomor Surat</th>
                            <th className="px-2 py-1 border">Pengirim</th>
                            <th className="px-2 py-1 border">Perihal</th>
                            <th className="px-2 py-1 border">Tanggal Surat</th>
                            <th className="px-2 py-1 border">Tanggal Diterima</th>
                            <th className="px-2 py-1 border">Sifat</th>
                            <th className="px-2 py-1 border">Status</th>
                            <th className="px-2 py-1 border">Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedData.length > 0 ? (
                            paginatedData.map((surat, index) => (
                                <tr key={surat.id} className="text-sm text-gray-600 hover:bg-gray-50">
                                    <td className="px-2 py-1 border">{startIndex + index + 1}</td>
                                    <td className="px-2 py-1 border">{surat.nomorSurat}</td>
                                    <td className="px-2 py-1 border">{surat.pengirim}</td>
                                    <td className="px-2 py-1 border">{surat.perihal}</td>
                                    <td className="px-2 py-1 border">{surat.tglSurat}</td>
                                    <td className="px-2 py-1 border">{surat.tglditerima}</td>
                                    <td className="px-2 py-1 border">{surat.sifat}</td>
                                    <td className="px-2 py-1 border text-center align-middle">
                                        <span className={`px-2 py-1 rounded font-semibold whitespace-nowrap text-xs
                                            ${surat.status === 'Belum Dibaca' ? 'bg-gray-200 text-gray-700' :
                                            surat.status === 'Sudah Dibaca' ? 'bg-yellow-200 text-yellow-800' :
                                                surat.status === 'Diajukan ke Kepala Museum' ? 'bg-orange-200 text-orange-800' :
                                                    surat.status === 'Didisposisi' ? 'bg-blue-200 text-blue-800' :
                                                        // surat.status === 'Diarsipkan' ? 'bg-green-200 text-green-800' :
                                                        'bg-red-200 text-red-800' // jika status tidak valid
                                            }`}>
                                            {['Belum Dibaca', 'Sudah Dibaca', 'Diajukan ke Kepala Museum', 'Didisposisi', 'Diarsipkan'].includes(surat.status)
                                                ? surat.status
                                                : 'Status Tidak Valid'}
                                        </span>

                                    </td>

                                    <td className="px-2 py-1 border max-w-[160px]">
                                        <div className="flex items-center justify-center gap-2">
                                            {(role === "admin" || role === "staffkepala") && (
                                                <>
                                                    <Link
                                                        to={`/suratmasuk/edit/${surat.id}`}
                                                        className="bg-[#4E82EA] p-2 rounded hover:bg-blue-700"
                                                        title="Edit Surat"
                                                        style={{ minWidth: "36px", minHeight: "36px" }}
                                                    >
                                                        <img src={editIcon} alt="Edit" className="w-5 h-5 mx-auto" />
                                                    </Link>

                                                    <button
                                                        onClick={() => handleLihat(surat.id)}
                                                        className="bg-gray-300 p-2 rounded hover:bg-gray-400"
                                                        title="Lihat Surat"
                                                        style={{ minWidth: "36px", minHeight: "36px" }}
                                                    >
                                                        <img src={lihatIcon} alt="Lihat" className="w-5 h-5 mx-auto" />
                                                    </button>

                                                    <button
                                                        onClick={() => handleDelete(surat.id)}
                                                        className="bg-[#FF0909] p-2 rounded hover:bg-red-700"
                                                        title="Hapus Surat"
                                                        style={{ minWidth: "36px", minHeight: "36px" }}
                                                    >
                                                        <img src={hapusIcon} alt="Hapus" className="w-5 h-5 mx-auto" />
                                                    </button>
                                                </>
                                            )}

                                            {role === "carik" && (
                                                <button
                                                    onClick={() => handleLihat(surat.id)}
                                                    className="bg-yellow-400 p-2 rounded hover:bg-yellow-500 text-white font-medium text-xs"
                                                    title="Periksa Surat"
                                                    style={{ minWidth: "36px", minHeight: "36px" }}
                                                >
                                                    Periksa
                                                </button>
                                            )}

                                            {role === "kepalamuseum" && (
                                                <button
                                                    onClick={() => handleLihat(surat.id)}
                                                    className="bg-yellow-400 p-2 rounded hover:bg-yellow-500 text-white font-medium text-xs"
                                                    title="Periksa Surat"
                                                    style={{ minWidth: "36px", minHeight: "36px" }}
                                                >
                                                    Periksa
                                                </button>
                                            )}

                                        </div>
                                    </td>

                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="9" className="text-center py-4 text-gray-500">
                                    Tidak ada data surat masuk.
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

            {/* Modal Error */}
            {showErrorModal && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg w-96 text-center">
                        <h2 className="text-lg font-semibold mb-4 text-red-600">Gagal Menghapus</h2>
                        <p className="mb-6 text-gray-700">{errorMessage}</p>
                        <div className="flex justify-center">
                            <button
                                onClick={() => setShowErrorModal(false)}
                                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Konfirmasi Hapus */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg w-96 text-center">
                        <h2 className="text-lg font-semibold mb-4">Konfirmasi Hapus</h2>

                        {hasDisposisi && (
                            <div className="mb-4 text-sm text-red-600 bg-red-100 p-2 rounded">
                                <strong>⚠️ Peringatan:</strong><br />
                                Surat ini sudah memiliki data disposisi. Jika dilanjutkan, semua data disposisi yang terkait akan ikut terhapus.
                            </div>
                        )}

                        <p className="mb-6">{errorMessage}</p>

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

export default SuratMasuk;