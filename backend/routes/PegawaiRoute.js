const express = require('express');
const router = express.Router();
const pegawaiController = require('../controller/PegawaiController'); 
const upload = require("../middleware/multer");

router.get('/pegawai', pegawaiController.getAllPegawai);
router.get('/pegawai/tanpa-kepalamuseum', pegawaiController.getPegawaiTanpaKepalaMuseum);
router.get('/pegawai/:id', pegawaiController.getPegawaiById);
router.post('/pegawai/tambah', pegawaiController.createPegawai);// Route hapus pegawai dengan method DELETE
router.delete('/pegawai/delete/:id', pegawaiController.deletePegawai);
router.put('/pegawai/update/:id', pegawaiController.updatePegawai);

router.get("/kepalamuseum", pegawaiController.getDataKepalaMuseum);
router.post("/kepalamuseum/ttd", upload.uploadttdKepalaMuseum.single("ttdKepalaMuseum"), pegawaiController.updateTTDKepalaMuseum);

module.exports = router;