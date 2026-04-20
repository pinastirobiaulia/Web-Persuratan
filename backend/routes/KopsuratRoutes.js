const express = require('express');
const router = express.Router();
const controller = require('../controller/KopsuratController');
const upload = require("../middleware/multer");

router.get('/kopsurat', controller.getAllKopSurat);
router.get('/kopsurat/:id', controller.getKopSuratById);
router.post('/tambahkopsurat', upload.uploadLogoKopSurat.single('logo'), controller.createKopSurat);
router.put('/kopsurat/:id', upload.uploadLogoKopSurat.single('logo'), controller.updateKopSurat);
router.delete('/kopsurat/:id', controller.deleteKopSurat);

module.exports = router;