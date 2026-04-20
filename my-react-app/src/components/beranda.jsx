import { useState, useEffect } from "react";
import axios from "axios";

const Beranda = () => {
  const [statusSurat, setStatusSurat] = useState({});
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState(null); // simpan role pengguna
  const token = sessionStorage.getItem("token");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/stats", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        console.log("Statistik surat:", res.data);
        setStatusSurat(res.data.stats);
        setRole(res.data.role); // Simpan role ke state
      } catch (error) {
        console.error("Gagal mengambil statistik surat:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const cardData = [
    {
      key: "masukDiajukan",
      label: "Surat Masuk Diajukan",
      borderColor: "#93C5FD", // biru
      textColor: "#1D4ED8",
      icon: <i className="fas fa-envelope"></i>,
      emoji: "📥",
    },
    {
      key: "masukDisposisi",
      label: "Surat Masuk Disposisi",
      borderColor: "#BFDBFE", // blue-200
      textColor: "#1E40AF",   // blue-800
      emoji: "📤",
    },
    {
      key: "masukSelesai",
      label: "Disposisi Selesai",
      borderColor: "#BBF7D0", // green-200
      textColor: "#065F46",   // green-800
      emoji: "📨",
    },
    {
      key: "keluarDiajukan",
      label: "Surat Keluar Diajukan",
      borderColor: "#FED7AA", // orange-200
      textColor: "#9A3412",   // orange-800
      emoji: "🕒",
    },
    {
      key: "keluarRevisi",
      label: "Surat Keluar Revisi",
      borderColor: "#FECACA", // red-200
      textColor: "#991B1B",   // red-800
      emoji: "✏️",
    },
    {
      key: "keluarDisetujui",
      label: "Surat Keluar Disetujui",
      borderColor: "#BBF7D0", // green-100
      textColor: "#065F46",   // green-800
      emoji: "✅",
    },
  ];

  // Tampilkan hanya "Surat Masuk Disposisi" jika role staff
  // Tampilkan berdasarkan role
  const filteredCardData = (() => {
    if (role === "staff") {
      return cardData.filter((item) =>
        ["masukDisposisi", "masukSelesai"].includes(item.key)
      );
    }

    if (role === "kaur&kasi") {
      return cardData.filter((item) => item.key !== "masukDiajukan");
    }

    return cardData;
  })();


  if (loading || role === null) {
    return <p className="text-center text-gray-500">Memuat statistik...</p>;
  }

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold mb-8 text-center text-gray-800">Dashboard Surat</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCardData.map((item, idx) => (
          <div
            key={idx}
            className="relative bg-white rounded-xl shadow-md p-4 pl-6 flex justify-between items-center border-l-8"
            style={{
              borderLeftColor: item.borderColor,
            }}
          >
            <div>
              <p className="text-base font-semibold" style={{ color: item.textColor }}>
                {item.label}
              </p>
              <p className="text-xl font-bold mt-1" style={{ color: item.textColor }}>
                {statusSurat[item.key] ?? 0}
              </p>
            </div>
            <div className="text-3xl">
              {item.emoji}
            </div>
            </div>
        ))}

      </div>
    </div>
  );
};

export default Beranda;
