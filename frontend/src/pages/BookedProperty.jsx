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
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Filter bookings based on search term
  const filteredBookings = bookings.filter(booking => {
    const farmhouseName = booking.farmhouse?.name?.toLowerCase() || '';
    const customerName = booking.user?.name?.toLowerCase() || '';
    const locationName = booking.farmhouse?.location?.toLowerCase() || '';
    const search = searchTerm.toLowerCase();
    
    return farmhouseName.includes(search) || 
           customerName.includes(search) || 
           locationName.includes(search);
  }).filter((booking, index, self) => 
    index === self.findIndex((b) => b.farmhouse?._id === booking.farmhouse?._id)
  );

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

      {/* Premium Heading Section */}
      <div className="page-header-minimal">
        <div className="header-bg-accent"></div>
        <div className="header-content">
          <div className="header-text">
            <span className="badge">Owner Dashboard</span>
            <h1>Manage Your Bookings</h1>
            <p>Real-time overview of all farmhouse reservations</p>
          </div>
          
          <div className="search-wrapper">
            <div className="search-bar-container">
              <i className="fas fa-search search-icon"></i>
              <input 
                type="text" 
                placeholder="Search by farmhouse, customer, or location..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
              {searchTerm && (
                <button className="clear-search" onClick={() => setSearchTerm('')}>
                  <i className="fas fa-times"></i>
                </button>
              )}
            </div>
            <div className="search-stats">
              Showing {filteredBookings.length} of {bookings.length} bookings
            </div>
          </div>
        </div>
      </div>

      <div className="bookings-container">
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <div className="bookings-content">
          {bookings.length === 0 ? (
            <div className="no-bookings">
              <i className="fas fa-calendar-times" style={{ fontSize: '3rem', color: '#cbd5e1', marginBottom: '15px' }}></i>
              <h3>No Bookings Yet</h3>
              <p>You don't have any bookings for your farmhouses at the moment.</p>
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="no-results">
              <i className="fas fa-search" style={{ fontSize: '3rem', color: '#cbd5e1', marginBottom: '15px' }}></i>
              <h3>No matching bookings found</h3>
              <p>Try adjusting your search terms</p>
              <button className="clear-filter-btn" onClick={() => setSearchTerm('')}>View All Bookings</button>
            </div>
          ) : (
            <div className="bookings-grid">
              {filteredBookings.map(booking => (
                <div key={booking._id} className="booking-card" onClick={() => setSelectedBooking(booking)}>
                  <div className="booking-card-image" style={{ backgroundImage: `url(${booking.farmhouse?.image || 'https://via.placeholder.com/400x300?text=No+Image'})` }}>
                    <div className={`card-status ${getStatusClass(booking.status)}`}>
                      {booking.status || 'Pending'}
                    </div>
                  </div>
                  <div className="booking-card-info">
                    <div className="card-tag">#{booking._id.slice(-6).toUpperCase()}</div>
                    <h3>{booking.farmhouse?.name || 'Farmhouse'}</h3>
                    <p className="card-location"><i className="fas fa-map-marker-alt"></i> {booking.farmhouse?.location}</p>
                    
                    <div className="card-mini-details">
                      <div className="mini-item">
                        <i className="fas fa-calendar-check"></i>
                        <span>{formatDate(booking.checkIn)}</span>
                      </div>
                      <div className="mini-item">
                        <i className="fas fa-user-circle"></i>
                        <span>{booking.user?.name}</span>
                      </div>
                    </div>
                    
                    <div className="card-footer">
                      <div className="price-tag">
                        <span>Total Pay</span>
                        <strong>{formatPrice(calculateTotalAmount(booking))}</strong>
                      </div>
                      <button className="view-details-btn">View Details</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div className="modal-overlay" onClick={() => setSelectedBooking(null)}>
          <div className="modal-content booking-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-group">
                <span className="modal-tag">#{selectedBooking._id.slice(-8).toUpperCase()}</span>
                <h2>Booking Information</h2>
              </div>
              <button className="close-btn" onClick={() => setSelectedBooking(null)}>&times;</button>
            </div>
            
            <div className="modal-body scrollable-content">
              <div className="modal-section status-section">
                <div className="info-row">
                  <span>Current Status:</span>
                  <span className={`status-badge status-${selectedBooking.status.toLowerCase()}`}>
                    {selectedBooking.status}
                  </span>
                </div>
              </div>

              <div className="modal-section">
                <h4><i className="fas fa-home"></i> Property Information</h4>
                <div className="info-row">
                  <span>Property Name:</span>
                  <strong>{selectedBooking.farmhouse?.name}</strong>
                </div>
                <div className="info-row">
                  <span>Exact Location:</span>
                  <strong>{selectedBooking.farmhouse?.location}</strong>
                </div>
                <div className="info-row">
                  <span>Daily Rate:</span>
                  <strong>{formatPrice(selectedBooking.farmhouse?.price)} / night</strong>
                </div>
              </div>

              <div className="modal-section">
                <h4><i className="fas fa-user"></i> Customer Details</h4>
                <div className="info-row">
                  <span>Full Name:</span>
                  <strong>{selectedBooking.user?.name}</strong>
                </div>
                <div className="info-row">
                  <span>Email Address:</span>
                  <strong style={{ fontSize: '0.85rem' }}>{selectedBooking.user?.email}</strong>
                </div>
                <div className="info-row">
                  <span>Contact Number:</span>
                  <strong>{selectedBooking.user?.phone}</strong>
                </div>
              </div>

              <div className="modal-section">
                <h4><i className="fas fa-calendar-alt"></i> Stay Details</h4>
                <div className="info-row">
                  <span>Check-in Date:</span>
                  <strong>{formatDate(selectedBooking.checkIn)}</strong>
                </div>
                <div className="info-row">
                  <span>Check-out Date:</span>
                  <strong>{formatDate(selectedBooking.checkOut)}</strong>
                </div>
                <div className="info-row">
                  <span>Total Duration:</span>
                  <strong>{selectedBooking.totalDays} Days</strong>
                </div>
                <div className="info-row">
                  <span>Total Guests:</span>
                  <strong>{selectedBooking.guests} People</strong>
                </div>
              </div>

              <div className="modal-section">
                <h4><i className="fas fa-clock"></i> Administrative Info</h4>
                <div className="info-row">
                  <span>Booking Created:</span>
                  <strong>{formatDateTime(selectedBooking.createdAt)}</strong>
                </div>
                <div className="info-row">
                  <span>System ID:</span>
                  <strong style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{selectedBooking._id}</strong>
                </div>
              </div>
            </div>

            <div className="modal-footer-sticky">
              <div className="modal-total">
                <div className="total-label">
                  <span>Total Payment</span>
                  <p>Includes all taxes</p>
                </div>
                <h3>{formatPrice(calculateTotalAmount(selectedBooking))}</h3>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default BookedProperty;