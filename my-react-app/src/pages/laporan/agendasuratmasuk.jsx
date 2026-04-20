import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { useState, useEffect } from "react";
import axios from "axios";
import dayjs from "dayjs";
import "dayjs/locale/id";
import agendaIcon from "../../assets/icon/persuratan.svg";

dayjs.locale("id");

const AgendaSuratMasuk = () => {
    const [suratMasuk, setSuratMasuk] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [searchQuery, setSearchQuery] = useState("");
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [tglAwal, setTglAwal] = useState("");
    const [tglAkhir, setTglAkhir] = useState("");
    const token = sessionStorage.getItem("token");
    const [disposisiList, setDisposisiList] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const suratRes = await axios.get("http://localhost:5000/api/suratmasuk", {
                    headers: { Authorization: `Bearer ${token}` },
                });

                const suratList = suratRes.data;

                // Ambil semua disposisi per surat
                const allDisposisi = await Promise.all(
                    suratList.map(async (surat) => {
                        try {
                            const res = await axios.get(`http://localhost:5000/api/bySurat/${surat.id}`, {
                                headers: { Authorization: `Bearer ${token}` },
                            });
                            return res.data.map((d) => ({ ...d, suratMasukId: surat.id }));
                        } catch (err) {
                            console.warn(`Gagal ambil disposisi untuk surat ID ${surat.id}`, err);
                            return [];
                        }
                    })
                );

                setSuratMasuk(suratList);
                setDisposisiList(allDisposisi.flat());
            } catch (err) {
                console.error("Gagal mengambil data surat masuk:", err);
                setError("Gagal mengambil data surat masuk");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    // const findPenanggungJawab = (suratId) => {
    //     const disposisis = disposisiList.filter(item => item.suratMasukId === suratId);
    //     if (disposisis.length === 0) return "-";
    //     const nama = disposisis.map(d => d.pegawai?.nama).filter(Boolean);
    //     return nama.join(", ");
    // };
    const findPenanggungJawab = (suratId) => {
        const disposisis = disposisiList.filter(item => item.suratMasukId === suratId);
        console.log("Data pegawai:", disposisis.map(d => d.pegawai));

        if (disposisis.length === 0) return "-";

        const namaJabatanList = disposisis
            .map(d => {
                if (!d.pegawai) return null;
                const jabatan = d.pegawai.jabatan || "";
                const nama = d.pegawai.nama || "";
                return jabatan && nama ? `${jabatan} - ${nama}` : nama || jabatan || null;
            })
            .filter(Boolean);

        return namaJabatanList.join(", ");
    };

    const handleSearchChange = (e) => {
        setSearchQuery(e.target.value);
        setCurrentPage(1);
    };

    const handleItemsPerPageChange = (e) => {
        setItemsPerPage(Number(e.target.value));
        setCurrentPage(1);
    };

    const handleDateChange = (setter) => (e) => {
        setter(e.target.value);
        setCurrentPage(1);
    };

    const filteredData = suratMasuk.filter((surat) => {
        const matchesSearch = Object.values(surat).some((value) =>
            String(value).toLowerCase().includes(searchQuery.toLowerCase())
        );

        const tgl = surat.tglSurat;

        const isWithinDateRange =
            (!tglAwal || tgl >= tglAwal) && (!tglAkhir || tgl <= tglAkhir);

        return matchesSearch && isWithinDateRange;
    });

    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedData = filteredData.slice(startIndex, startIndex + itemsPerPage);

    const exportToExcel = () => {
        const dataToExport = filteredData.map((surat, index) => ({
            No: index + 1,
            "Nomor Surat": surat.nomorSurat,
            "Klasifikasi Surat": surat.KlasifikasiSuratMasuk
                    ? `${surat.KlasifikasiSuratMasuk.kodeklasifikasi} - ${surat.KlasifikasiSuratMasuk.namaklasifikasi}`
                    : "-",
            "Asal Surat": surat.pengirim,
            "Perihal": surat.perihal,
            "Tanggal Diterima": dayjs(surat.diterima).format("DD-MM-YYYY"),
            "Tanggal Surat": dayjs(surat.tglSurat).format("DD-MM-YYYY"),
            "Penanggung Jawab": findPenanggungJawab(surat.id),
            // Sifat: surat.sifat || "-",
            // Status: surat.status || "-",
        }));

        const worksheet = XLSX.utils.json_to_sheet(dataToExport);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Agenda Surat Masuk");

        const fileName = `Agenda_Surat_Masuk_${tglAwal || "semua"}_sampai_${tglAkhir || "semua"}.xlsx`;
        const excelBuffer = XLSX.write(workbook, {
            bookType: "xlsx",
            type: "array",
        });

        const data = new Blob([excelBuffer], { type: "application/octet-stream" });
        saveAs(data, fileName);
    };

    return (
        <div className="p-6 bg-white rounded-md shadow-md">
            <div className="flex items-center space-x-2 mb-4">
                <img src={agendaIcon} alt="Agenda Icon" className="h-6 w-6" />
                <h1 className="text-xl font-semibold">Agenda Surat Masuk</h1>
            </div>
            {loading && <p className="text-sm text-gray-500 mb-2">Memuat data...</p>}
            {error && <p className="text-sm text-red-600 mb-2">{error}</p>}

            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 gap-4 text-sm">
                <div className="flex items-center gap-2">
                    <label htmlFor="tgl-awal">Dari Tanggal:</label>
                    <input
                        type="date"
                        id="tgl-awal"
                        value={tglAwal}
                        onChange={handleDateChange(setTglAwal)}
                        className="border px-2 py-1 rounded-md"
                    />
                </div>
                <div className="flex items-center gap-2">
                    <label htmlFor="tgl-akhir">Sampai Tanggal:</label>
                    <input
                        type="date"
                        id="tgl-akhir"
                        value={tglAkhir}
                        onChange={handleDateChange(setTglAkhir)}
                        className="border px-2 py-1 rounded-md"
                    />
                </div>
               
                <input
                    type="text"
                    placeholder="Cari surat..."
                    value={searchQuery}
                    onChange={handleSearchChange}
                    className="border px-3 py-2 rounded-md w-full sm:w-80"
                />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-4 text-sm">
                <div className="flex items-center gap-2 text-sm">
                    <label>Menampilkan</label>
                    <select
                        value={itemsPerPage}
                        onChange={handleItemsPerPageChange}
                        className="border px-2 py-1 rounded-md"
                    >
                        <option value="10">10</option>
                        <option value="25">25</option>
                        <option value="50">50</option>
                        <option value="100">100</option>
                    </select>
                    <span>Data Per Halaman</span>
                </div>

                <div className="sm:ml-auto flex gap-2 print:hidden">
                    <button
                        onClick={exportToExcel}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    >
                        Export Excel
                    </button>
                </div>
            </div>

            <div className="w-full">
                <table className="w-full table-fixed border border-gray-200">
                    <thead>
                        <tr className="bg-blue-100 text-left text-sm font-semibold text-gray-700">
                            <th className="px-2 py-2 border w-10 text-center">No</th>
                            <th className="px-4 py-2 border border max-w-xs break-words whitespace-normal">Nomor Surat</th>
                            <th className="px-4 py-2 border">Klasifikasi Surat</th>
                            <th className="px-4 py-2 border">Pengirim</th>
                            <th className="px-4 py-2 border">Perihal</th>
                            <th className="px-4 py-2 border">Tanggal Diterima</th>
                            <th className="px-4 py-2 border">Tanggal Surat</th>
                            <th className="px-4 py-2 border">Penanggung Jawab</th>
                            {/* <th className="px-4 py-2 border">Status</th> */}
                            <th className="px-4 py-2 border">Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedData.length > 0 ? (
                            paginatedData.map((surat, index) => (
                                <tr key={surat.id} className="text-sm text-gray-600 hover:bg-gray-50">
                                    <td className="px-2 py-2 border text-center">{startIndex + index + 1}</td>
                                    <td className="px-4 py-2 border border max-w-xs break-words whitespace-normal">{surat.nomorSurat}</td>
                                    <td className="px-4 py-2 border">
                                        {surat.KlasifikasiSuratMasuk
                                            ? `${surat.KlasifikasiSuratMasuk.kodeklasifikasi} - ${surat.KlasifikasiSuratMasuk.namaklasifikasi}`
                                            : "-"}
                                    </td>
                                    <td className="px-4 py-2 border">{surat.pengirim}</td>
                                    <td className="px-4 py-2 border">{surat.perihal}</td><td className="px-4 py-2 border">
                                        {dayjs(surat.tglditerima).format("DD MMMM YYYY")}
                                    </td>
                                    <td className="px-4 py-2 border">
                                        {dayjs(surat.tglSurat).format("DD MMMM YYYY")}
                                    </td>
                                    <td className="px-4 py-2 border">{findPenanggungJawab(surat.id)}</td>
                                    <td className="px-4 py-2 border">
                                        <a
                                            href={`http://localhost:5000/api/suratmasuk/view/${surat.id}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-block bg-blue-600 hover:bg-blue-700 text-white text-xs px-2 py-1 rounded shadow transition duration-200 whitespace-nowrap"
                                        >
                                            Lihat Surat
                                        </a>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="7" className="text-center py-4 text-gray-500">
                                    Tidak ada data agenda surat masuk.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            <div className="mt-4 flex justify-center space-x-2">
                {Array.from({ length: totalPages }, (_, i) => (
                    <button
                        key={i + 1}
                        onClick={() => setCurrentPage(i + 1)}
                        className={`px-3 py-1 border rounded-md ${currentPage === i + 1
                                ? "bg-blue-600 text-white"
                                : "bg-white text-blue-600 hover:bg-blue-100"
                            }`}
                    >
                        {i + 1}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default AgendaSuratMasuk;