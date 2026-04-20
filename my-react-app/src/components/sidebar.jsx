import { useState, useEffect, useRef } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { NavLink, useLocation } from "react-router-dom";
import axios from "axios";
import menuic from "../assets/icon/menu.png";
import logo from "../assets/logo/logoMU-removebg-preview.png";
import berandaIcon from "../assets/icon/home.svg";
import berandaIconActive from "../assets/icon/homeactive.svg";
import disposisiIcon from "../assets/icon/disposisi.svg";
import disposisiIconActive from "../assets/icon/disposisiactive.svg"; 
import persuratanIcon from "../assets/icon/persuratan.svg";
import persuratanIconActive from "../assets/icon/persuratanactive.svg"; 
import submenuIcon from "../assets/icon/submenu.svg";
import submenuIconActive from "../assets/icon/submenuactive.svg";
import settingIcon from "../assets/icon/setting.svg";
import settingIconActive from "../assets/icon/settingactive.svg"; 
import laporanIcon from "../assets/icon/laporan.svg";
import laporanIconActive from "../assets/icon/laporanactive.svg"; 
import notifIcon from "../assets/icon/notifikasi.svg";

const Sidebar = () => {
    const location = useLocation();
    const [asideOpen, setAsideOpen] = useState(true);
    const [profileOpen, setProfileOpen] = useState(false);
    const [showPersuratanSubmenu, setShowPersuratanSubmenu] = useState(false);
    const [showPengaturanSubmenu, setShowPengaturanSubmenu] = useState(false);
    const [showLaporanSubmenu, setShowLaporanSubmenu] = useState(false);
    const [role, setRole] = useState(null);

    const navigate = useNavigate();

    const [notifCount, setNotifCount] = useState(0);
    const [showNotifDropdown, setShowNotifDropdown] = useState(false);
    const notifDropdownRef = useRef(null);
    // const notifCount = notifications.length;


    const handleLogout = async (e) => {
        e.preventDefault();

        try {
            const token = sessionStorage .getItem('token'); // ambil token kalau ada
            if (!token) return;
            const res = await axios.post("http://localhost:5000/api/logout", {}, {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
            });
            if (res.status === 200) {
                sessionStorage.removeItem("isLoggedIn");
                sessionStorage.removeItem("token");
                navigate("/login");
            } else {
                alert("Logout gagal, coba lagi.");
            }
        } catch (error) {
            console.error("Logout error:", error);
            alert("Terjadi kesalahan saat logout.");
        }
    };
      
    const profileDropdownRef = useRef(null);

    const toggleSidebar = () => {
        setAsideOpen(!asideOpen);
    };

    const toggleProfile = () => {
        setProfileOpen(!profileOpen);
    };

    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
        const fetchNotif = async () => {
            try {
                const token = sessionStorage.getItem("token");
                if (!token) return;

                const res = await axios.get("http://localhost:5000/api/disposisi/notifikasi", {
                    headers: { Authorization: `Bearer ${token}` },
                });

                setNotifCount(res.data.count);
                setNotifications(res.data.notifications || []);
            } catch (err) {
                console.error("Gagal memuat notifikasi disposisi:", err);
            }
        };

        fetchNotif();
    }, []);
    
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                notifDropdownRef.current &&
                !notifDropdownRef.current.contains(event.target)
            ) {
                setShowNotifDropdown(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);      

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) {
                setProfileOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const [user, setUser] = useState({
        nama: "",
        avatar: "/default-avatar.png", // default jika tidak ada
    });

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const token = sessionStorage.getItem("token");
                if (!token) return;

                const res = await axios.get("http://localhost:5000/api/profile", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                const data = res.data;
                setUser({
                    nama: data.nama,
                    avatar: data.avatar
                        ? `http://localhost:5000${data.avatar}`
                        : "/default-avatar.png",
                });
                setRole(data.role);

                    // 👇 Tambahkan log di sini
                    console.log("Role yang sedang login:", data.role);
                    console.log("Data user yang sedang login:", data);
            } catch (error) {
                console.error("Error fetching profile:", error);
            }
        };

        fetchProfile();
        }, []);
    
    if (role === null) return null; // atau bisa loading spinner
    
    const handleNotificationClick = async (notifIndex, suratMasukId) => {
        const notif = notifications[notifIndex];
        const token = sessionStorage.getItem("token");

        try {
            // Panggil endpoint untuk menandai disposisi sebagai dibaca
            await axios.patch(
                `http://localhost:5000/api/disposisi/notifikasi/${notif.id}/baca`,
                {},
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );
        } catch (err) {
            console.error("Gagal menandai notifikasi sebagai dibaca:", err);
        }

        // Navigasi ke halaman detail
        navigate(`/detaildisposisi/${suratMasukId}`);

        // Update frontend state
        const newNotifications = [...notifications];
        newNotifications.splice(notifIndex, 1);
        setNotifications(newNotifications);
        setNotifCount(newNotifications.length);
        setShowNotifDropdown(false);
    };

    // cek apakah sedang di dalam route persuratan
    const isPersuratanActive = ["/suratmasuk", "/suratkeluar"].some(path =>
        location.pathname.startsWith(path)
    );

    const isPengaturanActive = ["/tampilankopsurat", "/klasifikasisuratmasuk", "/klasifikasisuratkeluar", "/kelolapegawai", "/halamankepalamuseum", "/kelolapengguna"].some(path =>
        location.pathname.startsWith(path)
    );

    const isLaporanActive = ["/agendasuratmasuk", "/agendasuratkeluar"].some(path =>
        location.pathname.startsWith(path)
    );

    return (
        <main className="min-h-screen w-full bg-gray-100 text-gray-700">
            {/* Header */}
            <header className="flex w-full items-center justify-between border-b-2 border-gray-200 bg-[#E0F4FE] p-2 fixed top-0 left-0 right-0 z-50" style={{ height: 56 }}>
                <div className="flex items-center space-x-2">
                    <button
                        type="button"
                        className="text-3xl"
                        onClick={toggleSidebar}
                    >
                        <img src={menuic} alt="Menuic" className="h-6 w-6 ml-4" />
                    </button>

                    <img src={logo} alt="Logo" className="h-12 w-auto ml-4" />

                    <span className="text-lg font-semibold bg-gradient-to-r from-sky-400 to-blue-500 bg-clip-text text-transparent tracking-normal drop-shadow-sm">
                        E-Surat Museum
                    </span>
                </div>


                <div>
                    <div className="flex items-center gap-4 mr-4">
                      {/* Ikon Notifikasi dengan Angka */}
                        <button
                            type="button"
                            className="relative h-8 w-8 flex items-center justify-center rounded-full hover:bg-gray-200"
                            onClick={() => setShowNotifDropdown(!showNotifDropdown)} 
                        >
                            <img src={notifIcon} alt="Notifikasi" className="h-5 w-5" />
                            {notifCount > 0 && (
                                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs min-w-[16px] h-[16px] flex items-center justify-center rounded-full">
                                    {notifCount}
                                </span>
                            )}
                        </button>


                        {/* Tombol Profil */}
                        <button
                            type="button"
                            onClick={toggleProfile}
                            className="h-9 w-9 overflow-hidden rounded-full"
                        >
                            <img
                                src={user.avatar}
                                alt="Profile"
                                className="object-cover w-full h-full"
                            />
                        </button>
                    </div>


                    {profileOpen && (
                        <div
                            ref={profileDropdownRef}
                            className="absolute right-2 mt-1 w-48 divide-y divide-gray-200 rounded-md border border-gray-200 bg-white shadow-md"
                            style={{ top: 56 }}
                        >
                            <div className="flex items-center space-x-2 p-2">
                                <img
                                    src={user.avatar}
                                    alt="Profile"
                                    className="h-9 w-9 rounded-full object-cover"
                                />
                                <div className="font-medium truncate">{user.nama}</div>

                            </div>

                            <div className="flex flex-col space-y-3 p-2">
                                <NavLink
                                    to="/profile"
                                    className="transition hover:text-blue-600"
                                >
                                    My Profile
                                </NavLink>
                                <NavLink
                                    to="/editprofile"
                                    className="transition hover:text-blue-600"
                                >
                                    Edit Profile
                                </NavLink>
                            </div>


                            <div className="p-2">
                                <button
                                    className="flex items-center space-x-2 transition hover:text-blue-600"
                                    onClick={handleLogout}
                                >
                                    <svg
                                        className="h-4 w-4"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                        xmlns="http://www.w3.org/2000/svg"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                                        />
                                    </svg>
                                    <div>Log Out</div>
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </header>

            {/* Container flex untuk sidebar + content */}
            <div className="flex pt-[56px]" style={{ height: `calc(100vh - 56px)` }}>
                {/* Sidebar */}
                {asideOpen && (
                    <aside
                        className={`
                bg-white p-2 border-r-2 border-gray-200 overflow-y-auto
                w-72
                fixed top-[56px] left-0 bottom-0 z-40
                transition-transform duration-300 ease-in-out
                ${asideOpen ? "translate-x-0" : "-translate-x-full"}
            `}
                        style={{ height: `calc(100vh - 56px)` }}
                    >
                        <NavLink to="/beranda">
                            {({ isActive }) => (
                                <div
                                    className={`flex items-center rounded-md px-2 py-3 transition-colors duration-200 
        ${isActive ? "bg-blue-100 text-blue-600 font-semibold" : "text-gray-700 hover:bg-gray-100 hover:text-blue-600"}`}
                                >
                                    <img
                                        src={isActive ? berandaIconActive : berandaIcon}
                                        alt="Beranda Icon"
                                        className="h-6 w-6"
                                    />
                                    <span className="ml-4">Dashboard</span>
                                </div>
                            )}
                        </NavLink>


                        <NavLink to="/tampilandisposisi">
                            {({ isActive }) => (
                                <div
                                    className={`flex items-center rounded-md px-2 py-3 transition-colors duration-200 
        ${isActive ? "bg-blue-100 text-blue-600 font-semibold" : "text-gray-700 hover:bg-gray-100 hover:text-blue-600"}`}
                                >
                                    <img
                                        src={isActive ? disposisiIconActive : disposisiIcon}
                                        alt="Disposisi Icon"
                                        className="h-6 w-6"
                                    />
                                    <span className="ml-4">Disposisi</span>
                                </div>
                            )}
                        </NavLink>


                        {/* Persuratan */}
                        {role !== "staff" && (
                            <div>
                                {/* Tombol utama Persuratan */}
                                <button
                                    onClick={() => setShowPersuratanSubmenu(!showPersuratanSubmenu)}
                                    className={`flex w-full items-center justify-between rounded-md px-2 py-3 transition-colors duration-200 
            ${isPersuratanActive
                                            ? "bg-blue-100 text-blue-600 font-semibold"
                                            : "text-gray-700 hover:bg-gray-100 hover:text-blue-600"
                                        }`}
                                >
                                    <div className="flex items-center">
                                        <img
                                            src={isPersuratanActive ? persuratanIconActive : persuratanIcon}
                                            alt="Persuratan Icon"
                                            className="h-6 w-6"
                                        />
                                        <span className="ml-4">Persuratan</span>
                                    </div>

                                    {/* Icon dropdown */}
                                    <svg
                                        className={`h-4 w-4 transform transition-transform duration-300 ${showPersuratanSubmenu ? "rotate-180" : "rotate-0"
                                            }`}
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        viewBox="0 0 24 24"
                                        xmlns="http://www.w3.org/2000/svg"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>

                                {/* Submenu */}
                                {showPersuratanSubmenu && (
                                    <div className="ml-4 space-y-1">
                                        {/* {["admin", "kepalamuseum", "carik", "kaurtatalaksana"].includes(role) && ( */}
                                        {["admin", "kepalamuseum", "staffkepala"].includes(role) && (
                                            <NavLink to="/suratmasuk">
                                                {({ isActive }) => (
                                                    <div
                                                        className={`flex items-center rounded-md px-2 py-2 text-sm ml-8 transition-colors duration-200
                      ${isActive
                                                                ? "bg-blue-100 text-blue-600 font-semibold"
                                                                : "text-gray-700 hover:bg-gray-100 hover:text-blue-600"
                                                            }`}
                                                    >
                                                        <img
                                                            src={isActive ? submenuIconActive : submenuIcon}
                                                            alt="Surat Masuk Icon"
                                                            className="h-4 w-4 mr-3"
                                                        />
                                                        <span>Surat Masuk</span>
                                                    </div>
                                                )}
                                            </NavLink>
                                        )}

                                        <NavLink to="/suratkeluar">
                                            {({ isActive }) => (
                                                <div
                                                    className={`flex items-center rounded-md px-2 py-2 text-sm ml-8 transition-colors duration-200
                    ${isActive
                                                            ? "bg-blue-100 text-blue-600 font-semibold"
                                                            : "text-gray-700 hover:bg-gray-100 hover:text-blue-600"
                                                        }`}
                                                >
                                                    <img
                                                        src={isActive ? submenuIconActive : submenuIcon}
                                                        alt="Surat Keluar Icon"
                                                        className="h-4 w-4 mr-3"
                                                    />
                                                    <span>Surat Keluar</span>
                                                </div>
                                            )}
                                        </NavLink>
                                    </div>
                                )}
                            </div>
                        )}
                    

                        {/* Pengaturan */}
                        {role === 'admin' && (
                        <div>
                            <button
                                onClick={() => setShowPengaturanSubmenu(!showPengaturanSubmenu)}
                                    className={`flex w-full items-center justify-between rounded-md px-2 py-3 transition-colors duration-200 ${isPengaturanActive
                                            ? "bg-blue-100 text-blue-600 font-semibold"
                                            : "text-gray-700 hover:bg-gray-100 hover:text-blue-600"
                                        }`}
                                >
                                <div className="flex items-center">
                                        <img
                                            src={isPengaturanActive ? settingIconActive : settingIcon}
                                            alt="Setting Icon"
                                            className="h-6 w-6"
                                        />
                                        <span className="ml-4">Pengaturan</span>
                                    </div>

                                {/* Icon panah dropdown */}
                                <svg
                                    className={`h-4 w-4 transition-transform duration-300 ${showPengaturanSubmenu ? "rotate-180" : "rotate-0"}`}
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    viewBox="0 0 24 24"
                                    xmlns="http://www.w3.org/2000/svg"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>

                                {showPengaturanSubmenu && (
                                <div className="ml-4 space-y-1">
                                        <NavLink to="/tampilankopsurat">
                                            {({ isActive }) => {
                                                const active =
                                                    isActive ||
                                                    location.pathname === "/tambahkopsurat"; // tambahkan manual path tambah

                                                return (
                                                    <div
                                                        className={`flex items-center rounded-md px-2 py-2 text-sm ml-8 transition-colors duration-200 ${active
                                                                ? "bg-blue-100 text-blue-600 font-semibold"
                                                                : "text-gray-700 hover:bg-gray-100 hover:text-blue-600"
                                                            }`}
                                                    >
                                                        <img
                                                            src={active ? submenuIconActive : submenuIcon}
                                                            alt="Kop Surat Icon"
                                                            className="h-4 w-4 mr-3"
                                                        />
                                                        <span>Kop Surat</span>
                                                    </div>
                                                );
                                            }}
                                        </NavLink>


                                    <NavLink to="/klasifikasisuratmasuk">
                                        {({ isActive }) => (
                                            <div
                                                className={`flex items-center rounded-md px-2 py-2 text-sm ml-8 transition-colors duration-200 ${isActive
                                                        ? "bg-blue-100 text-blue-600 font-semibold"
                                                        : "text-gray-700 hover:bg-gray-100 hover:text-blue-600"
                                                    }`}
                                            >
                                                <img
                                                    src={isActive ? submenuIconActive : submenuIcon}
                                                    alt="Klasifikasi Surat Masuk Icon"
                                                    className="h-4 w-4 mr-3"
                                                />
                                                <span>Klasifikasi Surat Masuk</span>
                                            </div>
                                        )}
                                    </NavLink>

                                    <NavLink to="/klasifikasisuratkeluar">
                                        {({ isActive }) => (
                                            <div
                                                className={`flex items-center rounded-md px-2 py-2 text-sm ml-8 transition-colors duration-200 ${isActive
                                                        ? "bg-blue-100 text-blue-600 font-semibold"
                                                        : "text-gray-700 hover:bg-gray-100 hover:text-blue-600"
                                                    }`}
                                            >
                                                <img
                                                    src={isActive ? submenuIconActive : submenuIcon}
                                                    alt="Klasifikasi Surat Keluar Icon"
                                                    className="h-4 w-4 mr-3"
                                                />
                                                <span>Klasifikasi Surat Keluar</span>
                                            </div>
                                        )}
                                    </NavLink>

                                    <NavLink to="/kelolapegawai">
                                        {({ isActive }) => (
                                            <div
                                                className={`flex items-center rounded-md px-2 py-2 text-sm ml-8 transition-colors duration-200 ${isActive
                                                        ? "bg-blue-100 text-blue-600 font-semibold"
                                                        : "text-gray-700 hover:bg-gray-100 hover:text-blue-600"
                                                    }`}
                                            >
                                                <img
                                                    src={isActive ? submenuIconActive : submenuIcon}
                                                    alt="Pegawai Icon"
                                                    className="h-4 w-4 mr-3"
                                                />
                                                <span>Data Pegawai</span>
                                            </div>
                                        )}
                                    </NavLink>

                                    <NavLink to="/halamankepalamuseum">
                                        {({ isActive }) => (
                                            <div
                                                className={`flex items-center rounded-md px-2 py-2 text-sm ml-8 transition-colors duration-200 ${isActive
                                                        ? "bg-blue-100 text-blue-600 font-semibold"
                                                        : "text-gray-700 hover:bg-gray-100 hover:text-blue-600"
                                                    }`}
                                            >
                                                <img
                                                    src={isActive ? submenuIconActive : submenuIcon}
                                                    alt="KepalaMuseum Icon"
                                                    className="h-4 w-4 mr-3"
                                                />
                                                <span>Kepala Museum</span>
                                            </div>
                                        )}
                                    </NavLink>

                                    <NavLink to="/kelolapengguna">
                                        {({ isActive }) => (
                                            <div
                                                className={`flex items-center rounded-md px-2 py-2 text-sm ml-8 transition-colors duration-200 ${isActive
                                                        ? "bg-blue-100 text-blue-600 font-semibold"
                                                        : "text-gray-700 hover:bg-gray-100 hover:text-blue-600"
                                                    }`}
                                            >
                                                <img
                                                    src={isActive ? submenuIconActive : submenuIcon}
                                                    alt="Kelola Pengguna Icon"
                                                    className="h-4 w-4 mr-3"
                                                />
                                                <span>Kelola Pengguna</span>
                                            </div>
                                        )}
                                    </NavLink>
                                </div>
    )}
                            </div>
                        )}

                        {/* Laporan */}
                        {/* {role === 'admin' && role === 'carik' && role === 'kepalamuseum' && role === 'kaurtatalaksana' && ( */}
                        {role !== 'kaur&kasi' && role !== 'staff' && (
                        <div>
                            <button
                                onClick={() => setShowLaporanSubmenu(!showLaporanSubmenu)}
                                    className={`flex w-full items-center justify-between rounded-md px-2 py-3 transition-colors duration-200 ${isLaporanActive
                                            ? "bg-blue-100 text-blue-600 font-semibold"
                                            : "text-gray-700 hover:bg-gray-100 hover:text-blue-600"
                                        }`}
                                >
                                <div className="flex items-center">
                                        <img
                                            src={isLaporanActive ? laporanIconActive : laporanIcon}
                                            alt="Laporan Icon"
                                            className="h-6 w-6"
                                        />
                                    <span className="ml-4">Laporan</span>
                                </div>

                                {/* Icon dropdown */}
                                <svg
                                    className={`h-4 w-4 transition-transform duration-300 ${showLaporanSubmenu ? "rotate-180" : "rotate-0"}`}
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    viewBox="0 0 24 24"
                                    xmlns="http://www.w3.org/2000/svg"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>

                                {/* Submenu Laporan */}
                                {showLaporanSubmenu && (
                                    <div className="ml-4 space-y-1">
                                        <NavLink to="/agendasuratmasuk">
                                            {({ isActive }) => (
                                                <div
                                                    className={`flex items-center rounded-md px-2 py-2 text-sm ml-8 transition-colors duration-200 ${isActive
                                                            ? "bg-blue-100 text-blue-600 font-semibold"
                                                            : "text-gray-700 hover:bg-gray-100 hover:text-blue-600"
                                                        }`}
                                                >
                                                    <img
                                                        src={isActive ? submenuIconActive : submenuIcon}
                                                        alt="Agenda Surat Masuk Icon"
                                                        className="h-4 w-4 mr-3"
                                                    />
                                                    <span>Agenda Surat Masuk</span>
                                                </div>
                                            )}
                                        </NavLink>

                                        <NavLink to="/agendasuratkeluar">
                                            {({ isActive }) => (
                                                <div
                                                    className={`flex items-center rounded-md px-2 py-2 text-sm ml-8 transition-colors duration-200 ${isActive
                                                            ? "bg-blue-100 text-blue-600 font-semibold"
                                                            : "text-gray-700 hover:bg-gray-100 hover:text-blue-600"
                                                        }`}
                                                >
                                                    <img
                                                        src={isActive ? submenuIconActive : submenuIcon}
                                                        alt="Agenda Surat Keluar Icon"
                                                        className="h-4 w-4 mr-3"
                                                    />
                                                    <span>Agenda Surat Keluar</span>
                                                </div>
                                            )}
                                        </NavLink>
                                    </div>
                                )}

                        </div>
                        )}

                        <a
                            href="#"
                            className="flex items-center space-x-1 rounded-md px-2 py-3 hover:bg-gray-100 hover:text-blue-600"
                            onClick={handleLogout}
                        >
                            <span className="text-2xl">
                                <i className="bx bx-user"></i>
                            </span>
                            <span>Logout</span>
                        </a>

                    </aside>
                )}

                {showNotifDropdown && (
                    <div 
                        ref={notifDropdownRef}
                        className="absolute right-0 mt-2 w-64 bg-white border border-gray-200 rounded-md shadow-lg z-50 max-h-80 overflow-y-auto">

                        {notifications.length > 0 ? (
                            notifications.map((notif, index) => (
                                <button
                                    key={index}
                                    onClick={() => handleNotificationClick(index, notif.suratMasukId)}
                                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 border-b"
                                >
                                    {notif.message}
                                </button>
                            ))
                        ) : (
                            <div className="px-4 py-2 text-sm text-gray-500 text-center">Tidak ada notifikasi</div>
                        )}

                    </div>
                )}

                {/* Konten utama */}
                {/* <section className="flex-1 p-4">
                    <Outlet />
                </section> */}

                {/* Konten utama */}
                <section
                    className="flex-1 p-4 overflow-auto"
                    style={{
                        marginLeft: asideOpen ? 288 : 0,
                        height: `calc(100vh - 56px)`,
                        boxSizing: "border-box",
                    }}
                >
                    <Outlet />
                </section>
                
            </div>
        </main>
    );
};

export default Sidebar;