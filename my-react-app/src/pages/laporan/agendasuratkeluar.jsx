import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { useState, useEffect } from "react";
import axios from "axios";
import dayjs from "dayjs";
import "dayjs/locale/id";
import agendaIcon from "../../assets/icon/persuratan.svg";

dayjs.locale("id");

const AgendaSuratKeluar = () => {
    const [suratKeluar, setSuratKeluar] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [searchQuery, setSearchQuery] = useState("");
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [tglAwal, setTglAwal] = useState("");
    const [tglAkhir, setTglAkhir] = useState("");
    const token = sessionStorage.getItem('token');

    useEffect(() => {
        const fetchSuratKeluar = async () => {
            try {
                const res = await axios.get("http://localhost:5000/api/suratkeluar", {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                setSuratKeluar(res.data);
            } catch (err) {
                console.error("Gagal mengambil data surat keluar:", err);
                setError("Gagal mengambil data surat keluar");
            } finally {
                setLoading(false);
            }
        };

        fetchSuratKeluar();
    }, []);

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

    const filteredData = suratKeluar.filter((surat) => {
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
    const paginatedData = filteredData.slice(
        startIndex,
        startIndex + itemsPerPage
    );
    const exportToExcel = () => {
        const dataToExport = filteredData.map((surat, index) => ({
            No: index + 1,
            "Nomor Surat": surat.nomorSurat,
            // "Klasifikasi Surat": surat.klasifikasi
            //     ? `${surat.klasifikasi.kodeklasifikasi} - ${surat.klasifikasi.namaklasifikasi}`
            //     : "-",
            "Tanggal Surat": dayjs(surat.tglSurat).format("DD-MM-YYYY"),
            "Penerima": surat.penerima,
            "Perihal": surat.perihal,
            // "Penanggung Jawab": surat.dibuatOleh?.nama || "-", 
            "Penanggung Jawab": surat.dibuatOleh
                ? `${surat.dibuatOleh.jabatan || ""} - ${surat.dibuatOleh.nama || ""}`
                : "-", 
        }));

        const worksheet = XLSX.utils.json_to_sheet(dataToExport);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Agenda Surat Keluar");

        const fileName = `Agenda_Surat_Keluar_${tglAwal || "semua"}_sampai_${tglAkhir || "semua"}.xlsx`;
        const excelBuffer = XLSX.write(workbook, {
            bookType: "xlsx",
            type: "array",
        });

        const data = new Blob([excelBuffer], { type: "application/octet-stream" });
        saveAs(data, fileName);
    };

    return (
        <div id="print-area" className="p-6 bg-white rounded-md shadow-md">
            {/* Judul */}
            {/* <div className="print:hidden"> */}
            <div className="flex items-center space-x-2 mb-4">
                <img src={agendaIcon} alt="Agenda Icon" className="h-6 w-6" />
                <h1 className="text-xl font-semibold">Agenda Surat Keluar</h1>
            </div>
            {loading && <p className="text-sm text-gray-500 mb-2">Memuat data...</p>}
            {error && <p className="text-sm text-red-600 mb-2">{error}</p>}

            {/* Filter Atas */}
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

            {/* Filter Tanggal */}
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
                {/* </div> */}

                <div className="sm:ml-auto flex gap-2 print:hidden">
                    <button
                        onClick={exportToExcel}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    >
                        Export Excel
                    </button>
                </div>

            </div>

            {/* Tabel Surat Keluar */}
            <div className="overflow-x-auto w-full">
                <table className="min-w-full table-auto border border-gray-200">
                    <thead>
                        <tr className="bg-blue-100 text-left text-sm font-semibold text-gray-700">
                            <th className="px-4 py-2 border">No</th>
                            <th className="px-4 py-2 border">Nomor Surat</th>
                            <th className="px-4 py-2 border">Tanggal Surat</th>
                            <th className="px-4 py-2 border">Penerima</th>
                            <th className="px-4 py-2 border">Perihal</th>
                            <th className="px-4 py-2 border">Penanggung Jawab</th>
                            <th className="px-4 py-2 border">Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedData.length > 0 ? (
                            paginatedData.map((surat, index) => (
                                <tr
                                    key={surat.id}
                                    className="text-sm text-gray-600 hover:bg-gray-50"
                                >
                                    <td className="px-4 py-2 border">{startIndex + index + 1}</td>
                                    <td className="px-4 py-2 border">{surat.nomorSurat}</td>
                                    <td className="px-4 py-2 border">
                                        {dayjs(surat.tglSurat).format("DD MMMM YYYY")}
                                    </td>
                                    <td className="px-4 py-2 border">{surat.penerima}</td>
                                    <td className="px-4 py-2 border">{surat.perihal}</td>
                                    {/* <td className="px-4 py-2 border">
                                        {surat.dibuatOleh?.nama || "-"}
                                    </td> */}
                                    <td className="px-4 py-2 border">
                                        {surat.dibuatOleh
                                            ? `${surat.dibuatOleh.jabatan} - ${surat.dibuatOleh.nama}`
                                            : "-"
                                        }
                                    </td>

                                    {/* <td className="px-4 py-2 border">{surat.sifat || '-'}</td> */}
                                    {/* <td className="px-4 py-2 border">
                                        <span
                                            className={`px-2 py-1 rounded text-xs font-semibold ${surat.status === "Diajukan ke Kepala Museum"
                                                ? "bg-yellow-100 text-yellow-800"
                                                : surat.status === "Perlu Revisi"
                                                    ? "bg-red-100 text-red-800"
                                                    : surat.status === "Diajukan Ulang"
                                                        ? "bg-blue-100 text-blue-800"
                                                        : surat.status === "Disetujui Kepala Museum"
                                                            ? "bg-green-100 text-green-800"
                                                            : "bg-gray-100 text-gray-800"
                                                }`}
                                        >
                                            {surat.status || "-"}
                                        </span>
                                    </td> */}
                                    <td className="px-4 py-2 border">
                                        <a
                                            href={`http://localhost:5000/api/viewpdf/${surat.id}`}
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
                                <td colSpan="5" className="text-center py-4 text-gray-500">
                                    Tidak ada data agenda surat keluar.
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

export default AgendaSuratKeluar;