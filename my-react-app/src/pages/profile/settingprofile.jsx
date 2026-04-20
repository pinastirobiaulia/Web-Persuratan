import { useState } from "react";

const Settings = () => {
    const [settings, setSettings] = useState({
        notifikasi: true,
        tema: "light",
    });

    const toggleNotifikasi = () => {
        setSettings((prev) => ({ ...prev, notifikasi: !prev.notifikasi }));
    };

    const toggleTema = () => {
        setSettings((prev) => ({
            ...prev,
            tema: prev.tema === "light" ? "dark" : "light",
        }));
    };

    return (
        <div className="p-8 bg-white rounded-xl shadow-lg max-w-md mx-auto mt-12">
            <h2 className="text-3xl font-extrabold text-center mb-8 text-gray-800">
                Pengaturan
            </h2>

            <div className="space-y-8">
                {/* Toggle Notifikasi */}
                <div className="flex items-center justify-between">
                    <span className="text-lg font-semibold text-gray-700">Notifikasi Email</span>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input
                            type="checkbox"
                            checked={settings.notifikasi}
                            onChange={toggleNotifikasi}
                            className="sr-only"
                        />
                        <div className="w-12 h-6 bg-gray-300 rounded-full peer peer-focus:ring-4 peer-focus:ring-blue-300 peer-checked:bg-blue-600 transition-colors"></div>
                        <div className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full shadow-md transform peer-checked:translate-x-6 transition-transform"></div>
                    </label>
                </div>

                {/* Toggle Tema */}
                <div className="flex items-center justify-between">
                    <span className="text-lg font-semibold text-gray-700">Tema Gelap / Terang</span>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input
                            type="checkbox"
                            checked={settings.tema === "dark"}
                            onChange={toggleTema}
                            className="sr-only"
                        />
                        <div className="w-12 h-6 bg-gray-300 rounded-full peer peer-focus:ring-4 peer-focus:ring-purple-300 peer-checked:bg-purple-600 transition-colors"></div>
                        <div className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full shadow-md transform peer-checked:translate-x-6 transition-transform"></div>
                    </label>
                </div>

                <p className="text-center text-gray-500 italic">
                    Tema saat ini:{" "}
                    <span className="font-semibold">
                        {settings.tema === "light" ? "Terang" : "Gelap"}
                    </span>
                </p>
            </div>
        </div>
    );
};

export default Settings;
