import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import PropTypes from "prop-types";


// Komponen input field
const InputField = ({ label, name, value, onChange, type }) => {
    const inputType = type || "text";

    return (
        <div>
            <label className="block mb-1 font-semibold">{label}</label>
            <input
                type={inputType}
                name={name}
                value={value}
                onChange={onChange}
                className="w-full border rounded px-3 py-2"
                required
            />
        </div>
    );
};

// ✅ PropTypes untuk validasi props
InputField.propTypes = {
    label: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    onChange: PropTypes.func.isRequired,
    type: PropTypes.string,
};


const EditPegawai = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [pegawai, setPegawai] = useState({
        nama: "",
        nip: "",
        jabatan: "",
        email: "",
        notelp: "",
    });

    const [loading, setLoading] = useState(true);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [showDuplicateNipModal, setShowDuplicateNipModal] = useState(false);

    const isValidEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
        return emailRegex.test(email);
    };

    const [showInvalidDomainModal, setShowInvalidDomainModal] = useState(false);
    const [invalidDomain, setInvalidDomain] = useState(""); // untuk menampilkan nama domain di modal

    useEffect(() => {
        const fetchPegawai = async () => {
            try {
                const response = await fetch(`http://localhost:5000/api/pegawai/${id}`);
                if (!response.ok) throw new Error("Data tidak ditemukan");
                const data = await response.json();
                setPegawai(data);
            } catch (error) {
                console.error("Terjadi kesalahan saat fetch data pegawai:", error);
                alert("Data pegawai tidak ditemukan!");
                navigate("/kelolapegawai");           
            } finally {
                setLoading(false);
            }
        };

        fetchPegawai();
    }, [id, navigate]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setPegawai((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!isValidEmail(pegawai.email)) {
            alert("Format email tidak valid! Pastikan Anda memasukkan email dengan benar.");
            return;
        }

        const allowedDomains = ['gmail.com', 'yahoo.com', 'outlook.com', 'uad.ac.id', 'yourdomain.com'];
        const domain = pegawai.email.split('@')[1];
        if (!allowedDomains.includes(domain)) {
            setInvalidDomain(domain); // simpan domain untuk ditampilkan
            setShowInvalidDomainModal(true); // tampilkan modal
            return;
        }

        try {
            const response = await fetch(`http://localhost:5000/api/pegawai/update/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(pegawai),
            });

            if (response.status === 409) {
                setShowDuplicateNipModal(true); // Tampilkan modal jika NIP sudah digunakan
                return;
            }

            if (!response.ok) throw new Error("Gagal update data");

            setShowSuccessModal(true);
        } catch (error) {
            console.error(error);
            alert("Gagal update data pegawai");
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div className="p-6 bg-white rounded-md shadow-md">
            <h1 className="text-xl font-semibold mb-6">Edit Data Pegawai</h1>
            <form onSubmit={handleSubmit} className="space-y-4">
                <InputField label="Nama" name="nama" value={pegawai.nama} onChange={handleChange} />
                <InputField label="NIP" name="nip" value={pegawai.nip} onChange={handleChange} />
                <InputField label="Jabatan" name="jabatan" value={pegawai.jabatan} onChange={handleChange} />
                <InputField label="Email" name="email" value={pegawai.email} onChange={handleChange} type="email" />
                <InputField label="No Telepon" name="notelp" value={pegawai.notelp} onChange={handleChange} />

                <div className="flex justify-end gap-4 pt-4">
                    <button
                        type="button"
                        onClick={() => navigate("/kelolapegawai")}
                        className="px-4 py-2 border border-gray-400 rounded hover:bg-gray-100"
                    >
                        Batal
                    </button>
                    <button
                        type="submit"
                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                        Simpan
                    </button>
                </div>
            </form>

            {showSuccessModal && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg w-96 text-center">
                        <h2 className="text-lg font-semibold mb-4 text-green-700">Berhasil Diedit</h2>
                        <p className="mb-4">Data pegawai berhasil disimpan.</p>
                        <button
                            onClick={() => {
                                setShowSuccessModal(false);
                                navigate("/kelolapegawai");
                            }}
                            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                        >
                            OK
                        </button>
                    </div>
                </div>
            )}

            {showInvalidDomainModal && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg w-96 text-center">
                        <h2 className="text-lg font-semibold mb-4 text-red-700">Domain Email Tidak Diizinkan</h2>
                        <p className="mb-4">Domain email <span className="font-semibold">{invalidDomain}</span>tidak diperbolehkan.
                            Silakan gunakan email dari domain yang valid.
                        </p>
                        <button
                            onClick={() => setShowInvalidDomainModal(false)}
                            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                        >
                            OK
                        </button>
                    </div>
                </div>
            )}

            {showDuplicateNipModal && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg w-96 text-center">
                        <h2 className="text-lg font-semibold mb-4 text-red-700">Gagal Menyimpan Data</h2>
                        <p className="mb-4">NIP yang dimasukkan sudah digunakan. Silakan gunakan NIP lain.</p>
                        <button
                            onClick={() => setShowDuplicateNipModal(false)}
                            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                        >
                            OK
                        </button>
                    </div>
                </div>
            )}


        </div>
    );
};

export default EditPegawai;