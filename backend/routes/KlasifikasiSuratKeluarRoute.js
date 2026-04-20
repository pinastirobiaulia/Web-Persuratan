const express = require("express");
const router = express.Router();

// Jika di controller kamu pakai `exports.getAll = ...`
const klasifikasiController = require("../controller/KlasifikasiSuratKeluarController"); // ✅ Pastikan path dan penulisan nama file-nya BENAR!

router.get("/klasifikasikeluar", klasifikasiController.getAll);
router.post("/klasifikasikeluar/tambah", klasifikasiController.create);
router.put("/klasifikasikeluar/update/:id", klasifikasiController.update);
router.delete("/klasifikasikeluar/delete/:kodeklasifikasi", klasifikasiController.remove);

module.exports = router;