import { Link } from "react-router-dom";

const MyProfile = () => {
    const user = {
        nama: "Dina Fitriani",
        email: "dina@example.com",
        jabatan: "Staff",
        role: "user",
        tanggalGabung: "2023-11-12",
        avatar: "/default-avatar.png", // Pastikan ada file ini di public/
    };

    return (
        <div className="p-6 bg-white rounded-md shadow-md">
            <h2 className="text-2xl font-bold text-center mb-6">Profil Saya</h2>

            {/* Foto Profil */}
            <div className="flex justify-center mb-6">
                <img
                    src={user.avatar}
                    alt="Foto Profil"
                    className="w-32 h-32 rounded-full border-4 border-gray-300 object-cover"
                />
            </div>

            {/* Info Dasar */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                    <label className="font-medium">Nama</label>
                    <p>{user.nama}</p>
                </div>
                <div>
                    <label className="font-medium">Email</label>
                    <p>{user.email}</p>
                </div>
                <div>
                    <label className="font-medium">Jabatan</label>
                    <p>{user.jabatan}</p>
                </div>
                <div>
                    <label className="font-medium">Peran</label>
                    <p className="text-green-600 font-semibold uppercase">{user.role}</p>
                </div>
                <div>
                    <label className="font-medium">Tanggal Bergabung</label>
                    <p>{new Date(user.tanggalGabung).toLocaleDateString()}</p>
                </div>
            </div>

            {/* Aksi User */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Link
                    to="/profile/edit"
                    className="bg-blue-600 text-white px-4 py-2 rounded text-center hover:bg-blue-700"
                >
                    Edit Profile
                </Link>
                <Link
                    to="/profile/password"
                    className="bg-yellow-500 text-white px-4 py-2 rounded text-center hover:bg-yellow-600"
                >
                    Ganti Password
                </Link>
                <Link
                    to="/profile/activity"
                    className="bg-gray-600 text-white px-4 py-2 rounded text-center hover:bg-gray-700"
                >
                    Aktivitas Saya
                </Link>
            </div>
        </div>
    );
};

export default MyProfile;
