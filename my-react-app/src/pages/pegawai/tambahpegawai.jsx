import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import PropTypes from 'prop-types';
import pegawaiIcon from "../../assets/icon/pegawai.svg";

const TambahDataPegawai = () => {
    const navigate = useNavigate();
    const [showDuplicateNipModal, setShowDuplicateNipModal] = useState(false);
    const [showInvalidDomainModal, setShowInvalidDomainModal] = useState(false);
    const [invalidDomain, setInvalidDomain] = useState(""); // untuk menampilkan nama domain di modal

    useEffect(() => {
        const fetchPegawai = async () => {
            try {
                const response = await fetch("http://localhost:5000/api/pegawai");
                if (!response.ok) throw new Error("Gagal mengambil data pegawai");
                const data = await response.json();
                setPegawai(data);
            } catch (error) {
                console.error("Gagal fetch pegawai:", error);
            }
        };

        fetchPegawai();
    }, []);

    
    const [pegawai, setPegawai] = useState({
        nama: "",
        nip: "",
        jabatan: "",
        email: "",
        notelp: "",
    });

    const isValidEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
        return emailRegex.test(email);
    };
      
    const handleChange = (e) => {
        const { name, value } = e.target;

        // Jika field yang diubah adalah "notelp", hanya izinkan angka
        const formattedValue = name === "notelp" ? value.replace(/\D/g, "") : value;

        setPegawai((prevState) => ({
            ...prevState,
            [name]: formattedValue,
        }));
    };    

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validasi email sebelum mengirim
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
            const response = await fetch("http://localhost:5000/api/pegawai/tambah", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(pegawai),
            });

            if (response.status === 409) {
                setShowDuplicateNipModal(true);
                return;
            }

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || "Gagal menyimpan data pegawai");
            }
    
            setPegawai({
                nama: "",
                nip: "",
                jabatan: "",
                email: "",
                notelp: "",
            });

            navigate("/kelolapegawai");
        } catch (error) {
            console.error("Terjadi kesalahan:", error.message);
            alert("Gagal menyimpan data pegawai: " + error.message);
        }
    };    
    

    return (
        <div className="p-6 bg-white rounded-md shadow-md">
            <div className="flex items-center space-x-2 mb-4">
                <img src={pegawaiIcon} alt="Pegawai Icon" className="h-6 w-6" />
                <h1 className="text-2xl font-semibold">Tambah Data Pegawai</h1>
            </div>

            <form onSubmit={handleSubmit} className="p-4 border border-gray-200 rounded-md">
                <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="mb-4">
                        <label className="block mb-2 text-sm font-semibold" style={{ color: '#578EFB' }}>Nama</label>
                        <input
                            type="text"
                            name="nama"
                            value={pegawai.nama}
                            onChange={handleChange}
                            className="px-4 py-2 border w-full rounded-md"
                            required
                            placeholder="Masukkan nama"
                        />
                    </div>

                    <div className="mb-4">
                        <label className="block mb-2 text-sm font-semibold" style={{ color: '#578EFB' }}>NIP</label>
                        <input
                            type="text"
                            name="nip"
                            value={pegawai.nip}
                            onChange={handleChange}
                            className="px-4 py-2 border w-full rounded-md"
                            required
                            placeholder="Masukkan NIP"
                        />
                    </div>

                    <div className="mb-4">
                        <label className="block mb-2 text-sm font-semibold" style={{ color: '#578EFB' }}>Jabatan</label>
                        <input
                            type="text"
                            name="jabatan"
                            value={pegawai.jabatan}
                            onChange={handleChange}
                            className="px-4 py-2 border w-full rounded-md"
                            required
                            placeholder="Masukkan jabatan"
                        />
                    </div>

                    <div className="mb-4">
                        <label className="block mb-2 text-sm font-semibold" style={{ color: '#578EFB' }}>Email</label>
                        <input
                            type="email"
                            name="email"
                            value={pegawai.email}
                            onChange={handleChange}
                            className="px-4 py-2 border w-full rounded-md"
                            required
                            placeholder="Masukkan email"
                        />
                    </div>

                    <div className="mb-4">
                        <label className="block mb-2 text-sm font-semibold" style={{ color: '#578EFB' }}>No Telepon</label>
                        <input
                            type="tel"
                            name="notelp"
                            value={pegawai.notelp}
                            onChange={handleChange}
                            className="px-4 py-2 border w-full rounded-md"
                            required
                            placeholder="Masukkan no telepon"
                            pattern="[0-9]+"
                        />
                    </div>

                </div>

                <div className="flex justify-end space-x-4 mt-6">
                    <button
                        type="button"
                        onClick={() => navigate("/kelolapegawai")}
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


            </form>
        </div>
    );
};

const InputField = ({ label, name, value, onChange, type = "text" }) => (
    <div className="mb-4">
        <label className="block mb-2 text-sm font-semibold" style={{ color: '#578EFB' }}>{label}</label>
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

export default TambahDataPegawai;