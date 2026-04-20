import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const DetailKopSurat = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [kopSurat, setKopSurat] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchKopSurat = async () => {
            try {
                const response = await axios.get(`http://localhost:5000/api/kopsurat/${id}`, {
                    withCredentials: true,
                });
                setKopSurat(response.data);
            } catch (err) {
                console.error('Gagal mengambil data kop surat:', err);
                setError('Data tidak ditemukan atau terjadi kesalahan.');
            } finally {
                setLoading(false);
            }
        };

        fetchKopSurat();
    }, [id]);

    if (loading) return <div className="p-6">Memuat data...</div>;
    if (error) return <div className="p-6 text-red-600">{error}</div>;

    return (
        <div className="p-6 bg-white rounded-md shadow-md">
            <div className="flex items-center gap-2 mb-4">
                <button
                    onClick={() => navigate("/tampilankopsurat")}
                    className="text-2xl text-blue-600 hover:text-blue-800"
                >
                    ←
                </button>
                <h1 className="text-2xl font-bold">Detail Kop Surat</h1>
            </div>

            {/* Pratinjau Kop Surat */}
            <div className="border-t-4 border-black pt-4">
                <div className="flex items-center">
                    {kopSurat.logo && (
                        <img
                            src={`http://localhost:5000/uploads/kopsurat/${kopSurat.logo}`}
                            alt="Logo"
                            className="w-23 h-23 mr-4 object-contain"
                        />
                    )}
                    <div className="text-center w-full">
                        <h2 className="text-xl font-bold uppercase">{kopSurat.namaPemerintahan}</h2>
                        <h1 className="text-xl font-bold uppercase">{kopSurat.namaKecamatan}</h1>
                        <h2 className="text-xl font-bold uppercase">{kopSurat.namaKalurahan}</h2>
                        <p className="text-sm">{kopSurat.alamat}</p>
                        <p className="text-sm">{kopSurat.posnotelp}</p>
                        <p className="text-sm">{kopSurat.email}</p>
                        <p className="text-sm">{kopSurat.website}</p>
                    </div>
                </div>
                <hr className="border-black border-t-2 mt-4" />
            </div>
        </div>
    );
};

export default DetailKopSurat;