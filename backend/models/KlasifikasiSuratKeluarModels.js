const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const KlasifikasiSuratKeluar = sequelize.define("KlasifikasiSuratKeluar", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    kodeklasifikasi: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true, // supaya tidak ada kode yang sama
    },
    namaklasifikasi: {
        type: DataTypes.STRING,
        allowNull: false,
    },
}, {
    tableName: "KlasifikasiSuratKeluar",
    timestamps: false,
});

module.exports = KlasifikasiSuratKeluar;