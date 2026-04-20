import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import ReactQuill from "react-quill";
import 'react-quill/dist/quill.snow.css';
import jsPDF from "jspdf";
import { PDFDocument } from "pdf-lib";
import persuratanIcon from "../../assets/icon/persuratan.svg";

const toDataURL = url =>
    fetch(url).then(res => res.blob())
        .then(blob => new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.readAsDataURL(blob);
        }));

const generateGabunganPDF = async ({ nomorSurat, lampiran, penerima, perihal, tglSurat, isiSurat, kopSurat, kepalamuseum, fileLampiran }) => {
    const doc = new jsPDF();

    // Logo & kop surat
    if (kopSurat?.logo) {
        const logoUrl = `http://localhost:5000/uploads/kopsurat/${kopSurat.logo}`;
        try {
            const imgData = await toDataURL(logoUrl);
            doc.addImage(imgData, 'PNG', 20, 10, 30, 30);
        } catch (err) {
            console.error("Gagal memuat logo kop surat:", err);
        }
    }

    // Header kop
    doc.setFont("times", "bold");
    doc.setFontSize(16);
    doc.text((kopSurat.namaPemerintahan || "").toUpperCase(), 105, 15, { align: "center" });
    doc.setFontSize(15);
    // doc.text((kopSurat.namaKecamatan || "").toUpperCase(), 105, 22, { align: "center" });
    // doc.setFontSize(14);
    // doc.text((kopSurat.namaKalurahan || "").toUpperCase(), 105, 29, { align: "center" });

    doc.setFont("times", "normal");
    doc.setFontSize(10);
    const startY = 36;
    const lineHeight = 3;
    const alamatWrapped = doc.splitTextToSize(kopSurat.alamat || "", 105);
    doc.text(alamatWrapped, 105, startY, { align: "center" });

    const lastY = startY + (alamatWrapped.length * lineHeight);
    doc.text(kopSurat.posnotelp || "", 105, lastY, { align: "center" });
    doc.text(kopSurat.email || "", 105, lastY + lineHeight, { align: "center" });
    doc.text(kopSurat.website || "", 105, lastY + lineHeight * 2, { align: "center" });

    doc.setLineWidth(0.5);
    doc.line(20, 56, 190, 56);

    // Tanggal & info surat
    // const tanggalFormatted = `Bantul, ${new Date(tglSurat).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}`;

    // Fungsi bantu untuk ubah format tanggal
    function formatTanggalIndonesia(tanggalStr) {
        const bulanIndo = [
            "Januari", "Februari", "Maret", "April", "Mei", "Juni",
            "Juli", "Agustus", "September", "Oktober", "November", "Desember"
        ];
        const tanggal = new Date(tanggalStr);
        const hari = tanggal.getDate();
        const bulan = bulanIndo[tanggal.getMonth()];
        const tahun = tanggal.getFullYear();
        return `${hari} ${bulan} ${tahun}`;
    }

    // Format tanggal jadi "Bantul, 13 Juni 2025"
    const tanggalFormatted = `Bantul, ${formatTanggalIndonesia(tglSurat)}`;

    doc.setFontSize(12);
    doc.text(tanggalFormatted, 140, 63);
    doc.text("Nomor        : " + nomorSurat, 20, 71);
    doc.text("Lampiran    : " + lampiran, 20, 79);
    doc.text("Perihal        : " + perihal, 20, 87);
    doc.text("Kepada Yth.", 140, 87);
    doc.text(penerima, 140, 95);

    // Isi surat (parsing dari HTML Quill)
    const cleanedIsiSurat = isiSurat
        .replace(/\uFEFF/g, '')
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/p>/gi, '\n');

    const normalizedIsiSurat = cleanedIsiSurat
        .replace(/\u00A0/g, ' ')
        .replace(/[“”]/g, '"')
        .replace(/[‘’]/g, "'")
        .replace(/–/g, '-')
        .replace(/\t/g, '    ');

    const parser = new DOMParser();
    const htmlDoc = parser.parseFromString(normalizedIsiSurat, "text/html");
    const plainText = htmlDoc.body.textContent || '';

    let y = 110;
    const lineHeightIsi = 5;
    const paragraphs = plainText.split(/\n{2,}/);

    for (const para of paragraphs) {
        const lines = doc.splitTextToSize(para.trim(), 170);
        for (const line of lines) {
            if (y + lineHeightIsi > 270) {
                doc.addPage();
                y = 20;
            }
            doc.text(line, 20, y);
            y += lineHeightIsi;
        }
        y += 3; // Spasi antar paragraf
    }

    // Jika tidak cukup tempat untuk tanda tangan, tambah halaman baru
    if (y + 60 > 280) {
        doc.addPage();
        y = 40;
    }

    // Tanda tangan
    const ttdY = y + 10;
    doc.setFont("times", "normal");
    doc.setFontSize(12);
    doc.text("Kepala Museum", 140, ttdY);

    const ttdImageY = ttdY + 6;
    const ttdHeight = 35;
    const namaY = ttdImageY + ttdHeight + 5;

    if (kepalamuseum?.ttdkepalamuseum) {
        const ttdUrl = `http://localhost:5000/uploads/ttdkepalamuseum/${kepalamuseum.ttdkepalamuseum}`;
        try {
            const ttdImgData = await toDataURL(ttdUrl);
            doc.addImage(ttdImgData, 'PNG', 140, ttdImageY, 35, ttdHeight);
        } catch (err) {
            console.error("Gagal memuat tanda tangan Kepala Museum:", err);
        }
    }

    doc.setFont("times", "bold");
    doc.text(kepalamuseum?.nama || "", 140, namaY);
    doc.setFont("times", "normal");
    doc.text("NIP. " + (kepalamuseum?.nip || ""), 140, namaY + 5);

    const suratBlob = await doc.output("blob");
    const suratBuffer = await suratBlob.arrayBuffer();

    const suratPDF = await PDFDocument.load(suratBuffer);
    const finalPDF = await PDFDocument.create();
    const suratPages = await finalPDF.copyPages(suratPDF, suratPDF.getPageIndices());
    suratPages.forEach(p => finalPDF.addPage(p));

    if (fileLampiran) {
        const lampiranBuffer = await fileLampiran.arrayBuffer();
        const lampiranPDF = await PDFDocument.load(lampiranBuffer);
        const lampiranPages = await finalPDF.copyPages(lampiranPDF, lampiranPDF.getPageIndices());
        lampiranPages.forEach(p => finalPDF.addPage(p));
    }

    const finalBytes = await finalPDF.save();
    return new File([finalBytes], `SuratKeluar-${Date.now()}.pdf`, { type: "application/pdf" });
};

const EditSuratKeluar = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const [surat, setSurat] = useState(null);
    const [isiSurat, setIsiSurat] = useState("");
    const [daftarKlasifikasi, setDaftarKlasifikasi] = useState([]);
    const [daftarKopSurat, setDaftarKopSurat] = useState([]);
    const [selectedKopId, setSelectedKopId] = useState("");
    const [filePDF, setFilePDF] = useState(null);
    const token = sessionStorage.getItem("token");
    const [showKopWarning, setShowKopWarning] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await axios.get(`http://localhost:5000/api/suratkeluar/${id}`, {
                    headers: { Authorization: `Bearer ${token}` },
                    withCredentials: true
                });
                const data = res.data;
                setSurat(data);
                setIsiSurat(data.isiSurat);
                setSelectedKopId(data.kopSuratId);
            } catch (err) {
                console.error("Gagal mengambil data surat keluar:", err);
            }
        };

        const fetchKlasifikasi = async () => {
            try {
                const res = await axios.get("http://localhost:5000/api/klasifikasikeluar", {
                    withCredentials: true
                });
                setDaftarKlasifikasi(res.data);
            } catch (err) {
                console.error("Gagal mengambil klasifikasi:", err);
            }
        };

        const fetchKopSurat = async () => {
            try {
                const res = await axios.get("http://localhost:5000/api/kopsurat", {
                    withCredentials: true
                });
                setDaftarKopSurat(res.data);
            } catch (err) {
                console.error("Gagal mengambil kop surat:", err);
            }
        };

        fetchData();
        fetchKlasifikasi();
        fetchKopSurat();
    }, [id, token]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setSurat({ ...surat, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log("tglSurat saat update:", surat.tglSurat);

        if (!selectedKopId) {
            setShowKopWarning(true);
            return;
        }

        try {
            const kop = daftarKopSurat.find(k => k.id === parseInt(selectedKopId));
            const kepalamuseumRes = await axios.get("http://localhost:5000/api/kepalamuseum");

            // 1. Kirim update data dulu tanpa filePDF
            const formData = new FormData();
            formData.append("lampiran", surat.lampiran);
            formData.append("penerima", surat.penerima);
            formData.append("perihal", surat.perihal);
            formData.append("tglDibuat", surat.tglDibuat);
            formData.append("tglSurat", surat.tglSurat);
            formData.append("status", surat.status);
            formData.append("sifat", surat.sifat);
            formData.append("klasifikasiId", surat.klasifikasiId);
            formData.append("isiSurat", isiSurat);
            formData.append("kopSuratId", selectedKopId);

            const updateRes = await axios.put(
                `http://localhost:5000/api/suratkeluar/update/${id}`,
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                        Authorization: `Bearer ${token}`,
                    },
                    withCredentials: true,
                }
            );

            const suratTerbaru = updateRes.data.surat;
            setSurat(suratTerbaru);

            console.log("=== DEBUG TGL SURAT PDF ===");
            console.log("tglSurat dari backend update:", suratTerbaru.tglSurat);
            console.log("tglSurat dari state surat:", surat.tglSurat);
            console.log("Tipe data:", typeof suratTerbaru.tglSurat);
            console.log("tglSurat yang dikirim ke PDF:", suratTerbaru.tglSurat);
            console.log("Apakah valid date?:", !isNaN(new Date(suratTerbaru.tglSurat).getTime()));

            // 2. Generate PDF pakai data terbaru
            const finalPDFFile = await generateGabunganPDF({
                nomorSurat: suratTerbaru.nomorSurat,
                lampiran: suratTerbaru.lampiran,
                penerima: suratTerbaru.penerima,
                perihal: suratTerbaru.perihal,
                tglSurat: suratTerbaru.tglSurat,
                isiSurat,
                kopSurat: kop,
                kepalamuseum: kepalamuseumRes.data,
                fileLampiran: filePDF || null,
            });

            // 3. Kirim file PDF ke backend endpoint khusus (misal /update-filepdf)
            const fileFormData = new FormData();
            fileFormData.append("filePDF", finalPDFFile);

            await axios.put(
                `http://localhost:5000/api/suratkeluar/update/${id}/filepdf`,
                fileFormData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                        Authorization: `Bearer ${token}`,
                    },
                    withCredentials: true,
                }
            );

            navigate("/suratkeluar");

        } catch (err) {
            console.error("Gagal update surat keluar:", err);
        }
    };


    if (!surat) return <div>Loading...</div>;

    return (
        <div className="p-6 bg-white rounded-md shadow-md">
            <div className="flex items-center space-x-2 mb-4">
                <img src={persuratanIcon} alt="Persuratan Icon" className="h-6 w-6" />
                <h1 className="text-2xl font-semibold">Edit Surat Keluar</h1>
            </div>

            <div className="mb-4">
                <label className="block mb-2 text-sm font-semibold" style={{ color: '#578EFB' }}>
                    Pilih Kop Surat
                </label>
                <select
                    value={selectedKopId}
                    onChange={(e) => setSelectedKopId(e.target.value)}
                    className="px-4 py-2 border w-full rounded-md"
                >
                    <option value="">-- Pilih Kop Surat --</option>
                    {daftarKopSurat.map((kop) => (
                        <option key={kop.id} value={kop.id}>
                            {kop.namaPemerintahan} - {kop.namaKalurahan}
                        </option>
                    ))}
                </select>
            </div>

            <form onSubmit={handleSubmit} className="p-4 border border-gray-200 rounded-md" encType="multipart/form-data">
                <div className="grid grid-cols-2 gap-4 mb-4">

                    <div>
                        <label className="block mb-2 text-sm font-semibold" style={{ color: '#578EFB' }}>Sifat</label>
                        <select name="sifat" value={surat.sifat} onChange={handleChange} className="px-4 py-2 border w-full rounded-md" required>
                            <option value="">-- Pilih Sifat Surat --</option>
                            <option value="Biasa">Biasa</option>
                            <option value="Terbatas">Terbatas</option>
                        </select>
                    </div>

                    <div>
                        <label className="block mb-2 text-sm font-semibold" style={{ color: '#578EFB' }}>Klasifikasi</label>
                        <select name="klasifikasiId" value={surat.klasifikasiId} onChange={handleChange} className="px-4 py-2 border w-full rounded-md" required>
                            <option value="">-- Pilih Klasifikasi --</option>
                            {daftarKlasifikasi.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.kodeklasifikasi} - {item.namaklasifikasi}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block mb-2 text-sm font-semibold" style={{ color: '#578EFB' }}>Penerima</label>
                        <input type="text" name="penerima" value={surat.penerima} onChange={handleChange} className="px-4 py-2 border w-full rounded-md" required />
                    </div>

                    <div>
                        <label className="block mb-2 text-sm font-semibold" style={{ color: '#578EFB' }}>Lampiran (Opsional)</label>
                        <input type="text" name="lampiran" value={surat.lampiran} onChange={handleChange} className="px-4 py-2 border w-full rounded-md" />
                    </div>

                    <div>
                        <label className="block mb-2 text-sm font-semibold" style={{ color: '#578EFB' }}>Perihal</label>
                        <input type="text" name="perihal" value={surat.perihal} onChange={handleChange} className="px-4 py-2 border w-full rounded-md" required />
                    </div>

                    <div>
                        <label className="block mb-2 text-sm font-semibold" style={{ color: '#578EFB' }}>Tanggal Dibuat</label>
                        <input type="date" name="tglDibuat" value={surat.tglDibuat} onChange={handleChange} className="px-4 py-2 border w-full rounded-md" required />
                    </div>

                    <div>
                        <label className="block mb-2 text-sm font-semibold" style={{ color: '#578EFB' }}>Tanggal Surat</label>
                        <input type="date" name="tglSurat" value={surat.tglSurat} onChange={handleChange} className="px-4 py-2 border w-full rounded-md" required />
                    </div>
                    
                    <div>
                        <label className="block mb-2 text-sm font-semibold" style={{ color: '#578EFB' }}>
                            ULampiran (PDF) (Opsional)
                        </label>
                        <input
                            type="file"
                            name="filePDF"
                            accept="application/pdf"
                            onChange={(e) => setFilePDF(e.target.files[0])}
                            className="px-4 py-2 border w-full rounded-md"
                        />
                        {surat.filePDF && !filePDF && (
                            <p className="text-sm mt-1 text-gray-600">
                                File saat ini: {surat.filePDF}
                            </p>
                        )}
                    </div>

                </div>

                <div className="mb-4">
                    <label className="block mb-2 text-sm font-semibold" style={{ color: '#578EFB' }}>Isi Surat</label>
                    <ReactQuill value={isiSurat} onChange={setIsiSurat} theme="snow" style={{ minHeight: '300px' }} />
                </div>

                <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => navigate("/suratkeluar")} className="bg-gray-300 px-4 py-2 rounded-md hover:bg-gray-400">
                        Batal
                    </button>
                    <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">
                        Simpan Perubahan
                    </button>
                </div>
            </form>
            
            {showKopWarning && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg w-96 text-center">
                        <h2 className="text-lg font-semibold mb-4 text-red-700">Peringatan</h2>
                        <p className="mb-4">Silakan pilih kop surat terlebih dahulu sebelum menyimpan.</p>
                        <button
                            onClick={() => setShowKopWarning(false)}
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

export default EditSuratKeluar;