import { useState } from 'react';
import { useNavigate } from "react-router-dom";
import axios from "axios";

const KopSuratForm = () => {
    const navigate = useNavigate();
    const [modalMessage, setModalMessage] = useState(null);
    const [modalType, setModalType] = useState('success'); 

    const [kopData, setKopData] = useState({
        namaPemerintahan: '',
        namaKecamatan: '',
        namaKalurahan: '',
        alamat: '',
        posnotelp: '',
        email: '',
        website: '',
        logo: null,
        logoPreview: null,
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setKopData({ ...kopData, [name]: value });
    };

    const handleLogoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setKopData({
                ...kopData,
                logo: file,
                logoPreview: URL.createObjectURL(file),
            });
        }
    };

    const fieldLabels = {
        namaPemerintahan: "Nama Museum",
        // namaKecamatan: "Nama Kecamatan",
        // namaKalurahan: "Nama Kalurahan",
        alamat: "Alamat",
        posnotelp: "Pos/Kode Pos & Telp",
        email: "Email",
        website: "Website",
        logo: "Logo"
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        // Validasi: semua field wajib diisi
        const requiredFields = [
            'namaPemerintahan',
            // 'namaKecamatan',
            // 'namaKalurahan',
            'alamat',
            'posnotelp',
            'email',
            'website',
        ];

        const emptyField = requiredFields.find((field) => !kopData[field].trim());
        if (emptyField) {
            setModalType('error');
            setModalMessage(`Field "${fieldLabels[emptyField]}" wajib diisi.`);
            return;
        }

        if (!kopData.logo) {
            setModalType('error');
            setModalMessage(`Field "${fieldLabels.logo}" wajib dipilih.`);
            return;
        }
        try {
            const formData = new FormData();
            Object.entries(kopData).forEach(([key, value]) => {
                if (key !== 'logoPreview' && value) {
                    formData.append(key, value);
                }
            });

            await axios.post("http://localhost:5000/api/tambahkopsurat", formData, {
                headers: { "Content-Type": "multipart/form-data" },
                withCredentials: true,
            });

            setModalType('success');
            setModalMessage('Kop surat berhasil ditambahkan!');

        } catch (error) {
            console.error("Gagal menyimpan kop surat:", error);
            setModalType('error');
            setModalMessage('Terjadi kesalahan saat menyimpan kop surat.');
        }
    };

    return (
        <div className="p-6 bg-white rounded-md shadow-md">
            <div className="flex items-center gap-2 mb-4">
                <button
                    onClick={() => navigate("/tampilankopsurat")}
                    className="text-2xl text-blue-600 hover:text-blue-800"
                >
                    ←
                </button>
                <h1 className="text-2xl font-bold">Form Kop Surat</h1>
            </div>


            {/* Form Input */}
            <div className="grid grid-cols-1 gap-4 mb-6">
                <input
                    type="text"
                    name="namaPemerintahan"
                    placeholder="Nama Museum"
                    value={kopData.namaPemerintahan}
                    onChange={handleChange}
                    className="border p-2 rounded"
                />
                {/* <input
                    type="text"
                    name="namaKecamatan"
                    placeholder="Nama Kecamatan"
                    value={kopData.namaKecamatan}
                    onChange={handleChange}
                    className="border p-2 rounded"
                /> */}
                {/* <input
                    type="text"
                    name="namaKalurahan"
                    placeholder="Nama Kalurahan"
                    value={kopData.namaKalurahan}
                    onChange={handleChange}
                    className="border p-2 rounded"
                /> */}
                <textarea
                    name="alamat"
                    placeholder="Alamat"
                    value={kopData.alamat}
                    onChange={handleChange}
                    className="border p-2 rounded"
                    rows={2}
                />
                <textarea
                    name="posnotelp"
                    placeholder="Telepone"
                    value={kopData.posnotelp}
                    onChange={handleChange}
                    className="border p-2 rounded"
                    rows={2}
                />
                <input
                    type="text"
                    name="email"
                    placeholder="Email"
                    value={kopData.email}
                    onChange={handleChange}
                    className="border p-2 rounded"
                />
                <input
                    type="text"
                    name="website"
                    placeholder="Website"
                    value={kopData.website}
                    onChange={handleChange}
                    className="border p-2 rounded"
                />
                <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoChange}
                    className="border p-2 rounded"
                />
            </div>

            {/* Pratinjau Kop Surat */}
            <div className="border-t-4 border-black pt-4 mt-6">
                <div className="flex items-center">
                    {kopData.logoPreview && (
                        <img
                            src={kopData.logoPreview}
                            alt="Logo"
                            className="w-23 h-23 mr-4 object-contain"
                        />
                    )}
                    <div className="text-center w-full">
                        <h2 className="text-xl font-bold uppercase">{kopData.namaPemerintahan || 'Nama Museum'}</h2>
                        {/* <h1 className="text-xl font-bold uppercase">{kopData.namaKecamatan || 'Nama Kecamatan'}</h1>
                        <h2 className="text-xl font-bold uppercase">{kopData.namaKalurahan || 'Nama Kalurahan'}</h2> */}
                        <p className="text-sm">{kopData.alamat || 'Alamat Museum akan muncul di sini.'}</p>
                        <p className="text-sm">{kopData.posnotelp || 'Telepon'}</p>
                        <p className="text-sm">{kopData.email || 'Email Museum'}</p>
                        <p className="text-sm">{kopData.website || 'Website Museum'}</p>
                    </div>
                </div>
                <hr className="border-black border-t-2 mt-4" />
            </div>

            {/* Tombol Simpan */}
            <div className="mt-6 text-right">
                <button
                    onClick={handleSubmit}
                    className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded"
                >
                    Simpan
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
                                if (modalType === 'success') navigate('/tampilankopsurat');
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

export default KopSuratForm;