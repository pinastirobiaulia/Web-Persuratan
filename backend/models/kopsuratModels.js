const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

//  allowNull: true tadinya allowNull: false diganti karena  allowNull: false digunakan untuk mewajibkan kirim data

const KopSurat = sequelize.define("KopSurat", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    namaPemerintahan: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    namaKecamatan: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    namaKalurahan: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    alamat: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
    posnotelp: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    email: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    website: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    logo: {
        type: DataTypes.STRING,
        allowNull: true,
    },
}, {
    tableName: "KopSurat",
    timestamps: false,
    indexes: [
        {
            unique: true,
            fields: ['namaPemerintahan', 'namaKalurahan']
        }
    ]
});

module.exports = KopSurat;
