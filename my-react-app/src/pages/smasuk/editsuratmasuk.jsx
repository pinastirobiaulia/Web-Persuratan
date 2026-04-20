import { useState, useEffect } from "react";
import axios from 'axios';
import { useParams, useNavigate } from "react-router-dom";

const EditSuratMasuk = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const [formData, setFormData] = useState({
        nomorSurat: "",
        pengirim: "",
        lampiran: "",
        perihal: "",
        tglSurat: "",
        tglditerima: "",
        sifat: "", // default bisa biasa
        klasifikasiId: "",
        catatan: "",
        file: null
    });

    const [klasifikasimasukList, setKlasifikasiMasukList] = useState([]);

    useEffect(() => {
        const fetchKlasifikasi = async () => {
            try {
                const response = await axios.get("http://localhost:5000/api/klasifikasimasuk");
                console.log("Data klasifikasi:", response.data); // <--- Tambahkan ini
                setKlasifikasiMasukList(response.data);
            } catch (error) {
                console.error("Gagal mengambil data klasifikasi:", error);
            }
        };

        fetchKlasifikasi();
    }, []);


    useEffect(() => {
        const fetchSurat = async () => {
            try {
                const token = sessionStorage.getItem("token"); // ambil token
                const response = await fetch(`http://localhost:5000/api/suratmasuk/${id}`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
                if (!response.ok) throw new Error("Surat tidak ditemukan");
                const data = await response.json();
                // setFormData(data);
                setFormData((prev) => ({
                    ...prev,
                    nomorSurat: data.nomorSurat,
                    pengirim: data.pengirim,
                    lampiran: data.lampiran,
                    perihal: data.perihal,
                    tglSurat: data.tglSurat,
                    tglditerima: data.tglditerima,
                    sifat: data.sifat,
                    klasifikasiId: data.klasifikasiId,
                    catatan: data.catatan,
                    file: data.filePDF || null // simpan nama file awal
                }));

            } catch (error) {
                alert("Data surat tidak ditemukan!");
                console.error(error);
                navigate("/suratmasuk");
            }
        };

        fetchSurat();
    }, [id, navigate]);
    

    const handleChange = (e) => {
        const { name, value, files } = e.target;

        if (name === "file" && files.length > 0) {
            const file = files[0];
            if (file.type !== "application/pdf") {
                alert("Hanya file PDF yang diperbolehkan.");
                return;
            }

            setFormData((prev) => ({ ...prev, file }));
            // Jika kamu punya backend, gunakan FormData untuk kirim file ke server di sini
        } else {
            setFormData((prev) => ({ ...prev, [name]: value }));
        }        
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        const form = new FormData();
        form.append("nomorSurat", formData.nomorSurat);
        form.append("pengirim", formData.pengirim);
        form.append("lampiran", formData.lampiran);
        form.append("perihal", formData.perihal);
        form.append("tglSurat", formData.tglSurat);
        form.append("tglditerima", formData.tglditerima);
        form.append("sifat", formData.sifat);
        form.append("klasifikasiId", formData.klasifikasiId);
        form.append("catatan", formData.catatan);

        if (formData.file instanceof File) {
            form.append("filePDF", formData.file); // nama field harus "filePDF" sesuai di multer
        }

        try {
            const res = await fetch(`http://localhost:5000/api/suratmasuk/${id}`, {
                method: "PUT",
                body: form,
            });

            if (!res.ok) throw new Error("Gagal menyimpan perubahan");
            setShowSuccessModal(true);
        } catch (err) {
            alert("Terjadi kesalahan saat menyimpan.");
            console.error(err);
        } finally {
            setSubmitting(false);  // <- selesai loading (sukses/gagal)
        }
    };
    

    return (
        <div className="p-6 bg-white rounded-md shadow-md">
            <h1 className="text-xl font-semibold mb-6">Edit Surat Masuk</h1>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block mb-1 font-semibold">Nomor Surat</label>
                    <input
                        type="text"
                        name="nomorSurat"
                        value={formData.nomorSurat}
                        onChange={handleChange}
                        className="w-full border rounded px-3 py-2"
                        required
                    />
                </div>

                <div>
                    <label className="block mb-1 font-semibold">Sifat</label>
                    <select
                        name="sifat"
                        value={formData.sifat}
                        onChange={handleChange}
                        className="w-full border rounded px-3 py-2"
                        required
                    >
                        <option value="">-- Pilih Sifat Surat --</option>
                        <option value="Biasa">Biasa</option>
                        <option value="Terbatas">Terbatas</option>
                    </select>
                </div>

                <div className="mb-4">
                    <label className="block mb-1 font-semibold">
                        Klasifikasi
                    </label>
                    <select
                        name="klasifikasiId"
                        value={formData.klasifikasiId}
                        onChange={handleChange}
                        required
                        className="border p-2 rounded w-full"
                    >
                        <option value="">-- Pilih Klasifikasi Surat --</option>
                        {klasifikasimasukList.map((item) => (
                            <option key={item.id} value={item.id}>
                                {item.kodeklasifikasi} - {item.namaklasifikasi}
                            </option>
                        ))}
                    </select>

                </div>

                <div>
                    <label className="block mb-1 font-semibold">Pengirim</label>
                    <input
                        type="text"
                        name="pengirim"
                        value={formData.pengirim}
                        onChange={handleChange}
                        className="w-full border rounded px-3 py-2"
                        required
                    />
                </div>

                <div>
                    <label className="block mb-1 font-semibold">Lampiran</label>
                    <input
                        type="text"
                        name="lampiran"
                        value={formData.lampiran}
                        onChange={handleChange}
                        className="w-full border rounded px-3 py-2"
                        required
                    />
                </div>

                <div>
                    <label className="block mb-1 font-semibold">Perihal</label>
                    <input
                        type="text"
                        name="perihal"
                        value={formData.perihal}
                        onChange={handleChange}
                        className="w-full border rounded px-3 py-2"
                        required
                    />
                </div>

                <div>
                    <label className="block mb-1 font-semibold">Tanggal Surat</label>
                    <input
                        type="date"
                        name="tglSurat"
                        value={formData.tglSurat}
                        onChange={handleChange}
                        className="w-full border rounded px-3 py-2"
                        required
                    />
                </div>

                <div>
                    <label className="block mb-1 font-semibold">Tanggal Diterima</label>
                    <input
                        type="date"
                        name="tglditerima"
                        value={formData.tglditerima}
                        onChange={handleChange}
                        className="w-full border rounded px-3 py-2"
                        required
                    />
                </div>

                <div>
                    <label className="block mb-1 font-semibold">File PDF</label>
                    <input
                        type="file"
                        name="file"
                        accept="application/pdf"
                        onChange={handleChange}
                        className="w-full border rounded px-3 py-2"
                    />
                    {formData.file && (
                        <p className="text-sm mt-1 text-gray-600">
                            File saat ini:{" "}
                            {typeof formData.file === "string"
                                ? formData.file
                                : formData.file.name}
                        </p>
                    )}

                </div>
                
                <div>
                    <label className="block mb-1 font-semibold">Catatan</label>
                    <input
                        type="text"
                        name="catatan"
                        value={formData.catatan}
                        onChange={handleChange}
                        className="w-full border rounded px-3 py-2"
                    />
                </div>

                <div className="flex justify-end gap-4 pt-4">
                    <button
                        type="button"
                        onClick={() => navigate("/suratmasuk")}
                        className="px-4 py-2 border border-gray-400 rounded hover:bg-gray-100"
                        disabled={submitting}
                    >
                        Batal
                    </button>
                    <button
                        type="submit"
                        disabled={submitting}
                        className={`bg-blue-600 text-white px-4 py-2 rounded-md ${submitting ? "bg-blue-400 cursor-not-allowed" : "hover:bg-blue-700"}`}
                    >
                        {submitting ? "Menyimpan..." : "Simpan Perubahan"}
                    </button>
                </div>
            </form>
            
            {showSuccessModal && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg w-96 text-center">
                        <h2 className="text-lg font-semibold mb-4 text-green-700">Berhasil Diedit</h2>
                        <p className="mb-4">Data surat berhasil disimpan.</p>
                        <button
                            onClick={() => {
                                setShowSuccessModal(false);
                                navigate("/suratmasuk");
                            }}
                            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                        >
                            OK
                        </button>
                    </div>
                </div>
            )}


        </div>
    );
};

export default EditSuratMasuk;
