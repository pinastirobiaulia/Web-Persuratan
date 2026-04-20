const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const SuratKeluar = sequelize.define("SuratKeluar", {
    nomorSurat: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },      
    lampiran: {
        type: DataTypes.STRING
    },
    penerima: {
        type: DataTypes.STRING,
        allowNull: false
    },
    perihal: {
        type: DataTypes.STRING,
        allowNull: false
    },
    tglDibuat: {
        type: DataTypes.DATEONLY
    },
    tglSurat: {
        type: DataTypes.DATEONLY
    },
    status: {
        type: DataTypes.ENUM("Diajukan ke Kepala Museum", "Disetujui Kepala Museum", "Perlu Revisi", "Diajukan Ulang"),
        defaultValue: "Diajukan ke Kepala Museum"
    },
    sifat: {
        type: DataTypes.STRING
    },
    filePDF: {
        type: DataTypes.STRING
    },
    isiSurat: {
        type: DataTypes.TEXT('long')  // untuk menyimpan konten Quill/HTML
    },
    catatan: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    klasifikasiId: {
        type: DataTypes.INTEGER,
        references: {
            model: "KlasifikasiSuratKeluar",
            key: "id"
        }
    },
    createdBy: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'Pegawai',
            key: 'id'
        }
    },
    updatedBy: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'Pegawai',
            key: 'id'
        }
      },
      kopSuratId: {
        type: DataTypes.INTEGER,
        references: {
            model: 'kopsurat', // atau nama tabel sesuai yang digunakan
            key: 'id'
        }
    },
}, {
    tableName: "suratkeluar",
    timestamps: true
});

module.exports = SuratKeluar;