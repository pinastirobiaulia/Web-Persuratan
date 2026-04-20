import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';

import PrivateRoute from './components/privateroute';

import Login from './components/login';
import Layout from './components/layout';

import Beranda from './components/beranda';
import SuratMasuk from './pages/smasuk/suratmasuk';
import TambahSuratMasuk from './pages/smasuk/tmbhsuratmsk';
import DetailSuratMasuk from './pages/smasuk/dtlsuratmasuk';
import EditSuratMasuk from './pages/smasuk/editsuratmasuk';

import SuratKeluar from './pages/skeluar/suratkeluar';
import TambahSuratKeluar from './pages/skeluar/tmbhsuratkeluar';
import DetailSuratKeluar from './pages/skeluar/dtlsuratkeluar';
import EditSuratKeluar from './pages/skeluar/editsuratkeluar';

import TampilanKopSurat from './pages/pengaturan/tampilankopsurat';
import KopSuratForm from './pages/pengaturan/kopsurat';
import DetailKopSurat from './pages/pengaturan/dtlkopsurat';
import EditKopSurat from './pages/pengaturan/editkopsurat';
import KlasifikasiSuratMasuk from './pages/pengaturan/klasifikasisuratmasuk';
import TambahKlasifikasiSuratMasuk from './pages/pengaturan/tambahklasifikasimasuk';
import KlasifikasiSuratKeluar from './pages/pengaturan/klasifikasisuratkeluar';
import TambahKlasifikasiSuratKeluar from './pages/pengaturan/tambahklasifikasikeluar';

import AdminProfile from './pages/admin/profile';
import KelolaPengguna from './pages/admin/kelolapengguna';
import KelolaPegawai from './pages/pegawai/kelolapegawai';
import TambahPegawai from './pages/pegawai/tambahpegawai';
import UserProfile from './pages/profile/userprofile';
import EditProfile from './pages/profile/editprofile';
// import ChangePassword from './pages/profile/gantipassword';
import EditPegawai from './pages/pegawai/editpegawai';

import DisposisiSurat from './pages/smasuk/disposisi';
import TampilanDisposisi from './pages/smasuk/tampilandisposisi';
import DetailDisposisi from './pages/smasuk/detaildisposisi';
import EditDisposisiSurat from './pages/smasuk/editdisposisi';

import AgendaSuratMasuk from './pages/laporan/agendasuratmasuk';
import AgendaSuratKeluar from './pages/laporan/agendasuratkeluar';

import TambahPengguna from './pages/admin/tambahpengguna';
import ResetPassword from './components/resetpassword';
import HalamanKepalaMuseum from './pages/pengaturan/halamankepalamuseum';

const App = () => {
    useEffect(() => {
    const bc = new BroadcastChannel("logout_channel");

    bc.onmessage = (event) => {
      if (event.data?.type === "logout") {
        const myTabId = sessionStorage.getItem("tabId");
        if (event.data.tabId === myTabId) {
          sessionStorage.clear();
          window.location.href = "/login";
        }
      }
    };

    return () => bc.close();
  }, []);

  
  return (
    <Router>
      <Routes>
        <Route index element={<Navigate to="/login" replace />} />

        {/* Route login bebas diakses */}
        <Route path="/login" element={<Login />} />

        <Route path="/reset-password/:token" element={<ResetPassword />} />

        {/* Route private semua halaman utama */}
        <Route
          path="/"
          element={
            <PrivateRoute>
              <Layout />
            </PrivateRoute>
          }
        >
          
          <Route path="beranda" element={<Beranda />} />

          {/* Surat Masuk */}
          <Route path="suratmasuk" element={<SuratMasuk />} />
          <Route path="tsuratmasuk" element={<TambahSuratMasuk />} />
          <Route path="dtlsuratmasuk/:id" element={<DetailSuratMasuk />} />
          <Route path="suratmasuk/edit/:id" element={<EditSuratMasuk />} />
          <Route path="disposisi/:id" element={<DisposisiSurat />} />
          <Route path="tampilandisposisi" element={<TampilanDisposisi />} />
          <Route path="detaildisposisi/:suratMasukId" element={<DetailDisposisi />} />
          <Route path="/editdisposisi/:suratMasukId" element={<EditDisposisiSurat />} />


          {/* Surat Keluar */}
          <Route path="suratkeluar" element={<SuratKeluar />} />
          <Route path="tsuratkeluar" element={<TambahSuratKeluar />} />
          <Route path="dtlsuratkeluar/:id" element={<DetailSuratKeluar />} />
          <Route path="suratkeluar/edit/:id" element={<EditSuratKeluar />} />

          {/* Laporan */}
          <Route path="agendasuratmasuk" element={<AgendaSuratMasuk />} />
          <Route path="agendasuratkeluar" element={<AgendaSuratKeluar />} />

          {/* Pengaturan */}
          <Route path="tampilankopsurat" element={<TampilanKopSurat />} />
          <Route path="tambahkopsurat" element={<KopSuratForm />} />
          <Route path="detailkopsurat/:id" element={<DetailKopSurat />} />
          <Route path="editkopsurat/:id" element={<EditKopSurat />} />
          <Route path="klasifikasisuratmasuk" element={<KlasifikasiSuratMasuk />} />
          <Route path="tklasifikasimasuk" element={<TambahKlasifikasiSuratMasuk />} />
          <Route path="klasifikasisuratkeluar" element={<KlasifikasiSuratKeluar />} />
          <Route path="tklasifikasikeluar" element={<TambahKlasifikasiSuratKeluar />} />
          <Route path="halamankepalamuseum" element={<HalamanKepalaMuseum />} />

          {/* Admin */}
          <Route path="profile" element={<AdminProfile />} />
          <Route path="kelolapengguna" element={<KelolaPengguna />} />
          <Route path="tambahpengguna" element={<TambahPengguna />} />

          {/* Pegawai */}
          <Route path="kelolapegawai" element={<KelolaPegawai />} />
          <Route path="tambahpegawai" element={<TambahPegawai />} />
          <Route path="kelolapegawai/edit/:id" element={<EditPegawai />} />

          {/* Profile */}
          <Route path="userprofile" element={<UserProfile />} />
          <Route path="editprofile" element={<EditProfile />} />

        </Route>

        {/* Redirect semua path lain ke login */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
};

export default App;