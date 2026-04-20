const express = require("express");
const router = express.Router();

// Jika di controller kamu pakai `exports.getAll = ...`
const klasifikasiController = require("../controller/KlasifikasiSuratMasukController");

router.get("/klasifikasimasuk", klasifikasiController.getAll);
router.post("/klasifikasimasuk/tambah", klasifikasiController.create);
router.put("/klasifikasimasuk/update/:id", klasifikasiController.update);
router.delete("/klasifikasimasuk/delete/:id", klasifikasiController.remove);

module.exports = router;