const { Op } = require("sequelize");
const SuratMasuk = require("../models/SuratMasukModels");
const SuratKeluar = require("../models/SuratKeluarModels");
const Disposisi = require("../models/disposisiModels");
const Pengguna = require("../models/UserModels");
const Pegawai = require("../models/PegawaiModels");

exports.getStats = async (req, res) => {
    const decodedUser = req.user;
    const stats = {};

    try {
        const pengguna = await Pengguna.findOne({
            where: { id: decodedUser.id },
            include: {
                model: Pegawai,
                attributes: ["id", "nama", "jabatan"]
            }
        });

        if (!pengguna || !pengguna.Pegawai) {
            return res.status(404).json({ message: "Data pengguna/pegawai tidak ditemukan" });
        }

        const role = pengguna.role;
        const pegawaiId = pengguna.Pegawai.id;

        if (["admin", "kepala"].includes(role)) {
            stats.masukDiajukan = await SuratMasuk.count({
                where: { status: "Diajukan ke Kepala Museum" }
            });

            stats.masukDisposisi = await Disposisi.count({
                where: {
                    status: {
                        [Op.or]: ["Belum Dibaca", "Sudah Dibaca"]
                    }
                }
            });

            stats.masukSelesai = await Disposisi.count({
                where: { status: "Selesai" }
            });

            stats.keluarRevisi = await SuratKeluar.count({
                where: { status: "Perlu Revisi" }
            });

            stats.keluarDiajukan = await SuratKeluar.count({
                where: {
                    status: { [Op.in]: ["Diajukan ke Kepala Museum", "Diajukan Ulang"] }
                }
            });

            stats.keluarDisetujui = await SuratKeluar.count({
                where: { status: "Disetujui Kepala Museum" }
            });

        } else if (["carik", "kaurtatalaksana"].includes(role)) {
            stats.masukDiajukan = await SuratMasuk.count({
                where: { status: "Diajukan ke Kepala Museum" }
            });

            stats.masukDisposisi = await Disposisi.count({
                where: {
                    pegawaiId,
                    status: {
                        [Op.or]: ["Belum Dibaca", "Sudah Dibaca"]
                    }
                }
            });

            stats.masukSelesai = await Disposisi.count({
                where: { 
                    status: "Selesai", pegawaiId 
                }
            });

            stats.keluarRevisi = await SuratKeluar.count({
                where: {
                    status: "Perlu Revisi",
                    createdBy: pegawaiId
                }
            });

            stats.keluarDiajukan = await SuratKeluar.count({
                where: {
                    status: { [Op.in]: ["Diajukan ke Kepala Museum", "Diajukan Ulang"] },
                    createdBy: pegawaiId
                }
            });

            stats.keluarDisetujui = await SuratKeluar.count({
                where: {
                    status: "Disetujui Kepala Museum",
                    createdBy: pegawaiId
                }
            });

        } else if (["kaur&kasi", "staff"].includes(role)) {
            stats.masukDisposisi = await Disposisi.count({
                where: {
                    pegawaiId,
                    status: {
                        [Op.or]: ["Belum Dibaca", "Sudah Dibaca"]
                    }
                }
            });

            stats.masukSelesai = await Disposisi.count({
                where: { 
                    pegawaiId,
                    status: "Selesai", pegawaiId 
                }
            });

            stats.keluarRevisi = await SuratKeluar.count({
                where: {
                    status: "Perlu Revisi",
                    createdBy: pegawaiId
                }
            });

            stats.keluarDiajukan = await SuratKeluar.count({
                where: {
                    status: { [Op.in]: ["Diajukan ke kepala Museum", "Diajukan Ulang"] },
                    createdBy: pegawaiId
                }
            });

            stats.keluarDisetujui = await SuratKeluar.count({
                where: {
                    status: "Disetujui Kepala Museum",
                    createdBy: pegawaiId
                }
            });
        }

        return res.json({
            stats,
            role,
        });

    } catch (error) {
        console.error("Gagal mengambil statistik:", error);
        return res.status(500).json({ message: "Gagal mengambil statistik" });
    }
};