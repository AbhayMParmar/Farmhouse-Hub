// Booking.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import './book.css';

const Booking = ({ user, setUser }) => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);

  const handleLogout = async () => {
    try {
      await axios.post('/api/user/logout', {}, { withCredentials: true });
      setUser(null);
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const response = await axios.get('/api/booking/my-bookings', {
          withCredentials: true
        });
        console.log('Bookings data:', response.data);
        
        // Process bookings data
        const processedBookings = (response.data.bookings || []).map(booking => {
          if (!booking.farmhouse) {
            booking.farmhouse = {};
          }
          return {
            ...booking,
            farmhouse: {
              ...booking.farmhouse
            }
          };
        });
        
        // Remove duplicates to show only one card per farmhouse
        const uniqueBookings = processedBookings.filter((booking, index, self) => 
          index === self.findIndex((b) => b.farmhouse?._id === booking.farmhouse?._id)
        );
        
        setBookings(uniqueBookings);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching bookings:', err);
        setError('Failed to load your bookings');
        setLoading(false);
      }
    };

    if (user) {
      fetchBookings();
    }
  }, [user]);

  // Format date function
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  // Fixed image URL function
  const getImageUrl = (imagePath) => {
    if (!imagePath) return 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80';
    const normalized = imagePath.replace(/\\/g, '/');
    if (normalized.startsWith('http')) return normalized;
    // Use relative path for deployment compatibility
    return `/${normalized.startsWith('/') ? normalized.substring(1) : normalized}`;
  };

  // Format price function
  const formatPrice = (price) => {
    return `₹${price.toLocaleString('en-IN')}`;
  };

  if (loading) {
    return (
      <div className="booking-page">
        <Navbar user={user} handleLogout={handleLogout} />
        <div className="booking-container">
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading your bookings...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="booking-page">
        <Navbar user={user} handleLogout={handleLogout} />
        <div className="booking-container">
          <div className="error-container">
            <p>{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-page" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar user={user} handleLogout={handleLogout} />
      
      <div className="booking-container" style={{ flex: 1 }}>
        {/* Simple Left Aligned Page Header with Background Design */}
        <div className="page-header" style={{ marginBottom: '25px', textAlign: 'left', padding: '15px 25px', background: 'linear-gradient(90deg, #f8fafc 0%, #ffffff 100%)', borderLeft: '4px solid #3b82f6', borderRadius: '8px', boxShadow: '0 2px 10px rgba(0,0,0,0.02)' }}>
          <h1 style={{ margin: 0, color: '#0f172a', fontSize: '2.2rem', fontWeight: '800', letterSpacing: '-0.5px' }}>
            My Bookings
          </h1>
        </div>

        {bookings.length === 0 ? (
          <div className="no-bookings">
            <div className="no-bookings-icon">📋</div>
            <h3>No Bookings Yet</h3>
            <p>You haven't made any bookings yet. Explore our farmhouses and book your perfect getaway!</p>
            <button 
              className="explore-btn"
              onClick={() => navigate('/dashboard')}
            >
              Explore Farmhouses
            </button>
          </div>
        ) : (
          <div className="bookings-grid-container" style={{ maxHeight: '460px', overflowY: 'auto', paddingRight: '15px' }}>
            <div className="bookings-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '25px', padding: '10px 0' }}>
              {bookings.map(booking => (
                <div 
                  key={booking._id} 
                  className="booking-card property-card" 
                  onClick={() => setSelectedBooking(booking)}
                  style={{ cursor: 'pointer', overflow: 'hidden', borderRadius: '15px', background: '#fff', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', transition: 'transform 0.3s' }}
                >
                  <div 
                    className="farmhouse-image" 
                    style={{ 
                      height: '200px',
                      backgroundImage: `url(${getImageUrl(booking.farmhouse?.image)})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      position: 'relative'
                    }}
                  >
                    <div className="farmhouse-overlay">
                      <button className="quick-view-btn">View Details</button>
                    </div>
                    <span className={`status status-${booking.status}`} style={{ position: 'absolute', top: '15px', right: '15px', padding: '5px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold', background: booking.status === 'confirmed' ? '#10b981' : booking.status === 'cancelled' ? '#ef4444' : '#f59e0b', color: '#fff' }}>
                      {booking.status.toUpperCase()}
                    </span>
                  </div>

                  <div className="farmhouse-details" style={{ padding: '20px' }}>
                    <h3 className="farmhouse-name" style={{ margin: '0 0 10px 0', fontSize: '1.2rem', color: '#1e293b' }}>
                      {booking.farmhouse?.name || 'Farmhouse'}
                    </h3>
                    <p className="farmhouse-location" style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '15px' }}>
                      <span className="location-icon">📍</span> {booking.farmhouse?.location || 'Location not specified'}
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #e2e8f0', paddingTop: '15px', marginTop: '10px' }}>
                      <div style={{ fontSize: '0.85rem', color: '#475569' }}>
                        <div><strong>In:</strong> {formatDate(booking.checkIn)}</div>
                        <div><strong>Out:</strong> {formatDate(booking.checkOut)}</div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Total</div>
                        <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#3b82f6' }}>{formatPrice(booking.totalPrice)}</div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      
      <Footer />

    {/* Booking Details Modal */}
      {selectedBooking && (
        <div className="modal-overlay" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', zIndex: 1100, position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.6)' }} onClick={() => setSelectedBooking(null)}>
          <div className="modal-content" style={{ width: '100%', maxWidth: '600px', maxHeight: '90vh', display: 'flex', flexDirection: 'column', background: '#fff', borderRadius: '24px', position: 'relative', boxShadow: '0 20px 40px rgba(0,0,0,0.2)', overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
            <button className="close-btn" onClick={() => setSelectedBooking(null)} style={{ position: 'absolute', top: '15px', right: '15px', width: '32px', height: '32px', borderRadius: '50%', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', fontSize: '1.1rem', cursor: 'pointer', color: '#64748b', transition: 'all 0.2s', zIndex: 10 }} onMouseOver={e => {e.currentTarget.style.background = '#e2e8f0'; e.currentTarget.style.color = '#0f172a';}} onMouseOut={e => {e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.color = '#64748b';}}>
              <i className="fas fa-times"></i>
            </button>
            
            <div className="modal-scrollable-body" style={{ padding: '35px', overflowY: 'auto', flex: 1 }}>
              <h2 style={{ margin: '0 0 25px 0', color: '#0f172a', fontSize: '1.8rem', fontWeight: '800', paddingRight: '20px' }}>Booking Details</h2>
            
            <div style={{ display: 'flex', gap: '20px', marginBottom: '30px', flexWrap: 'wrap', alignItems: 'center' }}>
              <img src={getImageUrl(selectedBooking.farmhouse?.image)} alt={selectedBooking.farmhouse?.name} style={{ width: '160px', height: '120px', objectFit: 'cover', borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }} />
              <div>
                <h3 style={{ margin: '0 0 8px 0', fontSize: '1.5rem', color: '#1e293b' }}>{selectedBooking.farmhouse?.name}</h3>
                <p style={{ color: '#64748b', margin: '0 0 12px 0', fontSize: '0.95rem' }}><i className="fas fa-map-marker-alt" style={{ color: '#3b82f6', marginRight: '5px' }}></i> {selectedBooking.farmhouse?.location}</p>
                <span style={{ padding: '6px 14px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 'bold', background: selectedBooking.status === 'confirmed' ? '#10b981' : selectedBooking.status === 'cancelled' ? '#ef4444' : '#f59e0b', color: '#fff', display: 'inline-block' }}>
                  {selectedBooking.status.toUpperCase()}
                </span>
              </div>
            </div>

            <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', marginBottom: '20px' }}>
              <h4 style={{ margin: '0 0 15px 0', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>Reservation Info</h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div>
                  <p style={{ margin: 0, color: '#64748b', fontSize: '0.85rem' }}>Check-in</p>
                  <p style={{ margin: '5px 0 0 0', fontWeight: '600' }}>{formatDate(selectedBooking.checkIn)}</p>
                </div>
                <div>
                  <p style={{ margin: 0, color: '#64748b', fontSize: '0.85rem' }}>Check-out</p>
                  <p style={{ margin: '5px 0 0 0', fontWeight: '600' }}>{formatDate(selectedBooking.checkOut)}</p>
                </div>
                <div>
                  <p style={{ margin: 0, color: '#64748b', fontSize: '0.85rem' }}>Duration</p>
                  <p style={{ margin: '5px 0 0 0', fontWeight: '600' }}>{selectedBooking.totalDays} Nights</p>
                </div>
                <div>
                  <p style={{ margin: 0, color: '#64748b', fontSize: '0.85rem' }}>Guests</p>
                  <p style={{ margin: '5px 0 0 0', fontWeight: '600' }}>{selectedBooking.guests} People</p>
                </div>
              </div>
            </div>

            <div style={{ background: '#f0fdf4', padding: '20px', borderRadius: '12px', border: '1px solid #bbf7d0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#166534' }}>Total Amount Paid</span>
                <span style={{ fontSize: '1.4rem', fontWeight: '900', color: '#16a34a' }}>{formatPrice(selectedBooking.totalPrice)}</span>
              </div>
            </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Booking;