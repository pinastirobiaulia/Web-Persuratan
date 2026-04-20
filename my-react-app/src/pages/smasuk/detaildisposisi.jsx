import { useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import persuratanIcon from "../../assets/icon/persuratan.svg";

const DetailDisposisi = () => {
    const { suratMasukId } = useParams();
    const [surat, setSurat] = useState(null);
    const [disposisiList, setDisposisiList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const formatTanggal = (isoDate) => {
        if (!isoDate) return "-";
        const date = new Date(isoDate);
        const day = String(date.getDate()).padStart(2, "0");
        const month = String(date.getMonth() + 1).padStart(2, "0"); // bulan dimulai dari 0
        const year = date.getFullYear();
        return `${day}-${month}-${year}`;
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = sessionStorage.getItem("token");
                console.log("TOKEN:", sessionStorage.getItem("token"));
                const response = await axios.get(`http://localhost:5000/api/bySurat/${suratMasukId}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });

                console.log("ID yang dikirim ke API:", suratMasukId);
                console.log("Response dari /bySurat/:suratMasukId:", response.data);

                setDisposisiList(response.data);
                if (response.data.length > 0) {
                    setSurat(response.data[0].SuratMasuk); // Ambil dari salah satu item
                }
            } catch (err) {
                console.error("Terjadi kesalahan:", err);
                setError("Gagal memuat data surat atau disposisi.");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [suratMasukId]);

    if (loading) return <div className="p-6">Memuat...</div>;
    if (error) return <div className="p-6 text-red-600">{error}</div>;
    if (!surat || disposisiList.length === 0) return <div className="p-6 text-gray-600">Data tidak ditemukan.</div>;

    return (
        <div className="p-6 bg-white rounded-md shadow-md">
            <div className="flex items-center space-x-2 mb-4">
                <img src={persuratanIcon} alt="Persuratan Icon" className="h-6 w-6" />
                <h1 className="text-xl font-semibold">Detail Disposisi Surat</h1>
            </div>

            {/* Detail Surat Masuk */}
            <div className="mb-6">
                <h2 className="text-lg font-bold mb-2">Detail Surat Masuk</h2>
                <div className="space-y-2 text-sm">
                    <div className="flex">
                        <div className="w-40 font-semibold">Nomor Surat</div>
                        <div>: {surat.nomorSurat}</div>
                    </div>
                    <div className="flex">
                        <div className="w-40 font-semibold">Sifat</div>
                        <div>: {surat.sifat}</div>
                    </div>
                    <div className="flex">
                        <div className="w-40 font-semibold">Lampiran</div>
                        <div>: {surat.lampiran}</div>
                    </div>
                    <div className="flex">
                        <div className="w-40 font-semibold">Pengirim</div>
                        <div>: {surat.pengirim}</div>
                    </div>
                    <div className="flex">
                        <div className="w-40 font-semibold">Perihal</div>
                        <div>: {surat.perihal}</div>
                    </div>
                    <div className="flex">
                        <div className="w-40 font-semibold">Tanggal Surat</div>
                        <div>: {formatTanggal(surat.tglSurat)}</div>
                    </div>
                    <div className="flex">
                        <div className="w-40 font-semibold">Tanggal Diterima</div>
                        <div>: {formatTanggal(surat.tglditerima)}</div>
                    </div>
                    <div className="flex">
                        <div className="w-40 font-semibold">Status</div>
                        <div>: {surat.status}</div>
                    </div>
                   
                </div>
            </div>

            {/* Detail Disposisi */}
            <div>
                <h2 className="text-lg font-bold mb-2">Lembar Disposisi</h2>
                <table className="w-full border border-gray-300 text-sm">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="border px-2 py-1">Nomor Urut</th>
                            <th className="border px-2 py-1">Tanggal Disposisi</th>
                            <th className="border px-2 py-1">Kepada</th>
                            <th className="border px-2 py-1">Isi</th>
                            <th className="border px-2 py-1">Informasi Instruksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {(() => {
                            if (disposisiList.length === 0) return null;

                            // Cek apakah semua isi, tindakan, dan tanggal sama
                            const first = disposisiList[0];
                            const allSameTanggal = disposisiList.every(item => item.tanggal === first.tanggal);
                            const allSameIsi = disposisiList.every(item => item.isi === first.isi);
                            const allSameTindakan = disposisiList.every(item => item.tindakandisposisi === first.tindakandisposisi);
                            
                            const namaUnik = [];
                            disposisiList.forEach(item => {
                                const nama = item.pegawai?.nama || "-";
                                if (!namaUnik.includes(nama)) {
                                    namaUnik.push(nama);
                                }
                            });
                            return disposisiList.map((item, index) => (
                                <tr key={item.id} className="hover:bg-gray-50">
                                    <td className="border px-2 py-1">
                                        {item.nomorUrut || "-"}
                                    </td>
                                    <td className="border px-2 py-1">
                                        {allSameTanggal ? (index === 0 ? formatTanggal(item.tanggal) : "") : formatTanggal(item.tanggal)}
                                    </td>
                                    <td className="border px-2 py-1">
                                        {item.pegawai?.nama || "-"}
                                    </td>
                                    <td className="border px-2 py-1">
                                        {allSameIsi ? (index === 0 ? item.isi : "") : item.isi}
                                    </td>
                                    <td className="border px-2 py-1">
                                        {allSameTindakan ? (index === 0 ? item.tindakandisposisi : "") : item.tindakandisposisi}
                                    </td>
                                </tr>
                            ));
                        })()}
                    </tbody>
                </table>
            </div>


            {surat.filePDF && (
                <div className="flex flex-col items-start mt-6">

                    <div className="flex gap-4">
                        <Link
                            to={`http://localhost:5000/api/disposisi/preview/${suratMasukId}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600 transition"
                        >
                            Lihat Disposisi
                        </Link>

                        {/* <a
                            href={`http://localhost:5000/api/disposisi/download/${suratMasukId}}`}
                            className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600 transition"
                        >
                            Download Disposisi
                        </a> */}
                    </div>
                </div>
            )}


            <div className="mt-6 text-right">
                <Link to="/tampilandisposisi" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                    Kembali
                </Link>
            </div>
        </div>
    );
};

export default DetailDisposisi;
