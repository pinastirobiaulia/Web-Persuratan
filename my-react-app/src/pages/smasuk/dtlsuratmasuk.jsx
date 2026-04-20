import { useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import persuratanIcon from "../../assets/icon/persuratan.svg";

const DetailSuratMasuk = () => {
    const { id } = useParams();
    const [surat, setSurat] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [role, setRole] = useState(null); // State untuk menyimpan role pengguna
    const [showWarningModal, setShowWarningModal] = useState(false);

    const [catatan, setCatatan] = useState("");
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    // const [selectedAction, setSelectedAction] = useState("");

    const [showActionSuccessModal, setShowActionSuccessModal] = useState(false);
    const [actionSuccessMessage, setActionSuccessMessage] = useState("");

    const [showConfirmModal, setShowConfirmModal] = useState(false);

    useEffect(() => {
        // Ambil role dari sessionStorage untuk pengecekan
        const userRole = sessionStorage.getItem('role');

        // --- LANGKAH DIAGNOSIS ---
        // Baris ini akan menampilkan nilai role yang tersimpan di browser ke console.
        console.log("DIAGNOSIS: Role dari sessionStorage adalah:", userRole);
        
        setRole(userRole);

        const fetchSurat = async () => {
            try {
                // Menambahkan token untuk otentikasi
                const token = sessionStorage.getItem("token");
                const response = await axios.get(`http://localhost:5000/api/suratmasuk/${id}`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
                console.log("Data surat masuk:", response.data);
                setSurat(response.data);
                setCatatan(response.data.catatan || "");
                // fetchSurat();
            } catch (err) {
                console.error("Gagal mengambil data surat:", err);
                setError("Surat tidak ditemukan.");
            } finally {
                setLoading(false);
            }
        };

        fetchSurat();
    }, [id]);

    if (loading) {
        return <div className="p-6">Memuat detail surat...</div>;
    }

    if (error || !surat) {
        return (
            <div className="p-6">
                <h1 className="text-xl font-semibold text-red-600">{error || "Surat tidak ditemukan."}</h1>
                <Link to="/suratmasuk" className="text-blue-600 underline mt-4 block">
                    Kembali ke daftar surat
                </Link>
            </div>
        );
    }
    
    const handleDisposisiClick = () => {
        if (surat.status === "Didisposisi") {
            setShowWarningModal(true);
        }
    };
    
    const handleUpdateCatatan = async () => {
        try {
            const token = sessionStorage.getItem("token");
            const response = await axios.patch(`http://localhost:5000/api/catatan/${surat.id}`, {
                catatan
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setCatatan(response.data.catatan); // update catatan lokal jika backend sukses
            setShowSuccessModal(true);
        } catch (error) {
            console.error("Gagal update catatan:", error);
            alert("Gagal memperbarui catatan.");
        }
    };
 
    const handleAjukanKeKepalaMuseum = async () => {
        try {
            const token = sessionStorage.getItem("token");
            const response = await axios.patch(`http://localhost:5000/api/${surat.id}/status`, {
                status: "Diajukan ke Kepala Museum"
            }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            setSurat(prev => ({
                ...prev,
                status: response.data.status || "Diajukan ke Kepala Museum"
            }));

            setActionSuccessMessage("Surat berhasil diajukan ke Kepala Museum.");
            setShowActionSuccessModal(true);
        } catch (error) {
            console.error("Gagal mengajukan ke Kepala Museum:", error);
            alert("Gagal mengajukan surat.");
        }
    };

    return (
        <div className="p-6 bg-white rounded-md shadow-md">
            <div className="flex items-center space-x-2 mb-4">
                            <img src={persuratanIcon} alt="Persuratan Icon" className="h-6 w-6" />
                            <h1 className="text-xl font-semibold">Detail Surat Masuk</h1>
                        </div>

            <table className="min-w-full border border-gray-300 text-sm text-gray-700 mb-6">
                <tbody>
                    <tr className="border-b border-gray-300">
                        <td className="px-4 py-2 font-bold w-40 border-r border-gray-300">Nomor Surat</td>
                        <td className="px-4 py-2">{surat.nomorSurat}</td>
                    </tr>
                    <tr className="border-b border-gray-300">
                        <td className="px-4 py-2 font-bold w-40 border-r border-gray-300">Sifat</td>
                        <td className="px-4 py-2">{surat.sifat}</td>
                    </tr>
                    <tr className="border-b border-gray-300 bg-gray-50">
                        <td className="px-4 py-2 font-bold w-40 border-r border-gray-300">Klasifikasi</td>
                        <td className="px-4 py-2">
                            {surat.KlasifikasiSuratMasuk
                                ? `${surat.KlasifikasiSuratMasuk.kodeklasifikasi} - ${surat.KlasifikasiSuratMasuk.namaklasifikasi}`
                                : "-"}
                        </td>
                    </tr>
                    <tr className="border-b border-gray-300 bg-gray-50">
                        <td className="px-4 py-2 font-bold w-40 border-r border-gray-300">Pengirim</td>
                        <td className="px-4 py-2">{surat.pengirim}</td>
                    </tr>
                    <tr className="border-b border-gray-300">
                        <td className="px-4 py-2 font-bold w-40 border-r border-gray-300">Lampiran</td>
                        <td className="px-4 py-2">{surat.lampiran}</td>
                    </tr>
                    <tr className="border-b border-gray-300">
                        <td className="px-4 py-2 font-bold w-40 border-r border-gray-300">Perihal</td>
                        <td className="px-4 py-2">{surat.perihal}</td>
                    </tr>
                    <tr className="border-b border-gray-300">
                        <td className="px-4 py-2 font-bold w-40 border-r border-gray-300">Tanggal Diterima</td>
                        <td className="px-4 py-2">{surat.tglditerima}</td>
                    </tr>
                    <tr className="border-b border-gray-300 bg-gray-50">
                        <td className="px-4 py-2 font-bold w-40 border-r border-gray-300">Tanggal Surat</td>
                        <td className="px-4 py-2">{surat.tglSurat}</td>
                    </tr>
                    <tr className="border-b border-gray-300 bg-gray-50">
                        <td className="px-4 py-2 font-bold w-40 border-r border-gray-300">Status</td>
                        <td className="px-4 py-2">{surat.status}</td>
                    </tr>
                    
                </tbody>
            </table>

            {/* Tombol Ajukan ke Kepala Museum */}
            {/* {(role === "admin" || role === "kaurtatalaksana") &&  */}
            {(role === "staffkepala") && 
            surat.status !== "Diajukan ke Kepala Museum" && surat.status !== "Didisposisi" && (
                <div className="mb-4">
                    <button
                        // onClick={handleAjukanKeKepala Museum}
                        onClick={() => setShowConfirmModal(true)}
                        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                    >
                        Ajukan ke Kepala Museum
                    </button>
                </div>
            )}

            <div className="mt-4">
                <label htmlFor="catatan" className="block font-semibold mb-2">Catatan:</label>

                <textarea
                    id="catatan"
                    rows={4}
                    className={`w-full p-3 border border-gray-300 rounded resize-none text-gray-700 ${!(role === "staffkepala" || role === "admin") ? "bg-gray-100" : ""}`}
                    value={catatan || ""}
                    onChange={(e) => setCatatan(e.target.value)}
                    placeholder={(role === "staffkepala" || role === "admin") ? "Berikan catatan untuk surat ini jika diperlukan..." : ""}
                    readOnly={!(role === "staffkepala" || role === "admin")}
                />
            </div>


            <div className="mt-6 flex gap-4">
            <a
                    href={`http://localhost:5000/api/suratmasuk/view/${surat.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                    Lihat Surat
                </a>

            {(role === "staffkepala" || role === "admin") && (
                    <button
                        onClick={handleUpdateCatatan}
                        className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                    >
                        Simpan Catatan
                    </button>
                )}

       {/* {role && (role.toLowerCase() === 'kepalamuseum' || role.toLowerCase() === 'admin') && ( */}
            {role && (role.toLowerCase() === 'kepalamuseum') && (
                    surat.status === "Didisposisi" ? (
                        <button
                            onClick={handleDisposisiClick}
                            className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
                        >
                            Disposisi Surat
                        </button>
                    ) : (
                        <Link
                            to={`/disposisi/${surat.id}`}
                                className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
                        >
                            Disposisi Surat
                        </Link>
                    )
                )}

            </div>

            {showWarningModal && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg w-96 text-center">
                        <h2 className="text-lg font-semibold mb-4">Tidak Dapat Didisposisikan</h2>
                        <p className="mb-6">Surat ini sudah didisposisikan</p>
                        <button
                            onClick={() => setShowWarningModal(false)}
                            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                        >
                            Tutup
                        </button>
                    </div>
                </div>
            )}

            <div className="mt-6 text-right">
                <Link
                    to="/suratmasuk"
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                    Kembali
                </Link>
            </div>

            {showSuccessModal && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg w-96 text-center">
                        <h2 className="text-lg font-semibold mb-4 text-green-700">Berhasil</h2>
                        <p className="mb-6">Catatan berhasil diperbarui.</p>
                        <button
                            onClick={() => setShowSuccessModal(false)}
                            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                        >
                            Tutup
                        </button>
                    </div>
                </div>
            )}

            {showActionSuccessModal && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg w-96 text-center">
                        <h2 className="text-lg font-semibold mb-4 text-green-700">Berhasil</h2>
                        <p className="mb-6">{actionSuccessMessage}</p>
                        <button
                            onClick={() => setShowActionSuccessModal(false)}
                            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                        >
                            Tutup
                        </button>
                    </div>
                </div>
            )}

            {showConfirmModal && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg w-96 text-center">
                        <h2 className="text-lg font-semibold mb-4 text-gray-800">Konfirmasi</h2>
                        <p className="mb-6">Apakah Anda yakin ingin mengajukan surat ini ke Kepala Museum?</p>
                        <div className="flex justify-center gap-4">
                            <button
                                onClick={() => {
                                    handleAjukanKeKepalaMuseum();
                                    setShowConfirmModal(false);
                                }}
                                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                            >
                                Ya, Ajukan
                            </button>
                            <button
                                onClick={() => setShowConfirmModal(false)}
                                className="bg-gray-300 text-gray-800 px-4 py-2 rounded hover:bg-gray-400"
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

export default DetailSuratMasuk;
