const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const upload = require("../middleware/multer");
const penggunaController = require("../controller/UserController");


// // Hanya admin yang boleh melihat semua pengguna
router.get("/pengguna/all", authMiddleware, roleMiddleware("admin"), penggunaController.getAllPengguna);
// Tambah pengguna (misalnya saat admin buat akun baru)
router.post("/pengguna/tambah", authMiddleware, roleMiddleware("admin"), penggunaController.createPengguna);

// Mendapatkan daftar role untuk dropdown di frontend
router.get("/pengguna/roles", authMiddleware, penggunaController.getRoles);
router.get("/pengguna/admin-exists", penggunaController.checkIfAdminExists);

// Update pengguna tertentu (hanya admin)
router.put("/pengguna/update/:id", authMiddleware, roleMiddleware("admin"), penggunaController.updatePengguna);
// Hapus pengguna (hanya admin)
router.delete("/pengguna/delete/:id", authMiddleware, roleMiddleware("admin"), penggunaController.deletePengguna);

//edit pengguna semua role bisa
router.get('/pengguna/profile', authMiddleware, penggunaController.getProfile);

router.put('/profil/avatar', authMiddleware, upload.uploadAvatar.single('avatar'), penggunaController.updateAvatar);
router.get('/profil/hanyaavatar', authMiddleware, penggunaController.getAvatar);

router.put("/pengguna/ubahpassword", authMiddleware, penggunaController.ubahPassword);


module.exports = router;