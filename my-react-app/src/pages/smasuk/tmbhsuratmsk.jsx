import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from 'axios';
import persuratanIcon from "../../assets/icon/persuratan.svg";

const TambahSuratMasuk = () => {
    const navigate = useNavigate();
    const [newSurat, setNewSurat] = useState({
        nomorSurat: "",
        pengirim: "",
        lampiran: "",
        perihal: "",
        tglSurat: "",
        tglditerima: "",
        sifat: "",
        klasifikasiId: "",
        filePDF: null,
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
      

    const handleChange = (e) => {
        const { name, value, files } = e.target;
        if (name === "filePDF") {
            setNewSurat((prevState) => ({
                ...prevState,
                [name]: files[0],
            }));
        } else {
            setNewSurat((prevState) => ({
                ...prevState,
                [name]: value,
            }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const formData = new FormData();
        formData.append("nomorSurat", newSurat.nomorSurat);
        formData.append("pengirim", newSurat.pengirim);
        formData.append("lampiran", newSurat.lampiran);
        formData.append("perihal", newSurat.perihal);
        formData.append("tglSurat", newSurat.tglSurat);
        formData.append("tglditerima", newSurat.tglditerima);
        formData.append("sifat", newSurat.sifat);
        formData.append("klasifikasiId", newSurat.klasifikasiId);
        if (newSurat.filePDF) {
            formData.append("filePDF", newSurat.filePDF);
        }

        try {
            const response = await axios.post("http://localhost:5000/api/suratmasuk/tambah", formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });

            console.log("Surat berhasil ditambahkan:", response.data);
            setNewSurat({
                nomorSurat: "",
                pengirim: "",
                lampiran: "",
                perihal: "",
                tglSurat: "",
                tglditerima: "",
                sifat: "",
                klasifikasiId: "",
                filePDF: null,
            });

            navigate("/suratmasuk");
        } catch (error) {
            console.error("Gagal menambahkan surat:", error);
            alert("Terjadi kesalahan saat menyimpan surat.");
        }
    };
    
    return (
        <div className="p-6 bg-white rounded-md shadow-md">
            <div className="flex items-center space-x-2 mb-4">
                <img src={persuratanIcon} alt="Persuratan Icon" className="h-6 w-6" />
                <h1 className="text-xl font-semibold">Tambah Surat Masuk</h1>
            </div>

            {/* Formulir untuk tambah surat */}
            <form onSubmit={handleSubmit} className="p-4 border border-gray-200 rounded-md" encType="multipart/form-data">
                <div className="grid grid-cols-2 gap-4 mb-4">
                    {/* Kolom Nomor Surat dan Sifat */}
                    <div className="mb-4">
                        <label className="block mb-2 text-sm font-semibold" style={{ color: '#578EFB' }}>Nomor Surat</label>
                        <input
                            type="text"
                            name="nomorSurat"
                            value={newSurat.nomorSurat}
                            onChange={handleChange}
                            className="px-4 py-2 border w-full rounded-md"
                            required
                            placeholder="Masukkan nomor surat"
                        />
                    </div>

                    {/* Kolom Sifat */}
                    <div className="mb-4">
                        <label className="block mb-2 text-sm font-semibold" style={{ color: '#578EFB' }}>
                            Sifat
                        </label>
                        <select
                            name="sifat"
                            value={newSurat.sifat}
                            onChange={handleChange}
                            className="px-4 py-2 border w-full rounded-md"
                            required
                        >
                            <option value="">-- Pilih Sifat Surat --</option>
                            <option value="Biasa">Biasa</option>
                            <option value="Terbatas">Terbatas</option>
                        </select>
                    </div>

                    <div className="mb-4">
                        <label className="block mb-2 text-sm font-semibold" style={{ color: '#578EFB' }}>
                            Klasifikasi
                        </label>
                        <select
                            name="klasifikasiId"
                            value={newSurat.klasifikasiId}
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

                    {/* Kolom Pengirim dan Klasifikasi */}
                    <div className="mb-4">
                        <label className="block mb-2 text-sm font-semibold" style={{ color: '#578EFB' }}>Pengirim</label>
                        <input
                            type="text"
                            name="pengirim"
                            value={newSurat.pengirim}
                            onChange={handleChange}
                            className="px-4 py-2 border w-full rounded-md"
                            required
                            placeholder="Masukkan pengirim surat"
                        />
                    </div>

                    <div className="mb-4">
                        <label className="block mb-2 text-sm font-semibold" style={{ color: '#578EFB' }}>Lampiran</label>
                        <input
                            type="text"
                            name="lampiran"
                            value={newSurat.lampiran}
                            onChange={handleChange}
                            className="px-4 py-2 border w-full rounded-md"
                            placeholder="Masukkan lampiran surat"
                        />
                    </div>

                    {/* Kolom Perihal dan Catatan */}
                    <div className="mb-4">
                        <label className="block mb-2 text-sm font-semibold" style={{ color: '#578EFB' }}>Perihal</label>
                        <input
                            type="text"
                            name="perihal"
                            value={newSurat.perihal}
                            onChange={handleChange}
                            className="px-4 py-2 border w-full rounded-md"
                            required
                            placeholder="Masukkan perihal surat"
                        />
                    </div>
                    
                    {/* Kolom Tanggal Surat Diterima dan Buttons */}
                    <div className="mb-4">
                        <label className="block mb-2 text-sm font-semibold" style={{ color: '#578EFB' }}>Tanggal Diterima</label>
                        <input
                            type="date"
                            name="tglditerima"
                            value={newSurat.tglditerima}
                            onChange={handleChange}
                            className="px-4 py-2 border w-full rounded-md"
                            required
                        />
                    </div>

                    {/* Kolom Tanggal Surat dan Upload PDF */}
                    <div className="mb-4">
                        <label className="block mb-2 text-sm font-semibold" style={{ color: '#578EFB' }}>Tanggal Surat</label>
                        <input
                            type="date"
                            name="tglSurat"
                            value={newSurat.tglSurat}
                            onChange={handleChange}
                            className="px-4 py-2 border w-full rounded-md"
                            required
                        />
                    </div>
                   
                    <div className="mb-4">
                        <label className="block mb-2 text-sm font-semibold" style={{ color: '#578EFB' }}>
                            Upload PDF
                        </label>
                        <input
                            type="file"
                            name="filePDF"
                            accept="application/pdf"
                            onChange={handleChange}
                            className="px-4 py-2 border w-full rounded-md"
                            required
                        />
                    </div>

                </div>
                
                {/* Tombol di pojok kanan bawah */}
                <div className="flex justify-end gap-2 mt-4">
                    <button
                        type="button"
                        onClick={() => navigate("/suratmasuk")}
                        className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                    >
                        Kembali
                    </button>
                    <button
                        type="submit"
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    >
                        Simpan
                    </button>
                </div>

            </form>
        </div>
    );
};

export default TambahSuratMasuk;
