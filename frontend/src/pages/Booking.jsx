// Booking.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar.jsx';
import './book.css';

const Booking = ({ user, setUser }) => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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
        
        setBookings(processedBookings);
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
    <div className="booking-page">
      <Navbar user={user} handleLogout={handleLogout} />
      
      <div className="booking-container">
        {/* Page Header */}
        <div className="page-header">
          <h1>My Bookings</h1>
          <p>Your farmhouse reservations</p>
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
          <div className="bookings-grid-container">
            <div className="bookings-grid">
              {bookings.map(booking => (
                <div key={booking._id} className="booking-card">
                  {/* Booking Status Badge */}
                  <div className="booking-status-header">
                    <span className={`status status-${booking.status}`}>
                      {booking.status}
                    </span>
                  </div>

                  {/* Farmhouse Header */}
                  <div className="farmhouse-header">
                    <h4 className="farmhouse-name">{booking.farmhouse?.name || 'Farmhouse'}</h4>
                    <span className="rating">⭐ {booking.farmhouse?.rating || '4.8'}</span>
                  </div>
                  
                
                  <div className="farmhouse-location">
                    📍 {booking.farmhouse?.location || 'Location not specified'}
                  </div>
                  
               
                  {booking.farmhouse?.description && (
                    <div className="farmhouse-description">
                      {booking.farmhouse.description}
                    </div>
                  )}
                  
              
                  <div className="booking-dates-compact">
                    <div className="date-row">
                      <span className="date-label">Check-in:</span>
                      <span className="date-value">{formatDate(booking.checkIn)}</span>
                    </div>
                    <div className="date-row">
                      <span className="date-label">Check-out:</span>
                      <span className="date-value">{formatDate(booking.checkOut)}</span>
                    </div>
                    <div className="date-row">
                      <span className="date-label">Duration:</span>
                      <span className="date-value">{booking.totalDays} days</span>
                    </div>
                  </div>
                  
                
                  <div className="booking-info">
                    <div className="info-item">
                      <span className="info-icon">👥</span>
                      <span className="info-text">{booking.guests} guests</span>
                    </div>
                    <div className="info-item">
                      <span className="info-icon">🛏️</span>
                      <span className="info-text">{booking.farmhouse?.rooms || booking.rooms || 'N/A'} rooms</span>
                    </div>
                  </div>
                  
                
                  <div className="price-section">
                    <span className="price-label">Total Price:</span>
                    <span className="price-value">{formatPrice(booking.totalPrice)}</span>
                  </div>
            
                  <div className="user-info-compact">
                    <div className="user-detail">
                      <span className="user-label">Booked by:</span>
                      <span className="user-name">{user?.name || 'Not available'}</span>
                    </div>
                    {user?.phone && (
                      <div className="user-detail">
                        <span className="user-label">Phone:</span>
                        <span className="user-phone">{user.phone}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Booking;