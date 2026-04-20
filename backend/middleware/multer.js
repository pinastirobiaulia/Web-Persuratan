const multer = require("multer");
const path = require("path");

// === Storage Configs ===
const storageSurat = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/suratmasuk/");
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + file.originalname);
    }
});

const storageAvatar = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/avatar/");
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + file.originalname);
    }
});

const storageLogo = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/kopsurat/");
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + file.originalname);
    }
});

const storageSuratKeluar = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/suratkeluar/");
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + file.originalname);
    }
});

// === File Filters ===
const pdfFilter = (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext === ".pdf") {
        cb(null, true);
    } else {
        cb(new Error("Hanya file PDF yang diizinkan!"), false);
    }
};

const imageFilter = (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const allowed = [".jpg", ".jpeg", ".png"];
    if (allowed.includes(ext)) {
        cb(null, true);
    } else {
        cb(new Error("Hanya file gambar (jpg, jpeg, png) yang diizinkan!"), false);
    }
};

const storagettdKepalaMuseum = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/ttdkepalamuseum/");
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + file.originalname);
    }
});

// === Upload untuk gabungPDF (surat + lampiran) ===
const uploadGabungPDF = multer({
    storage: multer.diskStorage({
        destination: (req, file, cb) => {
            cb(null, "uploads/tmp/"); // simpan sementara di folder temp
        },
        filename: (req, file, cb) => {
            cb(null, Date.now() + "-" + file.originalname);
        }
    }),
    fileFilter: pdfFilter
});

// === Buat objek dengan upload yang dibutuhkan ===
const uploadHandlers = {
    uploadPDF: multer({ storage: storageSurat, fileFilter: pdfFilter }),
    uploadAvatar: multer({ storage: storageAvatar, fileFilter: imageFilter }),
    uploadLogoKopSurat: multer({ storage: storageLogo, fileFilter: imageFilter }),
    uploadSuratKeluar: multer({ storage: storageSuratKeluar, fileFilter: pdfFilter }),
    uploadttdKepalaMuseum: multer({ storage: storagettdKepalaMuseum, fileFilter: imageFilter }),
    uploadGabungPDF: uploadGabungPDF,
};

module.exports = uploadHandlers;