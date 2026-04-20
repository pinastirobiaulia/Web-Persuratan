const KlasifikasiSuratKeluar = require("../models/KlasifikasiSuratKeluarModels");

// GET all
exports.getAll = async (req, res) => {
    try {
        const klasifikasi = await KlasifikasiSuratKeluar.findAll();
        res.json(klasifikasi);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// POST /create
exports.create = async (req, res) => {
    try {
        const { kodeklasifikasi, namaklasifikasi } = req.body;

        const newKlasifikasi = await KlasifikasiSuratKeluar.create({
            kodeklasifikasi,
            namaklasifikasi
        });

        res.status(201).json(newKlasifikasi);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// PUT /update/:kodeklasifikasi
exports.update = async (req, res) => {
    console.log("Route update klasifikasi dipanggil...");
    try {
        const { id } = req.params;
        const { kodeklasifikasi, namaklasifikasi } = req.body;

        const klasifikasi = await KlasifikasiSuratKeluar.findByPk(id);
        if (!klasifikasi) {
            return res.status(404).json({ message: "Data tidak ditemukan" });
        }

        // Hanya update jika ada data baru, kalau tidak, biarkan nilai lama
        klasifikasi.kodeklasifikasi = kodeklasifikasi ?? klasifikasi.kodeklasifikasi;
        klasifikasi.namaklasifikasi = namaklasifikasi ?? klasifikasi.namaklasifikasi;

        await klasifikasi.save();
        res.json({ message: "Berhasil diupdate", data: klasifikasi });
    } catch (error) {
        console.error("Gagal update klasifikasi:", error);
        res.status(500).json({ message: error.message });
    }
};


// DELETE /delete/:kodeklasifikasi
exports.remove = async (req, res) => {
    try {
        const { kodeklasifikasi } = req.params;

        const deleted = await KlasifikasiSuratKeluar.destroy({
            where: { kodeklasifikasi }
        });

        if (!deleted) return res.status(404).json({ message: "Data tidak ditemukan" });

        res.json({ message: "Klasifikasi berhasil dihapus" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};