const sequelize = require('../config/database');

const Pegawai = require('./PegawaiModels');
const User = require('./UserModels');
const Disposisi = require('./disposisiModels');

const KlasifikasiSuratMasuk = require('./KlasifikasiSuratMasukModels');
const SuratMasuk = require('./SuratMasukModels');

const KlasifikasiSuratKeluar = require('./KlasifikasiSuratKeluarModels');
const SuratKeluar = require('./SuratKeluarModels');

const KopSurat = require('./kopsuratModels');

//relasi pegawai-user
User.belongsTo(Pegawai, { foreignKey: 'pegawaiId' });
Pegawai.hasOne(User, { foreignKey: 'pegawaiId' });

KlasifikasiSuratMasuk.hasMany(SuratMasuk, { foreignKey: 'klasifikasiId' });
SuratMasuk.belongsTo(KlasifikasiSuratMasuk, { foreignKey: 'klasifikasiId' });

// Relasi untuk Disposisi
// SuratMasuk -> Disposisi (Satu Surat Masuk bisa punya banyak Disposisi)
SuratMasuk.hasMany(Disposisi, { foreignKey: 'suratMasukId', onDelete: 'CASCADE' });
Disposisi.belongsTo(SuratMasuk, { foreignKey: 'suratMasukId', as: 'SuratMasuk' });

// Pegawai -> Disposisi (Satu Pegawai bisa ditugaskan untuk banyak Disposisi)
Pegawai.hasMany(Disposisi, { foreignKey: 'pegawaiId' });
Disposisi.belongsTo(Pegawai, { foreignKey: 'pegawaiId', as: 'pegawai' });

// Relasi Klasifikasi Surat Keluar
KlasifikasiSuratKeluar.hasMany(SuratKeluar, { foreignKey: 'klasifikasiId' });
SuratKeluar.belongsTo(KlasifikasiSuratKeluar, { foreignKey: 'klasifikasiId', as: 'klasifikasi' });

// SuratKeluar → Pegawai
SuratKeluar.belongsTo(Pegawai, { as: 'dibuatOleh', foreignKey: 'createdBy' });
SuratKeluar.belongsTo(Pegawai, { as: 'diupdateOleh', foreignKey: 'updatedBy' });

KopSurat.hasMany(SuratKeluar, { foreignKey: 'kopSuratId' });
SuratKeluar.belongsTo(KopSurat, { foreignKey: 'kopSuratId', as: 'kopSurat' });

module.exports = {
    sequelize,
    Pegawai,
    User,
    KlasifikasiSuratMasuk,
    SuratMasuk,
    Disposisi,
    KlasifikasiSuratKeluar,
    SuratKeluar
};
