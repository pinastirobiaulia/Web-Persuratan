const express = require('express');
const router = express.Router();
const suratKeluarController = require('../controller/SuratKeluarController');
const upload = require('../middleware/multer'); // multer middleware
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

//buat surat keluar
router.post('/suratkeluar/tambah', authMiddleware, upload.uploadSuratKeluar.single('filePDF'), suratKeluarController.createSuratKeluar);

//tampilkan semua surat keluar
router.get('/suratkeluar', authMiddleware, suratKeluarController.getAllSuratKeluar);

//approvesuratkeluar
router.patch('/suratkeluar/approve/:id', authMiddleware, roleMiddleware('kepalamuseum'), suratKeluarController.approveSuratKeluar);

//get surat keluar berdasarkan id
router.get('/suratkeluar/:id', authMiddleware, suratKeluarController.getSuratKeluarById);

//update surat keluar
router.put('/suratkeluar/update/:id', authMiddleware, upload.uploadSuratKeluar.single('filePDF'), suratKeluarController.updateSuratKeluar);

//hapus surat keluar
router.delete('/suratkeluar/delete/:id', suratKeluarController.deleteSuratKeluar);

// generate nomor surat
router.post('/generatenomor', authMiddleware, suratKeluarController.generateNomorSurat);

// Endpoint untuk melihat dan download file PDF
router.get('/viewpdf/:id', suratKeluarController.viewSuratPDF);
router.get('/downloadpdf/:id', suratKeluarController.downloadSuratPDF);

// Gabungkan fileSurat + fileLampiran jadi satu PDF
router.post('/suratkeluar/gabung', authMiddleware, upload.uploadGabungPDF.fields([{ name: 'filePDF', maxCount: 1 }, { name: 'fileLampiran', maxCount: 5 }]), suratKeluarController.gabungPDF);

router.get("/suratkeluar/notifikasikepalamuseum", authMiddleware, suratKeluarController.getNotifikasiSuratKeluarKepalaMuseum);
router.get("/suratkeluar/notifikasirevisi", authMiddleware, suratKeluarController.getNotifikasiSuratKeluarRevisi);


module.exports = router;