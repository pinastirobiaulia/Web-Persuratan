import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Select from 'react-select';
import axios from 'axios';

const DisposisiSurat = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [surat, setSurat] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [pegawaiList, setPegawaiList] = useState([]); 

    const [modalMessage, setModalMessage] = useState(null); // untuk pesan
    const [modalType, setModalType] = useState("success");   // "success" atau "error"

    const [submitting, setSubmitting] = useState(false);

    const [disposisi, setDisposisi] = useState({
        kepada: [],
        isi: '',
        tanggal: '',
        tindakandisposisi: '',
        suratMasukId: id, // Menambahkan ID surat ke data disposisi
    });

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                const token = sessionStorage.getItem("token");
                if (!token) {
                    navigate('/login');
                    return;
                }

                // Mengambil data surat dan pegawai secara bersamaan untuk efisiensi
                const [suratResponse, pegawaiResponse] = await Promise.all([
                    axios.get(`http://localhost:5000/api/suratmasuk/${id}`, {
                        headers: { Authorization: `Bearer ${token}` },
                    }),
                    axios.get('http://localhost:5000/api/pegawai/tanpa-kepalamuseum', { // Endpoint untuk mengambil pegawai
                        headers: { Authorization: `Bearer ${token}` },
                    })
                ]);

                setSurat(suratResponse.data);
                setPegawaiList(pegawaiResponse.data);

            } catch (err) {
                // console.error("Gagal mengambil data surat:", err);
                // setError("Gagal memuat data surat. Surat mungkin tidak ditemukan.");
                console.error("Gagal mengambil data surat atau pegawai:", err);
                setError("Gagal memuat data. Surat atau daftar pegawai mungkin tidak ditemukan.");
            } finally {
                setLoading(false);
            }
        };

        fetchInitialData();
    }, [id, navigate]);

    const handleChange = (e) => {
        const { name, value, multiple, options } = e.target;

        if (multiple) {
            const selected = Array.from(options)
                .filter((option) => option.selected)
                .map((option) => option.value);
            setDisposisi({ ...disposisi, [name]: selected });
        } else {
            setDisposisi({ ...disposisi, [name]: value });
        }
    };
    
    const handleSubmit = async (e) => {
        e.preventDefault();

        setSubmitting(true); // Mulai proses
        setModalMessage(null); // reset pesan sebelumnya

        console.log("Data yang akan dikirim ke backend:");
        console.log({
            pegawaiId: disposisi.kepada,
            isi: disposisi.isi,
            tindakandisposisi: disposisi.tindakandisposisi,
            tanggal: disposisi.tanggal,
            suratMasukId: disposisi.suratMasukId,
        });
        try {
            const token = sessionStorage.getItem("token");
            const response = await axios.post('http://localhost:5000/api/disposisi', {
                pegawaiId: disposisi.kepada, // kirim sebagai array of ID
                isi: disposisi.isi,
                tindakandisposisi: disposisi.tindakandisposisi,
                tanggal: disposisi.tanggal,
                suratMasukId: disposisi.suratMasukId,
            }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            setModalType("success");
            setModalMessage(response.data.message || "Disposisi berhasil disimpan!");
        } catch (err) {
            setModalType("error");
            if (err.response) {
                setModalMessage(err.response.data.message || "Terjadi kesalahan saat menyimpan disposisi.");
            } else {
                setModalMessage("Gagal menyimpan disposisi. Silakan periksa koneksi Anda.");
            }
        } finally {
            setSubmitting(false); // selesai proses
        }
    };

    if (loading) {
        return <div className="p-6">Memuat data surat...</div>;
    }

    if (error || !surat) {
        return <div className="p-6 text-red-600">{error || "Surat tidak ditemukan."}</div>;
    }


    return (
        <div className="p-6 bg-white rounded-md shadow-md">
            <h2 className="text-xl font-bold mb-4">Disposisi Surat</h2>

            <div className="mb-6 p-4 border rounded-md bg-gray-50">
                <h3 className="font-semibold text-lg mb-2">Detail Surat</h3>
                <p><strong>Nomor Surat:</strong> {surat.nomorSurat}</p>
                <p><strong>Pengirim:</strong> {surat.pengirim}</p>
                <p><strong>Perihal:</strong> {surat.perihal}</p>
                <p><strong>Tanggal Surat:</strong> {new Date(surat.tglSurat).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
                <p><strong>Lampiran:</strong> {surat.lampiran}</p>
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
                        className="basic-multi-select"
                        classNamePrefix="select"
                        onChange={(selectedOptions) => {
                            const selectedIds = selectedOptions.map(option => option.value);
                            setDisposisi({ ...disposisi, kepada: selectedIds });
                        }}
                        value={pegawaiList
                            .filter(p => disposisi.kepada.includes(p.id))
                            .filter(p => p.jabatan?.toLowerCase() !== 'kepalamuseum')
                            .map(p => ({
                                value: p.id,
                                label: `${p.nama}${p.jabatan ? ` (${p.jabatan})` : ''}`,
                            }))
                        }
                    />
                    {disposisi.kepada.length > 0 && (
                        <div className="mt-3 bg-gray-100 p-3 rounded-md border border-gray-300">
                            <h4 className="font-medium mb-2">Pegawai Terpilih:</h4>
                            <ul className="list-disc list-inside text-sm text-gray-700">
                                {pegawaiList
                                    .filter(p => disposisi.kepada.includes(p.id))
                                    .map((p) => (
                                        <li key={p.id}>
                                            {p.nama} {p.jabatan ? `(${p.jabatan})` : ''}
                                        </li>
                                    ))
                                }
                            </ul>
                        </div>
                    )}

                </div>


                <div>
                    <label htmlFor="isi" className="block mb-1 font-medium">Perihal/Isi Ringkasan</label>
                    <textarea
                        id="isi"
                        name="isi"
                        value={disposisi.isi}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-blue-400"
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
                        className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-blue-400"
                        required
                    />
                </div>

                <div>
                    <label htmlFor="tindakandisposisi" className="block mb-1 font-medium">
                        Informasi Instruksi
                    </label>
                    <input
                        type="text"
                        id="tindakandisposisi"
                        name="tindakandisposisi"
                        value={disposisi.tindakandisposisi}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-blue-400"
                        placeholder="Contoh: Segera ditindaklanjuti"
                        // required
                    />
                </div>


                <div className="flex gap-4 pt-2">
                    <button
                        type="submit"
                        disabled={submitting}
                        className={`px-4 py-2 rounded text-white ${submitting ? "bg-blue-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"}`}
                    >
                        {submitting ? "Menyimpan..." : "Simpan Disposisi"}
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate(-1)} // Kembali ke halaman sebelumnya
                        className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
                    >
                        Batal
                    </button>
                </div>

                {/* Modal Notifikasi */}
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
                                    if (modalType === 'success') navigate(`/tampilandisposisi`);
                                }}
                                className={`px-4 py-2 rounded text-white ${modalType === 'success' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'
                                    }`}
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

export default DisposisiSurat;