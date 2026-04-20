import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from 'axios';
import PropTypes from 'prop-types';
import persuratanIcon from "../../assets/icon/persuratan.svg";

const TambahKlasifikasiSuratKeluar = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        kodeklasifikasi: "",
        namaklasifikasi: "",
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prevState) => ({
            ...prevState,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const response = await axios.post("http://localhost:5000/api/klasifikasikeluar/tambah", formData);

            console.log("Klasifikasi berhasil disimpan:", response.data);
            setFormData({ kodeklasifikasi: "", namaklasifikasi: "" });
            navigate("/klasifikasisuratkeluar");
        } catch (error) {
            console.error("Terjadi kesalahan:", error);
            alert("Gagal menyimpan klasifikasi surat.");
        }
    };


    return (
        <div className="p-6 bg-white rounded-md shadow-md">
            <div className="flex items-center space-x-2 mb-4">
                <img src={persuratanIcon} alt="Persuratan Icon" className="h-6 w-6" />
                <h1 className="text-2xl font-semibold">Tambah Klasifikasi Surat Keluar</h1>
            </div>

            <form onSubmit={handleSubmit} className="p-6 border border-gray-300 rounded-md">
                <div className="grid grid-cols-2 gap-6">
                    <div className="mb-4">
                        <label className="block mb-2 text-sm font-semibold" style={{ color: '#578EFB' }}>Kode Klasifikasi</label>
                        <input
                            type="text"
                            name="kodeklasifikasi"
                            value={formData.kodeklasifikasi}
                            onChange={handleChange}
                            className="px-4 py-2 border w-full rounded-md"
                            required
                            placeholder="Masukkan kode klasifikasi"
                        />
                    </div>
                    <div className="mb-4">
                        <label className="block mb-2 text-sm font-semibold" style={{ color: '#578EFB' }}>Kode Klasifikasi</label>
                        <input
                            type="text"
                            name="namaklasifikasi"
                            value={formData.namaklasifikasi}
                            onChange={handleChange}
                            className="px-4 py-2 border w-full rounded-md"
                            required
                            placeholder="Masukkan nama klasifikasi"
                        />
                    </div>
                </div>

                <div className="flex justify-end space-x-4 mt-6">
                    <button
                        type="button"
                        onClick={() => navigate("/klasifikasisuratkeluar")}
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

const InputField = ({ label, name, value, onChange, type = "text" }) => (
    <div className="mb-4">
        <label className="block mb-2 text-sm font-semibold text-blue-600">{label}</label>
        <input
            type={type}
            name={name}
            value={value}
            onChange={onChange}
            className="px-4 py-2 border w-full rounded-md"
            required
        />
    </div>
);

InputField.propTypes = {
    label: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    value: PropTypes.string.isRequired,
    onChange: PropTypes.func.isRequired,
    type: PropTypes.string,
};

export default TambahKlasifikasiSuratKeluar;
