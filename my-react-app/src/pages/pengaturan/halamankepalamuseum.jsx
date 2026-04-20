import { useEffect, useState } from "react";
import axios from "axios";

const HalamanKepalaMuseum = () => {
    const [kepalamuseum, setKepalaMuseum] = useState(null);
    const [file, setFile] = useState(null);

    useEffect(() => {
        fetchKepalaMuseum();
    }, []);

    const fetchKepalaMuseum = async () => {
        try {
            const res = await axios.get("http://localhost:5000/api/kepalamuseum");
            setKepalaMuseum(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleUpload = async () => {
        if (!file) return;

        const formData = new FormData();
        formData.append("ttdKepalaMuseum", file);

        try {
            await axios.post("http://localhost:5000/api/kepalamuseum/ttd", formData);
            fetchKepalaMuseum(); // Refresh data
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="p-6 bg-white rounded shadow max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold mb-6 text-center">Profile Kepala Museum</h2>

            {kepalamuseum ? (
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left border border-gray-300">
                        <tbody>
                            <tr className="border-b">
                                <td className="font-semibold p-2 w-1/3">Nama</td>
                                <td className="p-2">{kepalamuseum.nama}</td>
                            </tr>
                            <tr className="border-b">
                                <td className="font-semibold p-2">NIP</td>
                                <td className="p-2">{kepalamuseum.nip}</td>
                            </tr>
                            <tr className="border-b">
                                <td className="font-semibold p-2">Jabatan</td>
                                <td className="p-2">{kepalamuseum.jabatan}</td>
                            </tr>
                            <tr className="border-b">
                                <td className="font-semibold p-2">Email</td>
                                <td className="p-2">{kepalamuseum.email}</td>
                            </tr>
                            <tr className="border-b">
                                <td className="font-semibold p-2">No Telepon</td>
                                <td className="p-2">{kepalamuseum.notelp}</td>
                            </tr>
                            <tr>
                                <td className="font-semibold p-2">Tanda Tangan</td>
                                <td className="p-2">
                                    {kepalamuseum.ttdkepalamuseum ? (
                                        <img
                                            src={`http://localhost:5000/uploads/ttdkepalamuseum/${kepalamuseum.ttdkepalamuseum}`}
                                            alt="TTD"
                                            className="mt-2 w-48 border"
                                        />
                                    ) : (
                                        <span className="italic text-gray-500">Belum diunggah</span>
                                    )}
                                </td>
                            </tr>
                        </tbody>
                    </table>

                    <div className="mt-6">
                        <label className="block font-semibold mb-2">Upload Tanda Tangan:</label>
                        <div className="flex items-center gap-3">
                            <input
                                type="file"
                                onChange={(e) => setFile(e.target.files[0])}
                                className="border border-gray-300 p-1 rounded"
                            />
                            <button
                                onClick={handleUpload}
                                className="bg-blue-500 text-white px-4 py-1 rounded hover:bg-blue-600"
                            >
                                Upload
                            </button>
                        </div>
                    </div>
                </div>
            ) : (
                <p className="text-gray-500">Memuat data Kepala Museum...</p>
            )}
        </div>
    );
};

export default HalamanKepalaMuseum;