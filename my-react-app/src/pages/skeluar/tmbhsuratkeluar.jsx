import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { PDFDocument } from 'pdf-lib';
import jsPDF from "jspdf";
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css'; // theme default Quill
import persuratanIcon from "../../assets/icon/persuratan.svg";

import Quill from 'quill';

const Font = Quill.import('formats/font');
Font.whitelist = ['times-new-roman', 'calibri', 'serif', 'monospace'];
Quill.register(Font, true);


const TambahSuratKeluar = () => {
    const navigate = useNavigate();
    const [isiSurat, setIsiSurat] = useState();

    const [daftarKopSurat, setDaftarKopSurat] = useState([]);
    const [selectedKopId, setSelectedKopId] = useState(""); // ID kop surat yang dipilih
    const [kopSurat, setKopSurat] = useState(null); // Data lengkap kop surat yang dipilih
    const token = sessionStorage.getItem("token");

    const [kepalamuseum, setKepalaMuseum] = useState(null);
    const fileInputRef = useRef(null);
    const [fileLampiran, setFileLampiran] = useState([]);
    const [formKey, setFormKey] = useState(Date.now());
    const [showFileInput, setShowFileInput] = useState(true);

    const [showErrorModal, setShowErrorModal] = useState(false);
    const [showIsiSuratError, setShowIsiSuratError] = useState(false);

    useEffect(() => {
        console.log("Reset halaman: membersihkan fileLampiran");
        setFileLampiran([]); // reset lampiran agar tidak nyangkut
        if (fileInputRef.current) fileInputRef.current.value = null;
    }, []);    

    useEffect(() => {
        const clearFileInput = () => {
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
                console.log("Input file di-reset manual");
            }
        };

        clearFileInput();
    }, []);    

    useEffect(() => {
        const fetchKepalaMuseum = async () => {
            try {
                const res = await axios.get("http://localhost:5000/api/kepalamuseum");
                setKepalaMuseum(res.data);
            } catch (err) {
                console.error("Gagal mengambil data Kepala Museum:", err);
            }
        };

        fetchKepalaMuseum();
    }, []);

    useEffect(() => {
        const fetchAllKopSurat = async () => {
            try {
                const res = await axios.get("http://localhost:5000/api/kopsurat", {
                    withCredentials: true
                });
                setDaftarKopSurat(res.data);
            } catch (err) {
                console.error("Gagal mengambil data kop surat:", err);
            }
        };

        fetchAllKopSurat();
    }, []);

    const [daftarKlasifikasi, setDaftarKlasifikasi] = useState([]);

    useEffect(() => {
        const fetchKlasifikasi = async () => {
            try {
                const res = await axios.get("http://localhost:5000/api/klasifikasikeluar", {
                    withCredentials: true
                });
                console.log("Klasifikasi:", res.data);
                setDaftarKlasifikasi(res.data);
            } catch (err) {
                console.error("Gagal mengambil klasifikasi surat keluar:", err);
            }
        };

        fetchKlasifikasi();
    }, []);


    const [newSurat, setNewSurat] = useState({
        nomorSurat: "",
        lampiran: "",
        penerima: "",
        perihal: "",
        tglDibuat: "",         // tanggal surat
        tglSurat: "",
        status: "belum dibaca",
        sifat: "",
        klasifikasi: "",
        filePDF: null,
    });

    const toDataURL = url =>
        fetch(url)
            .then(response => response.blob())
            .then(blob => new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(reader.result);
                reader.onerror = reject;
                reader.readAsDataURL(blob);
            }));
      
    const generatePDF = async ({ nomorSurat, lampiran, penerima, perihal, tglSurat, isiSurat }) => {
        const doc = new jsPDF();

        // Logo & kop surat
        if (kopSurat) {
            if (kopSurat.logo) {
                const logoUrl = `http://localhost:5000/uploads/kopsurat/${kopSurat.logo}`;
                try {
                    const imgData = await toDataURL(logoUrl);
                    doc.addImage(imgData, 'PNG', 20, 10, 30, 30);
                } catch (err) {
                    console.error("Gagal memuat logo kop surat:", err);
                }
            }

            // Set font bold dan besar untuk nama pemerintahan
            doc.setFont("times", "bold");
            doc.setFontSize(16);
           //tambahan
            const yNama = 18;
            doc.text((kopSurat.namaPemerintahan || "").toUpperCase(), 105, yNama, { align: "center" });

            // doc.text((kopSurat.namaPemerintahan || "").toUpperCase(), 105, 15, { align: "center" });

            // doc.setFontSize(15);
            // doc.text((kopSurat.namaKecamatan || "").toUpperCase(), 105, 22, { align: "center" });

            // doc.setFontSize(14);
            // doc.text((kopSurat.namaKalurahan || "").toUpperCase(), 105, 29, { align: "center" });

            // Kembali ke font normal dan kecil untuk info alamat, kontak, dll
            doc.setFont("times", "normal");
            doc.setFontSize(10);
            //baru untuk kop museum
            // 🔥 jarak alamat dibuat dekat dari nama
            const startY = yNama + 6;  
            const lineHeight = 4;

            // 🔥 alamat diperpanjang supaya tidak cepat turun baris
            const alamatWrapped = doc.splitTextToSize(kopSurat.alamat || "", 170);

            // Cetak alamat multi-baris
            doc.text(alamatWrapped, 105, startY, { align: "center" });

            // Hitung posisi Y setelah alamat
            const lastY = startY + (alamatWrapped.length * lineHeight);

            // Kontak
            doc.text(kopSurat.posnotelp || "", 105, lastY, { align: "center" });
            doc.text(kopSurat.email || "", 105, lastY + lineHeight, { align: "center" });
            doc.text(kopSurat.website || "", 105, lastY + lineHeight * 2, { align: "center" });

            // ===== GARIS PEMBATAS (AUTO IKUT TINGGI KOP) =====
            doc.setLineWidth(0.5);
            doc.line(20, lastY + lineHeight * 3, 190, lastY + lineHeight * 3);


//lama di kop lurah
            // const startY = 36;
            // const lineHeight = 3;
            // const alamatWrapped = doc.splitTextToSize(kopSurat.alamat || "", 105);

            // // Cetak alamat multi-baris
            // doc.text(alamatWrapped, 105, startY, { align: "center" });

            // // Hitung posisi Y setelah alamat
            // const lastY = startY + (alamatWrapped.length * lineHeight);

            // // Cetak kontak lainnya tepat setelah alamat
            // doc.text(kopSurat.posnotelp || "", 105, lastY, { align: "center" });
            // doc.text(kopSurat.email || "", 105, lastY + lineHeight, { align: "center" });
            // doc.text(kopSurat.website || "", 105, lastY + lineHeight * 2, { align: "center" });            

            // // Garis pembatas di bawah kop surat
            // doc.setLineWidth(0.5);
            // doc.line(20, 56, 190, 56);
        }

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

        // Tampilkan di PDF
        doc.setFontSize(12);

        // Tanggal di kanan atas
        doc.text(tanggalFormatted, 140, 63);

        // Nomor surat pindah ke bawah tanggal
        doc.text("Nomor        : " + nomorSurat, 20, 71);

        // Lampiran & Perihal di kiri
        doc.text("Lampiran    : " + lampiran, 20, 79);
        doc.text("Perihal        : " + perihal, 20, 87);

        // Tujuan surat
        doc.text("Kepada Yth.", 140, 87);
        doc.text(penerima, 140, 95);
        // doc.text("di tempat", 140, 95);
        
        //tambahan
        // Hapus karakter BOM (Byte Order Mark) dan ubah <br> serta </p> jadi newline
        const cleanedIsiSurat = isiSurat
            .replace(/\uFEFF/g, '')                     // hapus karakter BOM di awal string
            .replace(/<br\s*\/?>/gi, '\n')             // ubah <br> jadi newline
            .replace(/<\/p>/gi, '\n');                 // ubah </p> jadi newline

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
        const lineHeight = 5;
        const paragraphSpacing = 3; 
        
        const bottomMargin = 260;

        const paragraphs = plainText.split(/\n{2,}/);

        for (const para of paragraphs) {
            const lines = doc.splitTextToSize(para.trim(), 170); // wrap tiap paragraf

            for (const line of lines) {
                if (y + lineHeight > bottomMargin) {
                    doc.addPage();
                    y = 20;
                }
                doc.text(line, 20, y);
                y += lineHeight;
            }

            y += paragraphSpacing; // sedikit spasi antar paragraf, bukan satu baris penuh
        }

        // Hitung apakah cukup ruang untuk ttd (sekitar 60pt ke bawah)
        if (y + 60 > 280) {
            // Tidak cukup, maka tambah halaman baru khusus untuk ttd
            doc.addPage();
            y = 40; // posisi atas untuk tanda tangan
        }

        const ttdY = y + 10;

        doc.setFont("times", "normal");
        doc.setFontSize(12);
        doc.text("Kepala Museum", 140, ttdY);

        //tambahan
        

        const gapAfterTitle = 6;   // jarak antara "Kepala Museum" dan tanda tangan
        const ttdHeight = 35;      // tinggi gambar tanda tangan
        const gapAfterTTD = 5;     // jarak bawah gambar tanda tangan ke nama Kepala Museum

        const ttdImageY = ttdY + gapAfterTitle;
        const namaY = ttdImageY + ttdHeight + gapAfterTTD;

        if (kepalamuseum.ttdkepalamuseum) {
            const ttdUrl = `http://localhost:5000/uploads/ttdkepalamuseum/${kepalamuseum.ttdkepalamuseum}`;
            try {
                const ttdImgData = await toDataURL(ttdUrl);
                doc.addImage(ttdImgData, 'PNG', 140, ttdImageY, 35, ttdHeight); // gambar tanda tangan
            } catch (err) {
                console.error("Gagal memuat tanda tangan Kepala Museum:", err);
            }
        }

        doc.setFont("times", "bold");
        doc.text(kepalamuseum.nama, 140, namaY);
        doc.setFont("times", "normal");
        doc.text("NIP. " + kepalamuseum.nip, 140, namaY + 5);

        
        return doc.output("blob");
    };
            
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

        const parser = new DOMParser();
        const htmlDoc = parser.parseFromString(isiSurat || "", "text/html");
        const plainIsi = (htmlDoc.body.textContent || "").trim();

        if (!plainIsi) {
            setShowIsiSuratError(true);
            return;
        }

        if (!kopSurat) {
            setShowErrorModal(true);
            return;
        }

        try {
            console.log("Klasifikasi ID yang dikirim:", newSurat.klasifikasi);
            console.log("Sifat yang dikirim:", newSurat.sifat);
            console.log("Seluruh newSurat:", newSurat);

            console.log("TOKEN SAAT GENERATE:", token);

            // 1️⃣ Minta nomor surat resmi dari backend
            const nomorRes = await axios.post(
                "http://localhost:5000/api/generatenomor",
                {
                    tglSurat: newSurat.tglSurat,
                    sifat: newSurat.sifat,
                    klasifikasiId: newSurat.klasifikasi,
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            const nomorSurat = nomorRes.data.nomor; // pastikan key sesuai respon backend

            // Pastikan nomorSurat dikirim ke generatePDF
            const pdfBlob = await generatePDF({
                ...newSurat,
                nomorSurat,
                isiSurat
            });
            
            // // 👉 Logging sebelum memproses file lampiran
            console.log("ISI FILE LAMPIRAN SEBELUM PROSES:", fileLampiran);
            console.log("Lampiran:", fileLampiran);

            const validLampiran = fileLampiran.filter(
                f =>
                    f instanceof File &&
                    f.type === "application/pdf" &&
                    f.name &&
                    f.size > 0
            );

            // // Simpan ke state (opsional, untuk debug atau tampil di UI)
            // setNewSurat((prev) => ({ ...prev, nomorSurat }));

        
            // 3. Gabungkan dengan lampiran (jika ada) menggunakan pdf-lib
            const mergedPdf = await PDFDocument.create();

            // Tambahkan halaman dari PDF utama
            const suratUtamaBytes = await pdfBlob.arrayBuffer();
            const suratUtamaDoc = await PDFDocument.load(suratUtamaBytes);
            const suratUtamaPages = await mergedPdf.copyPages(suratUtamaDoc, suratUtamaDoc.getPageIndices());
            suratUtamaPages.forEach((page) => mergedPdf.addPage(page));       

            console.log("Valid Lampiran (filtered):", validLampiran.map(f => f.name));

            // Gabungkan semua lampiran PDF valid
            for (const lampiran of validLampiran) {
                const buffer = await lampiran.arrayBuffer();
                const lampiranDoc = await PDFDocument.load(buffer);
                const lampiranPages = await mergedPdf.copyPages(lampiranDoc, lampiranDoc.getPageIndices());
                lampiranPages.forEach((page) => mergedPdf.addPage(page));
            }

            console.log("Valid Lampiran (filtered):", validLampiran.map(f => f.name));

            // Simpan hasil gabungan PDF ke Blob/File
            const finalBytes = await mergedPdf.save();
            const finalFile = new File([finalBytes], `suratkeluar_merged_${Date.now()}.pdf`, { type: "application/pdf" });

            const formData = new FormData();
            formData.append("filePDF", finalFile);
            formData.append("lampiran", newSurat.lampiran);
            formData.append("penerima", newSurat.penerima);
            formData.append("perihal", newSurat.perihal);
            formData.append("tglDibuat", newSurat.tglDibuat);
            formData.append("tglSurat", newSurat.tglSurat);
            formData.append("status", newSurat.status);
            formData.append("sifat", newSurat.sifat);
            formData.append("klasifikasiId", newSurat.klasifikasi);
            formData.append("isiSurat", isiSurat);
            formData.append("nomorSurat", nomorSurat); 

            
            await axios.post(
                "http://localhost:5000/api/suratkeluar/tambah",
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                        Authorization: `Bearer ${token}`
                    }
                }
            );
           

            // ✅ Reset input file benar-benar bersih
            setShowFileInput(false);
            setTimeout(() => {
                setShowFileInput(true);
            }, 0);
            setFileLampiran([]);
              
            setNewSurat({
                nomorSurat: "",
                lampiran: "",
                penerima: "",
                perihal: "",
                tglDibuat: "",
                tglSurat: "",
                status: "diajukan ke Kepala Museum",
                sifat: "",
                klasifikasi: "",
                filePDF: null,
            });
            setIsiSurat("");
            setFormKey(Date.now());
            // Tambahkan di bagian akhir handleSubmit, sebelum navigate
            setFileLampiran([]);
            if (fileInputRef.current) {
                fileInputRef.current.value = null;
            }

            navigate("/suratkeluar");
         
            setNewSurat(prev => ({
                ...prev,
                // fileLampiran: null, // reset file lampiran agar tidak nyangkut di state
            }));
        } catch (error) {
            console.error(error);
            alert("Gagal menyimpan surat keluar.");
        }
    };

    const modules = {
        toolbar: [
            [{ 'font': ['times-new-roman', 'calibri', 'serif', 'monospace'] }],
            [{ 'size': ['small', false, 'large', 'huge'] }],
            ['bold', 'italic', 'underline', 'strike'],
            [{ 'color': [] }, { 'background': [] }],
            [{ 'script': 'sub' }, { 'script': 'super' }],
            [{ 'header': 1 }, { 'header': 2 }],
            [{ 'align': [] }],
            [{ 'list': 'ordered' }, { 'list': 'bullet' }],
            [{ 'indent': '-1' }, { 'indent': '+1' }],
            ['blockquote', 'code-block'],
            ['link', 'image'],
            ['clean']
        ]
    };

    const formats = [
        'font', 'size',
        'bold', 'italic', 'underline', 'strike',
        'color', 'background',
        'script',
        'header',
        'align',
        'list', 'bullet', 'indent',
        'blockquote', 'code-block',
        'link', 'image'
    ];
      
    return (
        <div className="p-6 bg-white rounded-md shadow-md">
            <div className="flex items-center space-x-2 mb-4">
                <img src={persuratanIcon} alt="Persuratan Icon" className="h-6 w-6" />
                <h1 className="text-2xl font-semibold">Tambah Surat Keluar</h1>
            </div>

            <div className="mb-4">
                <label className="block mb-2 text-sm font-semibold" style={{ color: '#578EFB' }}>
                    Pilih Kop Surat
                </label>
                <select
                    value={selectedKopId}
                    onChange={(e) => {
                        const id = e.target.value;
                        setSelectedKopId(id);
                        const selectedKop = daftarKopSurat.find(k => k.id.toString() === id);
                        setKopSurat(selectedKop);
                    }}
                    className="px-4 py-2 border w-full rounded-md"
                    required
                >
                    <option value="">-- Pilih Kop Surat --</option>
                    {daftarKopSurat.map((kop) => (
                        <option key={kop.id} value={kop.id}>
                            {kop.namaPemerintahan} - {kop.namaKalurahan}
                        </option>
                    ))}
                </select>
            </div>

            <form key={formKey} onSubmit={handleSubmit} className="p-4 border border-gray-200 rounded-md" encType="multipart/form-data">
                <div className="grid grid-cols-2 gap-4 mb-4">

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
                            name="klasifikasi"
                            value={newSurat.klasifikasi}
                            onChange={handleChange}
                            className="px-4 py-2 border w-full rounded-md"
                            required
                        >
                            <option value="">-- Pilih Klasifikasi Surat --</option>
                            {daftarKlasifikasi.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.kodeklasifikasi} - {item.namaklasifikasi}
                                </option>
                            ))}
                        </select>

                    </div>

                    <div className="mb-4">
                        <label className="block mb-2 text-sm font-semibold" style={{ color: '#578EFB' }}>Penerima</label>
                        <input
                            type="text"
                            name="penerima"
                            value={newSurat.penerima}
                            onChange={handleChange}
                            className="px-4 py-2 border w-full rounded-md"
                            required
                            placeholder="Masukkan penerima surat"
                        />
                    </div>
                    
                    <div className="mb-4">
                        <label className="block mb-2 text-sm font-semibold" style={{ color: '#578EFB' }}>
                            Lampiran (Opsional)
                        </label>
                        <input
                            type="text"
                            name="lampiran"
                            value={newSurat.lampiran}
                            onChange={handleChange}
                            className="px-4 py-2 border w-full rounded-md"
                            // required
                            placeholder="Masukkan lampiran"
                        />
                    </div>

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

                    <div className="mb-4">
                        <label className="block mb-2 text-sm font-semibold" style={{ color: '#578EFB' }}>Tanggal Dibuat</label>
                        <input
                            type="date"
                            name="tglDibuat"
                            value={newSurat.tglDibuat}
                            onChange={handleChange}
                            className="px-4 py-2 border w-full rounded-md"
                            required
                        />
                    </div>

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

                    {/* tambahan */}
                    {showFileInput && (
                    <div className="mb-4">
                        <label className="block mb-2 text-sm font-semibold" style={{ color: '#578EFB' }}>
                            Lampiran (PDF) (Opsional)
                        </label>
                        <input
                            // key={formKey} 
                            // ref={fileInputRef}
                            type="file"
                            name="fileLampiran"
                            accept="application/pdf"
                            multiple
                            onChange={(e) => {
                                const selected = Array.from(e.target.files || []);
                                const valid = selected.filter(file =>
                                    file instanceof File &&
                                    file.type === "application/pdf" &&
                                    file.name &&
                                    file.size > 0
                                );
                                setFileLampiran(valid);
                              }}
                            className="px-4 py-2 border w-full rounded-md"
                        />
                    </div>
                    )}

                </div>

                <div className="mb-4">
                    <label className="block mb-2 text-sm font-semibold" style={{ color: '#578EFB' }}>
                        Isi Surat
                    </label>
                    <ReactQuill
                        theme="snow"
                        value={isiSurat}
                        onChange={setIsiSurat}
                        modules={modules}
                        formats={formats}
                        placeholder="Tulis isi surat di sini..."
                        style={{ minHeight: '300px', marginBottom: '50px' }}
                    />
                </div>

                <div className="flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={() => navigate("/suratkeluar")}
                        className="bg-gray-300 px-4 py-2 rounded-md hover:bg-gray-400"
                    >
                        Batal
                    </button>
                    <button
                        type="submit"
                        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                    >
                        Simpan
                    </button>
                </div>
            </form>

            {showErrorModal && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg w-96 text-center">
                        <h2 className="text-lg font-semibold mb-4 text-red-700">Peringatan</h2>
                        <p className="mb-6">Silakan pilih kop surat terlebih dahulu sebelum menyimpan</p>
                        <button
                            onClick={() => setShowErrorModal(false)}
                            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                        >
                            Tutup
                        </button>
                    </div>
                </div>
            )}

            {showIsiSuratError && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg w-96 text-center">
                        <h2 className="text-lg font-semibold mb-4 text-red-700">Peringatan</h2>
                        <p className="mb-6">Silakan isi konten surat terlebih dahulu sebelum menyimpan</p>
                        <button
                            onClick={() => setShowIsiSuratError(false)}
                            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                        >
                            Tutup
                        </button>
                    </div>
                </div>
            )}

        </div>
    );
};

export default TambahSuratKeluar;