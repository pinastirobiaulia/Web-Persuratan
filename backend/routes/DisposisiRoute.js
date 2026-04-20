const express = require('express');
const authMiddleware = require('../middleware/authMiddleware'); // Import the default export
const roleMiddleware = require("../middleware/roleMiddleware"); // Import the role middleware
const {
    createDisposisi,
    getAllDisposisi,
    getDisposisiBySuratMasukId,
    getDisposisiByPegawaiId,
    updateDisposisiBySuratMasuk,
    deleteDisposisiBySuratMasukId,
    previewDisposisiPDF, 
    downloadDisposisiPDF,
    getDisposisiNotifikasi,
    tandaiDisposisiSudahDibaca,
    updateStatusDisposisi
} = require('../controller/DisposisiController');


const router = express.Router();

// Route to create a new disposisi (accessible by admin, kaurtatalaksana, carik)+
router.post('/disposisi', authMiddleware, roleMiddleware('admin', 'kepalamuseum'), createDisposisi);

//+
router.get('/alldisposisi', authMiddleware, roleMiddleware('admin', 'kepalamuseum'), getAllDisposisi);

// Endpoint untuk mendapatkan semua disposisi berdasarkan suratMasukId dipakai +
router.get('/bySurat/:suratMasukId', authMiddleware, getDisposisiBySuratMasukId);

// Route to get all disposisi for a specific SuratMasuk (accessible by all authenticated users)
router.get('/suratmasuk/:suratMasukId/disposisi', authMiddleware, getDisposisiBySuratMasukId);

// Route to update a disposisi (accessible by admin, kaurtatalaksana, carik)
router.put('/editdisposisi/:suratMasukId', authMiddleware, roleMiddleware('admin', 'kepalamuseum'), updateDisposisiBySuratMasuk);

router.delete('/disposisi/by-surat/:suratMasukId', authMiddleware, roleMiddleware('admin', 'kepalamuseum'), deleteDisposisiBySuratMasukId);

router.get('/disposisi/pegawai', authMiddleware, getDisposisiByPegawaiId);

router.get('/disposisi/preview/:suratMasukId', previewDisposisiPDF);

router.get('/disposisi/download/:suratMasukId', downloadDisposisiPDF);

router.get('/disposisi/notifikasi', authMiddleware, getDisposisiNotifikasi);
router.patch('/disposisi/notifikasi/:id/baca', authMiddleware, tandaiDisposisiSudahDibaca);

router.patch('/disposisi/:id/status', authMiddleware, updateStatusDisposisi);

module.exports = router;
