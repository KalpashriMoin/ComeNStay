import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Home from './pages/Home.jsx';
import ListingDetails from './pages/ListingDetails.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import MyBookings from './pages/MyBookings.jsx';
import Wishlist from './pages/Wishlist.jsx';
import HostDashboard from './pages/HostDashboard.jsx';
import ListingForm from './pages/ListingForm.jsx';

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/listings/:id" element={<ListingDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/trips" element={<ProtectedRoute><MyBookings /></ProtectedRoute>} />
          <Route path="/wishlist" element={<ProtectedRoute><Wishlist /></ProtectedRoute>} />
          <Route path="/host" element={<ProtectedRoute host><HostDashboard /></ProtectedRoute>} />
          <Route path="/host/new" element={<ProtectedRoute host><ListingForm /></ProtectedRoute>} />
          <Route path="/host/edit/:id" element={<ProtectedRoute host><ListingForm /></ProtectedRoute>} />
          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
