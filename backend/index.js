const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const dotenv = require('dotenv');
dotenv.config();

const { sequelize } = require('./models');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/UserRoute');
const pegawaiRoutes = require('./routes/PegawaiRoute');

const KlasifikasiSuratMasukRoutes = require('./routes/KlasifikasiSuratMasukRoute');
const KlasifikasiSuratKeluarRoutes = require('./routes/KlasifikasiSuratKeluarRoute');
const SuratMasukRoutes = require('./routes/SuratMasukRoute');
const DisposisiRoutes = require('./routes/DisposisiRoute');
const KopsuratRoutes = require('./routes/KopsuratRoutes');
const SuratKeluarRoutes = require('./routes/SuratKeluarRoute');
const dashboardRoute = require('./routes/dashboardRoutes');

const testEmailRoute = require('./routes/testEmailRoute');
const buatAdminDefault = require('./utils/initAdmin');

const { setSocketIO } = require('./socket');

const app = express();
const PORT = process.env.PORT || 5000;

// server HTTP untuk Socket.IO
const server = http.createServer(app);

// instance io
const io = new Server(server, {
    cors: {
        origin: 'http://localhost:5173',
        methods: ['GET', 'POST', 'PUT', 'DELETE'],
        credentials: true
    }
});

setSocketIO(io);

io.on('connection', (socket) => {
    console.log(`Client connected: ${socket.id}`);

    // disconnect handler
    socket.on('disconnect', () => {
        console.log(`Client disconnected: ${socket.id}`);
    });
});

// Middleware
app.use(cors({
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    credentials: true
}));

const path = require("path");
app.use("/uploads", express.static(path.join(__dirname, "uploads")));


app.use(express.json());
app.use("/api", authRoutes);
app.use("/api", userRoutes);
app.use("/api", pegawaiRoutes);
app.use("/api", KlasifikasiSuratMasukRoutes);
app.use("/api", KlasifikasiSuratKeluarRoutes);
app.use("/api", SuratMasukRoutes);
app.use("/api", DisposisiRoutes);
app.use("/api", KopsuratRoutes);
app.use("/api", SuratKeluarRoutes);
app.use("/api", dashboardRoute);

app.use('/api', testEmailRoute);

// Handle koneksi socket
const onlineUsers = new Map();

// sequelize.sync()  // tanpa { alter: true }
// sequelize.sync({ alter: false }) 
//     .then(() => {
//         console.log("Database synced");
//         server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
//     })
//     .catch((error) => {
//         console.error("Failed to sync database:", error);
//     });

sequelize.sync({ alter: false })
    .then(async () => {
        console.log("Database synced");

        // Buat admin default jika belum ada
        await buatAdminDefault();

        server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    })
    .catch((error) => {
        console.error("Failed to sync database:", error);
    });
