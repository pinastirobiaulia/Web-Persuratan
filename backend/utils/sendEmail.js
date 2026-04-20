const nodemailer = require('nodemailer');

const sendEmail = async (options) => {

    try {
        if (!options.to) throw new Error("Alamat email penerima tidak ditentukan (to)");
        // 1. Buat transporter (layanan yang akan mengirim email seperti gmail, sendgrid)
        const transporter = nodemailer.createTransport({
            host: process.env.EMAIL_HOST,
            port: process.env.EMAIL_PORT,
            // Konfigurasi 'secure' tergantung pada port:
            // - true untuk port 465 (SMTPS), yang biasanya memerlukan SSL/TLS
            // - false untuk port 587 (STARTTLS) atau 25 (tanpa enkripsi)
            secure: process.env.EMAIL_PORT == 465,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
            // Tambahkan opsi TLS ini jika Anda mengalami masalah sertifikat di lingkungan pengembangan
            // HANYA gunakan ini di lingkungan pengembangan, di produksi pastikan sertifikat valid.
            tls: {
                rejectUnauthorized: false
            }
        });

        console.log(`[sendEmail] Mencoba mengirim email ke: ${options.to} melalui ${process.env.EMAIL_HOST}:${process.env.EMAIL_PORT}`);

        // 2. Definisikan opsi email (penerima, subjek, isi)
        const mailOptions = {
            from: `Admin persuratan <${process.env.EMAIL_USER}>`,
            to: options.to,
            subject: options.subject,
            text: options.text,
            // html: '<b>Hello world?</b>' // Anda juga bisa mengirim HTML
        };

        // 3. Kirim email
        const info = await transporter.sendMail(mailOptions);
        console.log(`[sendEmail] Email berhasil terkirim: ${info.response}`);

    } catch (error) {
        console.error('[sendEmail] Terjadi error saat mengirim email:', error);
        throw new Error('Gagal mengirim email.'); // Melempar error kembali agar ditangkap oleh controller
    }
};

module.exports = sendEmail;

