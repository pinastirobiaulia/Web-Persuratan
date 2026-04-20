const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const SuratMasuk = sequelize.define("SuratMasuk", {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },    
    nomorSurat: DataTypes.STRING,
    pengirim: DataTypes.STRING,
    perihal: DataTypes.STRING,
    tglSurat: DataTypes.DATEONLY,
    tglditerima: DataTypes.DATEONLY,
    status: {
        type: DataTypes.ENUM('Belum Dibaca', 'Sudah Dibaca', 'Didisposisi', 'Diajukan ke Kepala Museum', 'Diarsipkan'),
        defaultValue: 'Belum Dibaca',
    },
    sifat: DataTypes.STRING,
    catatan: DataTypes.STRING,
    filePDF: DataTypes.STRING,
    klasifikasiId: {
        type: DataTypes.INTEGER,
        references: {
            model: 'KlasifikasiSuratMasuk',
            key: 'id',
        },
      },
}, {
    tableName: "SuratMasuk",
    timestamps: false
});

module.exports = SuratMasuk;