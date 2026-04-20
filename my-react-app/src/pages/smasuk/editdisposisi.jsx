import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Select from 'react-select';
import axios from 'axios';

const EditDisposisiSurat = () => {
    const { suratMasukId } = useParams(); // id = suratMasukId
    const navigate = useNavigate();
    const [pegawaiList, setPegawaiList] = useState([]);
    const [surat, setSurat] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [modalMessage, setModalMessage] = useState(null);
    const [modalType, setModalType] = useState("success");

    const [disposisi, setDisposisi] = useState({
        kepada: [],
        isi: '',
        tanggal: '',
        tindakandisposisi: '',
        suratMasukId: suratMasukId,
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = sessionStorage.getItem("token");
                if (!token) {
                    navigate('/login');
                    return;
                }

                const [disposisiResponse, pegawaiResponse] = await Promise.all([
                    axios.get(`http://localhost:5000/api/bySurat/${suratMasukId}`, {
                        headers: { Authorization: `Bearer ${token}` },
                    }),
                    axios.get(`http://localhost:5000/api/pegawai/tanpa-kepalamuseum`, {
                        headers: { Authorization: `Bearer ${token}` },
                    }),
                ]);

                console.log("DATA DARI BACKEND:", disposisiResponse.data);
                console.log("TIPE:", typeof disposisiResponse.data);
                console.log("IS ARRAY?", Array.isArray(disposisiResponse.data));
                console.log("JUMLAH:", disposisiResponse.data?.length);

                const disposisiList = disposisiResponse.data;
                if (!Array.isArray(disposisiList) || disposisiList.length === 0) {
                    setError("Data disposisi tidak ditemukan.");
                    return;
                }

                // Ambil semua pegawaiId dari disposisi
                const kepadaIds = disposisiList.map(d => d.pegawaiId);

                setDisposisi({
                    kepada: kepadaIds,
                    isi: disposisiList[0].isi,
                    tanggal: disposisiList[0].tanggal,
                    tindakandisposisi: disposisiList[0].tindakandisposisi,
                    suratMasukId: disposisiList[0].SuratMasuk.id,
                });

                setSurat(disposisiList[0].SuratMasuk);
                setPegawaiList(pegawaiResponse.data);
            } catch (err) {
                console.error(err);
                setError("Gagal memuat data disposisi.");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [suratMasukId, navigate]);
    
    const handleChange = (e) => {
        const { name, value } = e.target;
        setDisposisi({ ...disposisi, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const token = sessionStorage.getItem("token");
            const response = await axios.put(`http://localhost:5000/api/editdisposisi/${suratMasukId}`, {
                pegawaiId: disposisi.kepada,
                isi: disposisi.isi,
                tanggal: disposisi.tanggal,
                tindakandisposisi: disposisi.tindakandisposisi,
            }, {
                headers: { Authorization: `Bearer ${token}` },
            });

            setModalType("success");
            setModalMessage(response.data.message || "Disposisi berhasil diperbarui.");
        } catch (err) {
            setModalType("error");
            if (err.response) {
                setModalMessage(err.response.data.message || "Terjadi kesalahan saat memperbarui disposisi.");
            } else {
                setModalMessage("Gagal memperbarui disposisi. Periksa koneksi Anda.");
            }
        }
    };

    
    if (loading) return <div className="p-6">Memuat data disposisi...</div>;
    if (error) return <div className="p-6 text-red-600">{error}</div>;

    return (
        <div className="p-6 bg-white rounded-md shadow-md">
                   <div className="flex items-center space-x-2 mb-4">
                       <h1 className="text-xl font-semibold">Edit Disposisi Surat</h1>
                   </div>
     
            <div className="mb-6 p-4 border rounded-md bg-gray-50">
                <h3 className="font-semibold text-lg mb-2">Detail Surat</h3>
                <p><strong>Nomor Surat:</strong> {surat.nomorSurat}</p>
                <p><strong>Pengirim:</strong> {surat.pengirim}</p>
                <p><strong>Perihal:</strong> {surat.perihal}</p>
                <p><strong>Tanggal Surat:</strong> {new Date(surat.tglSurat).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="kepada" className="block mb-1 font-medium">Disposisi Kepada</label>
                    <Select
                        isMulti
                        name="kepada"
                        id="kepada"
                        options={pegawaiList.map(p => ({
                            value: p.id,
                            label: `${p.nama}${p.jabatan ? ` (${p.jabatan})` : ''}`,
                        }))}
                        onChange={(selectedOptions) => {
                            const selectedIds = selectedOptions.map(option => option.value);
                            setDisposisi({ ...disposisi, kepada: selectedIds });
                        }}
                        value={pegawaiList
                            .filter(p => disposisi.kepada.includes(p.id))
                            .map(p => ({
                                value: p.id,
                                label: `${p.nama}${p.jabatan ? ` (${p.jabatan})` : ''}`,
                            }))}
                    />
                </div>

                <div>
                    <label htmlFor="isi" className="block mb-1 font-medium">Isi Disposisi</label>
                    <textarea
                        id="isi"
                        name="isi"
                        value={disposisi.isi}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded px-3 py-2"
                        rows="4"
                        required
                    ></textarea>
                </div>

                <div>
                    <label htmlFor="tanggal" className="block mb-1 font-medium">Tanggal Disposisi</label>
                    <input
                        type="date"
                        id="tanggal"
                        name="tanggal"
                        value={disposisi.tanggal}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded px-3 py-2"
                        required
                    />
                </div>

                <div>
                    <label htmlFor="tindakandisposisi" className="block mb-1 font-medium">Tindakan</label>
                    <input
                        type="text"
                        id="tindakandisposisi"
                        name="tindakandisposisi"
                        value={disposisi.tindakandisposisi}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded px-3 py-2"
                        required
                    />
                </div>

                <div className="flex gap-4">
                    <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                        Simpan Perubahan
                    </button>
                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
                    >
                        Batal
                    </button>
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
                                        navigate(`/tampilandisposisi`);
                                    }
                                }}
                                className={`px-4 py-2 rounded text-white ${modalType === 'success' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}`}
                            >
                                {modalType === 'success' ? 'Lanjut' : 'Tutup'}
                            </button>
                        </div>
                    </div>
                )}
            </form>
        </div>
    );
};

export default EditDisposisiSurat;
