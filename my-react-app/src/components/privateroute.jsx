import { Navigate } from 'react-router-dom';
import PropTypes from 'prop-types'; // ✅ Tambahkan ini

// Fungsi pengecekan autentikasi
const isAuthenticated = () => {
    return sessionStorage.getItem('isLoggedIn') === 'true';
};

// Komponen route privat
const PrivateRoute = ({ children }) => {
    return isAuthenticated() ? children : <Navigate to="/login" replace />;
};

// ✅ Tambahkan validasi props
PrivateRoute.propTypes = {
    children: PropTypes.node.isRequired,
};

export default PrivateRoute;
