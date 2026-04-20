import { useParams, Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";
import persuratanIcon from "../../assets/icon/persuratan.svg";

const formatTanggalHari = (isoDate) => {
    if (!isoDate) return "-";
    const date = new Date(isoDate);
    const options = { weekday: "long", year: "numeric", month: "long", day: "numeric" };
    return date.toLocaleDateString("id-ID", options);
};

const DetailSuratKeluar = () => {
    const { id } = useParams();
    const [surat, setSurat] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const token = sessionStorage.getItem("token");
    const [userRole, setUserRole] = useState("");
    const [catatan, setCatatan] = useState("");

    const navigate = useNavigate();
    const [modalMessage, setModalMessage] = useState(null);
    const [modalType, setModalType] = useState("success"); // atau 'error'


    useEffect(() => {
        const token = sessionStorage.getItem("token");
        if (token) {
            const payload = JSON.parse(atob(token.split('.')[1]));
            setUserRole(payload.role);
            // setUserId(payload.id);
        }
    }, []);

    useEffect(() => {
        const fetchSuratKeluar = async () => {
            try {
                const res = await axios.get(`http://localhost:5000/api/suratkeluar/${id}`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                setSurat(res.data);
            } catch (err) {
                console.error("Gagal mengambil data surat keluar:", err);
                setError("Data surat tidak ditemukan.");
            } finally {
                setLoading(false);
            }
        };

        fetchSuratKeluar();
    }, [id]);

    useEffect(() => {
        if (surat?.catatan) {
            setCatatan(surat.catatan);
        }
    }, [surat]);

    // ✅ Letakkan fungsi ini DI SINI
    const handleTindakan = async (status) => {
        try {
            await axios.put(`http://localhost:5000/api/suratkeluar/update/${surat.id}`, {
                catatan,
                status
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            // alert("Tindakan berhasil dikirim.");
            // setSurat({ ...surat, status, catatan });
            setSurat({ ...surat, status, catatan });
            setModalType("success");
            setModalMessage(`Surat berhasil ${status === "Disetujui Kepala Museum" ? "disetujui" : "diberi catatan revisi"}.`);
        } catch (err) {
            console.error("Gagal mengirim tindakan:", err.response?.data || error.message);
            // alert("Gagal mengirim tindakan.");
            setModalType("error");
            setModalMessage("Gagal mengirim tindakan.");
        }
    };

    if (loading) return <div className="p-6">Memuat data surat...</div>;
    if (error || !surat) {
        return (
            <div className="p-6">
                <h1 className="text-xl font-semibold text-red-600">{error || "Surat tidak ditemukan."}</h1>
                <Link to="/suratkeluar" className="text-blue-600 underline mt-4 block">
                    Kembali ke daftar surat
                </Link>
            </div>
        );
    }

    return (
        <div className="p-6 bg-white rounded-md shadow-md">
            <div className="flex items-center space-x-2 mb-4">
                <img src={persuratanIcon} alt="Persuratan Icon" className="h-6 w-6" />
                <h1 className="text-xl font-semibold">Detail Surat Keluar</h1>
            </div>

            <table className="min-w-full border border-gray-300 text-sm text-gray-700 mb-6">
                <tbody>
                    <tr className="border-b border-gray-300">
                        <td className="px-4 py-2 font-bold w-40 border-r border-gray-300">Nomor Surat</td>
                        <td className="px-4 py-2">{surat.nomorSurat}</td>
                    </tr>
                    <tr className="border-b border-gray-300">
                        <td className="px-4 py-2 font-bold border-r border-gray-300">Sifat</td>
                        <td className="px-4 py-2">{surat.sifat}</td>
                    </tr>
                    <tr className="border-b border-gray-300 bg-gray-50">
                        <td className="px-4 py-2 font-bold border-r border-gray-300">Klasifikasi</td>
                        <td className="px-4 py-2">
                            {surat.klasifikasi
                                ? `${surat.klasifikasi.kode} - ${surat.klasifikasi.nama}`
                                : '-'}

                        </td>
                    </tr>
                    <tr className="border-b border-gray-300 bg-gray-50">
                        <td className="px-4 py-2 font-bold border-r border-gray-300">Penerima</td>
                        <td className="px-4 py-2">{surat.penerima}</td>
                    </tr>
                    <tr className="border-b border-gray-300">
                        <td className="px-4 py-2 font-bold border-r border-gray-300">Perihal</td>
                        <td className="px-4 py-2">{surat.perihal}</td>
                    </tr>
                    <tr className="border-b border-gray-300 bg-gray-50">
                        <td className="px-4 py-2 font-bold border-r border-gray-300">Tanggal Dibuat</td>
                        <td className="px-4 py-2">{surat.tglDibuat}</td>
                    </tr>
                    <tr className="border-b border-gray-300">
                        <td className="px-4 py-2 font-bold border-r border-gray-300">Tanggal Surat</td>
                        <td className="px-4 py-2">{surat.tglSurat}</td>
                    </tr>
                    <tr className="border-b border-gray-300 bg-gray-50">
                        <td className="px-4 py-2 font-bold border-r border-gray-300">Status</td>
                        <td className="px-4 py-2">{surat.status}</td>
                    </tr>

                    <tr className="border-b border-gray-300">
                        <td className="px-4 py-2 font-bold border-r border-gray-300">Dibuat Oleh</td>
                        <td className="px-4 py-2">
                            {surat.dibuatOleh.nama} <br />
                            <span className="text-gray-500 text-xs">{formatTanggalHari(surat.dibuatOleh.tanggal)}</span>
                        </td>
                    </tr> 
                    <tr className="border-b border-gray-300 bg-gray-50">
                        <td className="px-4 py-2 font-bold border-r border-gray-300">Diupdate Oleh</td>
                        <td className="px-4 py-2">
                            {surat.diupdateOleh.nama} <br />
                            <span className="text-gray-500 text-xs">{formatTanggalHari(surat.diupdateOleh.tanggal)}</span>
                        </td>
                    </tr>
                </tbody>
            </table>

            <div className="mt-6 flex gap-4">
                <Link
                    to={`http://localhost:5000/api/viewpdf/${surat.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                    Lihat Surat
                </Link>
                {/* <a
                    href={`http://localhost:5000/api/downloadpdf/${surat.id}`}
                    className="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600"
                >
                    Download Surat
                </a> */}

            </div>

            {/* Kolom Catatan & Tindakan */}
            {userRole === "kepalamuseum" && (
                <div className="mt-6">
                    <label htmlFor="catatan" className="block font-semibold mb-2">Catatan:</label>
                    <textarea
                        id="catatan"
                        rows={4}
                        className="w-full p-3 border border-gray-300 rounded resize-none bg-white text-gray-700"
                        value={catatan}
                        onChange={(e) => setCatatan(e.target.value)}
                    />

                    <div className="flex gap-4 mt-4">
                        <button
                            onClick={() => handleTindakan("Disetujui Kepala Museum")}
                            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                        >
                            Setujui Surat
                        </button>
                        <button
                            onClick={() => handleTindakan("Perlu Revisi")}
                            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                        >
                            Perlu Revisi
                        </button>
                    </div>
                </div>
            )}
          
                {/* Kolom Catatan dari Kepala Museum */ }
            {surat.catatan && userRole !== "kepalamuseum" &&(
                <div className="mt-6">
                    <label htmlFor="catatan" className="block font-semibold mb-2">Catatan dari Kepala Museum:</label>
                    <textarea
                        id="catatan"
                        rows={4}
                        className="w-full p-3 border border-gray-300 rounded resize-none bg-gray-100 text-gray-700"
                        value={catatan}
                        readOnly
                    />
                </div>
            )}

            <div className="mt-6 text-right">
                <Link
                    to="/suratkeluar"
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                    Kembali
                </Link>
            </div>

            {modalMessage && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg w-96 text-center">
                        <h2 className={`text-lg font-semibold mb-4 ${modalType === 'success' ? 'text-green-600' : 'text-red-600'}`}>
                            {modalType === 'success' ? 'Berhasil' : 'Gagal'}
                        </h2>
                        <p className="mb-6">{modalMessage}</p>
                        <button
                            onClick={() => {
                                setModalMessage(null);
                                if (modalType === 'success') {
                                    navigate("/suratkeluar");
                                }
                            }}
                            className={`px-4 py-2 rounded text-white ${modalType === 'success' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}`}
                        >
                            {modalType === 'success' ? 'Lanjut' : 'Tutup'}
                        </button>
                    </div>
                </div>
            )}

        </div>
    );
};

export default DetailSuratKeluar;