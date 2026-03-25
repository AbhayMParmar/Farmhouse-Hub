import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import './BookedProperty.css';

const BookedProperty = ({ user, setUser }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch owner's farmhouse bookings
  useEffect(() => {
    const fetchOwnerBookings = async () => {
      try {
        setLoading(true);
        setError('');
        
        const response = await axios.get('/api/booking/owner-bookings', {
          withCredentials: true
        });
        
        if (response.data.success) {
          setBookings(response.data.bookings || []);
        } else {
          setError(response.data.message || 'Failed to load booking details');
        }
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching owner bookings:', err);
        setError('Failed to load booking details. Please try again.');
        setLoading(false);
      }
    };

    if (user && user._id && user.role === 'owner') {
      fetchOwnerBookings();
    } else {
      setError('Access denied. Please login as owner.');
      setLoading(false);
    }
  }, [user, navigate]);

  const handleLogout = async () => {
    try {
      await axios.post('/api/user/logout', {}, { withCredentials: true });
      setUser(null);
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  // Format price function
  const formatPrice = (price) => {
    return `₹${price?.toLocaleString() || '0'}`;
  };

  // Format date function
  const formatDate = (dateString) => {
    if (!dateString) return 'Not specified';
    try {
      const options = { year: 'numeric', month: 'short', day: 'numeric' };
      return new Date(dateString).toLocaleDateString('en-US', options);
    } catch (error) {
      return 'Invalid Date';
    }
  };

  // Format datetime function
  const formatDateTime = (dateString) => {
    if (!dateString) return 'Not specified';
    try {
      const options = { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      };
      return new Date(dateString).toLocaleDateString('en-US', options);
    } catch (error) {
      return 'Invalid Date';
    }
  };

  // Calculate total amount
  const calculateTotalAmount = (booking) => {
    if (booking.totalPrice) {
      return booking.totalPrice;
    }
    
    const pricePerDay = booking.farmhouse?.price || 0;
    const startDate = new Date(booking.checkIn);
    const endDate = new Date(booking.checkOut);
    
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      return 0;
    }
    
    const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
    return Math.max(1, days) * pricePerDay;
  };

  const getStatusClass = (status) => {
    switch (status?.toLowerCase()) {
      case 'confirmed':
        return 'status-confirmed';
      case 'pending':
        return 'status-pending';
      case 'cancelled':
        return 'status-cancelled';
      case 'completed':
        return 'status-completed';
      default:
        return 'status-pending';
    }
  };

  if (loading) {
    return (
      <div className="booked-property-page">
        <Navbar user={user} handleLogout={handleLogout} currentPath={location.pathname} />
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading booking details...</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="booked-property-page">
      <Navbar user={user} handleLogout={handleLogout} currentPath={location.pathname} />

      <div className="bookings-container">
        <div className="bookings-header">
          <h1 className="bookings-title">Your Bookings</h1>
          <p className="bookings-subtitle">Manage all bookings for your farmhouses</p>
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {/* UPDATED: Bookings Grid Layout */}
        <div className="bookings-content">
          {bookings.length === 0 ? (
            <div className="no-bookings">
              <h3>No Bookings Yet</h3>
              <p>You don't have any bookings for your farmhouses at the moment.</p>
              <p>When customers book your properties, they will appear here.</p>
            </div>
          ) : (
            <div className="bookings-grid-container">
              {/* UPDATED: Using 3-column grid layout */}
              <div className="bookings-grid">
                {bookings.map(booking => (
                  <div key={booking._id} className="booking-card">
                    {/* Booking Header */}
                    <div className="booking-header">
                      <div className="farmhouse-info">
                        <h3 className="farmhouse-name">{booking.farmhouse?.name || 'Farmhouse'}</h3>
                        <p className="farmhouse-location">
                          📍 {booking.farmhouse?.location || 'Location not specified'}
                        </p>
                      </div>
                      <div className="booking-status-section">
                        <span className={`booking-status ${getStatusClass(booking.status)}`}>
                          {booking.status || 'Pending'}
                        </span>
                      </div>
                    </div>

                    {/* Customer Details */}
                    <div className="booking-section">
                      <h4 className="section-title">Customer Information</h4>
                      <div className="details-grid">
                        <div className="detail-item">
                          <span className="detail-label">Customer Name:</span>
                          <span className="detail-value">{booking.user?.name || 'Not specified'}</span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">Email:</span>
                          <span className="detail-value">{booking.user?.email || 'Not specified'}</span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">Phone:</span>
                          <span className="detail-value">{booking.user?.phone || 'Not specified'}</span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">Guests:</span>
                          <span className="detail-value">{booking.guests || 'Not specified'}</span>
                        </div>
                      </div>
                    </div>

                    {/* Booking Dates */}
                    <div className="booking-section">
                      <h4 className="section-title">Booking Dates</h4>
                      <div className="details-grid">
                        <div className="detail-item">
                          <span className="detail-label">Check-in:</span>
                          <span className="detail-value">{formatDate(booking.checkIn)}</span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">Check-out:</span>
                          <span className="detail-value">{formatDate(booking.checkOut)}</span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">Duration:</span>
                          <span className="detail-value">{booking.totalDays || 'Not specified'} days</span>
                        </div>
                      </div>
                    </div>

                    {/* Pricing Details */}
                    <div className="booking-section">
                      <h4 className="section-title">Payment Details</h4>
                      <div className="details-grid">
                        <div className="detail-item">
                          <span className="detail-label">Daily Rate:</span>
                          <span className="detail-value">{formatPrice(booking.farmhouse?.price)}</span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">Total Amount:</span>
                          <span className="detail-value total-amount">{formatPrice(calculateTotalAmount(booking))}</span>
                        </div>
                      </div>
                    </div>

                    {/* Booking Meta Information */}
                    <div className="booking-meta">
                      <div className="meta-item">
                        <span className="meta-label">Booking Date:</span>
                        <span className="meta-value">{formatDateTime(booking.createdAt)}</span>
                      </div>
                      {booking.updatedAt && booking.updatedAt !== booking.createdAt && (
                        <div className="meta-item">
                          <span className="meta-label">Last Updated:</span>
                          <span className="meta-value">{formatDateTime(booking.updatedAt)}</span>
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
    </div>
  );
};

export default BookedProperty;