const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Pegawai = sequelize.define("Pegawai", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    nama: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    nip: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
    },
    jabatan: {
        type: DataTypes.STRING,
    },
    email: {
        type: DataTypes.STRING,
    },
    notelp: {
        type: DataTypes.STRING,
    },
    ttdkepalamuseum: {
        type: DataTypes.STRING,
    },
}, {
    tableName: "pegawai",
    timestamps: false,
});

module.exports = Pegawai;