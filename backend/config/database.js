const { Sequelize } = require('sequelize');

const db = new Sequelize('persuratan', 'root', '', {
    host: 'localhost',
    dialect: 'mysql',
    logging: false, // optional agar query tidak terlalu banyak muncul di console
});

module.exports = db;