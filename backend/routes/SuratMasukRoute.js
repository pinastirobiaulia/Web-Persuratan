const express = require("express");
const router = express.Router();
const SuratMasukController = require("../controller/SuratMasukController");
const upload = require("../middleware/multer");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

router.post("/suratmasuk/tambah", upload.uploadPDF.single("filePDF"), SuratMasukController.create);
router.get("/suratmasuk", authMiddleware, SuratMasukController.getAll);
router.get("/suratmasuk/:id", authMiddleware, SuratMasukController.getById);

router.patch('/catatan/:id', authMiddleware, SuratMasukController.updateCatatan);
router.put("/suratmasuk/:id", upload.uploadPDF.single("filePDF"), SuratMasukController.update);
router.delete("/suratmasuk/:id", SuratMasukController.delete);

// di suratMasukRoutes.js dipakai
router.patch('/:id/status', authMiddleware, SuratMasukController.updateStatus);

router.get("/suratmasuk/view/:id", SuratMasukController.viewPDF);
router.get("/suratmasuk/download/:id", SuratMasukController.downloadPDF);

router.patch('/suratmasuk/baca/:id', SuratMasukController.markAsRead);
router.patch('/suratmasuk/disposisi/:id', SuratMasukController.markAsDisposisi);

router.get("/suratmasuk/notifikasi", authMiddleware, SuratMasukController.getNotifikasiSuratMasuk);

module.exports = router;