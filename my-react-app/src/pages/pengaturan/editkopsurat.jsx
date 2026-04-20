import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const EditKopSurat = () => {
    const { id } = useParams();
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

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await axios.get(`http://localhost:5000/api/kopsurat/${id}`, {
                    withCredentials: true
                });
                setKopData({
                    ...res.data,
                    logoPreview: res.data.logo ? `http://localhost:5000/uploads/kopsurat/${res.data.logo}` : null,
                    logo: null // Reset file input
                });
            } catch (error) {
                console.error("Gagal mengambil data kop surat:", error);
                setModalType('error');
                setModalMessage("Gagal memuat data kop surat.");
            }
        };
        fetchData();
    }, [id]);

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

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const formData = new FormData();
            Object.entries(kopData).forEach(([key, value]) => {
                if (key !== 'logoPreview' && value) {
                    formData.append(key, value);
                }
            });

            await axios.put(`http://localhost:5000/api/kopsurat/${id}`, formData, {
                headers: { "Content-Type": "multipart/form-data" },
                withCredentials: true,
            });

            setModalType('success');
            setModalMessage('Kop surat berhasil diperbarui!');
        } catch (error) {
            console.error("Gagal memperbarui kop surat:", error);
            setModalType('error');
            setModalMessage('Terjadi kesalahan saat memperbarui kop surat.');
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
                <h1 className="text-2xl font-bold">Edit Kop Surat</h1>
            </div>

            {/* Form Input */}
            <div className="grid grid-cols-1 gap-4 mb-6">
                <input 
                    type="text" 
                    name="namaPemerintahan" 
                    placeholder="Nama Pemerintahan" 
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
                    placeholder="Posnotelp" 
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

            {/* Preview */}
            <div className="border-t-4 border-black pt-4 mt-6">
                <div className="flex items-center">
                    {kopData.logoPreview && (
                        <img src={kopData.logoPreview} alt="Logo" className="w-23 h-23 mr-4 object-contain" />
                    )}
                    <div className="text-center w-full">
                        <h2 className="text-xl font-bold uppercase">{kopData.namaPemerintahan}</h2>
                        <h1 className="text-xl font-bold uppercase">{kopData.namaKecamatan}</h1>
                        <h2 className="text-xl font-bold uppercase">{kopData.namaKalurahan}</h2>
                        <p className="text-sm">{kopData.alamat}</p>
                        <p className="text-sm">{kopData.posnotelp}</p>
                        <p className="text-sm">{kopData.email}</p>
                        <p className="text-sm">{kopData.website}</p>
                    </div>
                </div>
                <hr className="border-black border-t-2 mt-4" />
            </div>

            {/* Tombol Simpan */}
            <div className="mt-6 text-right">
                <button onClick={handleSubmit} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded">
                    Perbarui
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

export default EditKopSurat;