const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");
const SuratMasuk = require("./SuratMasukModels");
const Pegawai = require("./PegawaiModels");

const Disposisi = sequelize.define("Disposisi", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    isi: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    tindakandisposisi: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    tanggal: {
        type: DataTypes.DATEONLY,
        allowNull: false,
    },
    status: {
        type: DataTypes.ENUM("Belum Dibaca", "Sudah Dibaca", "Selesai"),
        defaultValue: "Belum Dibaca"
    },      
    pegawaiId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Pegawai,
            key: "id"
        }
    },
    suratMasukId: {
        type: DataTypes.INTEGER,
        references: {
            model: SuratMasuk, // Reference the SuratMasuk model
            key: "id",
        },
    }
}, {
    tableName: "Disposisi", // Correct table name
    timestamps: false, // Disable timestamps
    createdAt: false, updatedAt: false // Ensure timestamps are not added
});

module.exports = Disposisi;
