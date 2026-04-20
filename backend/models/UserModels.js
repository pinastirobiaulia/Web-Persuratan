// models/Pengguna.js
const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");
const Pegawai = require("./PegawaiModels");

const Pengguna = sequelize.define("Pengguna", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false, 
    },
    resetPasswordToken: {
        type: DataTypes.STRING,
        allowNull: true
    },
    resetPasswordExpires: {
        type: DataTypes.DATE,
        allowNull: true
    },
    role: {
        type: DataTypes.ENUM("admin", "kepalamuseum", "staffkepala", "staff"),
        allowNull: false,
    },
    // role: {
    //     type: DataTypes.ENUM("admin", "kepalamuseum", "carik", "kaurtatalaksana", "kaur&kasi", "staff"),
    //     allowNull: false,
    // },
    
    pegawaiId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: Pegawai,
            key: "id",
        },
    },
    status: {
        type: DataTypes.ENUM("online", "offline"),
        allowNull: false,
        defaultValue: "offline"
    },   
    avatar: {
        type: DataTypes.STRING,
        allowNull: true,
    },     
}, {
    tableName: "Pengguna",
    timestamps: false,

    // validate: {
    //     pegawaiRequiredForNonAdmin() {
    //         if (this.role !== 'admin' && !this.pegawaiId) {
    //             throw new Error("Pegawai wajib diisi untuk role selain admin");
    //         }
    //         if (this.role === 'admin' && this.pegawaiId) {
    //             throw new Error("Admin tidak boleh memiliki pegawai");
    //         }
    //     }
    // }
    
});

// Relasi Pengguna ke Pegawai
Pengguna.belongsTo(Pegawai, { foreignKey: "pegawaiId" });

module.exports = Pengguna;