import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import './dash.css';
import { useState, useEffect } from 'react';

const AllProperties = ({ user, setUser }) => {
  const navigate = useNavigate();
  const [farmhouses, setFarmhouses] = useState([]);
  const [filteredFarmhouses, setFilteredFarmhouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedFarmhouse, setSelectedFarmhouse] = useState(null);
  const [bookingData, setBookingData] = useState({
    checkIn: '',
    checkOut: '',
    guests: 1,
    totalDays: 0,
    totalPrice: 0
  });
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingMessage, setBookingMessage] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchActive, setIsSearchActive] = useState(false);

  // Fetch all farmhouses from backend
  useEffect(() => {
    const fetchFarmhouses = async () => {
      try {
        const response = await axios.get('/api/farmhouse');
        console.log('All farmhouses data:', response.data);
        setFarmhouses(response.data.farmhouses);
        setFilteredFarmhouses(response.data.farmhouses);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching farmhouses:', err);
        setError('Failed to load farmhouses');
        setLoading(false);
      }
    };

    fetchFarmhouses();
  }, []);

  const handleLogout = async () => {
    try {
      await axios.post('/api/user/logout', {}, { withCredentials: true });
      setUser(null);
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  // Search functionality
  const handleSearch = (query) => {
    setSearchQuery(query);
    
    if (!query.trim()) {
      setSearchResults([]);
      setIsSearchActive(false);
      setFilteredFarmhouses(farmhouses); 
      return;
    }

    setIsSearchActive(true);
    
    const filtered = farmhouses.filter(farmhouse => 
      farmhouse.name.toLowerCase().includes(query.toLowerCase()) ||
      farmhouse.location.toLowerCase().includes(query.toLowerCase()) ||
      farmhouse.description.toLowerCase().includes(query.toLowerCase()) ||
      (farmhouse.amenities && farmhouse.amenities.some(amenity => 
        amenity.toLowerCase().includes(query.toLowerCase())
      ))
    );

    setSearchResults(filtered);
    setFilteredFarmhouses(filtered);
  };

  // Handle search submit from navbar
  const handleSearchSubmit = (query) => {
    if (query.trim()) {
      setIsSearchActive(true);
      setFilteredFarmhouses(searchResults);
    } else {
      setIsSearchActive(false);
      setFilteredFarmhouses(farmhouses);
    }
  };

  const handleSearchResultClick = (property) => {

    const propertyElement = document.getElementById(`property-${property._id}`);
    if (propertyElement) {
      propertyElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      
      // Add highlight effect
      propertyElement.classList.add('property-highlight');
      setTimeout(() => {
        propertyElement.classList.remove('property-highlight');
      }, 2000);
    }
  };

 
  const handleClearSearch = () => {
    setSearchQuery('');
    setIsSearchActive(false);
    setFilteredFarmhouses(farmhouses);
    setSearchResults([]);
  };

  // Format price function
  const formatPrice = (price) => {
    return `₹${price}/Per Day`;
  };

  // Get owner phone number
  const getOwnerPhone = (farmhouse) => {
    return farmhouse.owner?.phone || 'Contact for details';
  };

  // Fixed image URL function
  const getImageUrl = (imagePath) => {
    if (!imagePath) {
      return 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80';
    }
    if (imagePath.startsWith('http')) return imagePath;
    const normalized = imagePath.replace(/\\/g, '/');
    return `/${normalized.startsWith('/') ? normalized.substring(1) : normalized}`;
  };

  // Open booking modal
  const openBookingModal = (farmhouse) => {
    if (!user) {
      alert('Please login to book a farmhouse');
      navigate('/login');
      return;
    }
    
    setSelectedFarmhouse(farmhouse);
    setBookingData({
      checkIn: '',
      checkOut: '',
      guests: 1,
      totalDays: 0,
      totalPrice: 0
    });
    setShowBookingModal(true);
    setBookingMessage('');
  };


  const closeBookingModal = () => {
    setShowBookingModal(false);
    setSelectedFarmhouse(null);
    setBookingMessage('');
  };

  // Calculate total days and price
  const calculateBookingDetails = (checkIn, checkOut, guests) => {
    if (checkIn && checkOut) {
      const startDate = new Date(checkIn);
      const endDate = new Date(checkOut);
      const timeDiff = endDate.getTime() - startDate.getTime();
      const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
      
      if (daysDiff > 0 && selectedFarmhouse) {
        const totalPrice = daysDiff * selectedFarmhouse.price;
        setBookingData(prev => ({
          ...prev,
          totalDays: daysDiff,
          totalPrice: totalPrice
        }));
      } else {
        setBookingData(prev => ({
          ...prev,
          totalDays: 0,
          totalPrice: 0
        }));
      }
    }
  };

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    const newData = {
      ...bookingData,
      [name]: value
    };
    
    setBookingData(newData);
    
    if (name === 'checkIn' || name === 'checkOut' || name === 'guests') {
      calculateBookingDetails(
        name === 'checkIn' ? value : newData.checkIn,
        name === 'checkOut' ? value : newData.checkOut,
        name === 'guests' ? parseInt(value) : newData.guests
      );
    }
  };

  // Handle booking submission
  const handleBookNow = async () => {
    if (!bookingData.checkIn || !bookingData.checkOut || bookingData.totalDays === 0) {
      setBookingMessage('Please select valid dates');
      return;
    }

    if (bookingData.guests < 1) {
      setBookingMessage('Please select at least 1 guest');
      return;
    }

    setBookingLoading(true);
    setBookingMessage('');

    try {
      const bookingPayload = {
        farmhouseId: selectedFarmhouse._id,
        checkIn: bookingData.checkIn,
        checkOut: bookingData.checkOut,
        guests: bookingData.guests,
        totalDays: bookingData.totalDays,
        totalPrice: bookingData.totalPrice
      };

      const response = await axios.post('/api/booking/create', bookingPayload, {
        withCredentials: true
      });

      setBookingMessage('Farmhouse booked successfully!');
      setTimeout(() => {
        closeBookingModal();
      }, 2000);
      
    } catch (error) {
      console.error('Booking failed:', error);
      setBookingMessage(error.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setBookingLoading(false);
    }
  };

  // Get minimum date for check-in (today)
  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  // Get minimum date for check-out (check-in date + 1 day)
  const getMinCheckOutDate = () => {
    if (!bookingData.checkIn) return getMinDate();
    const checkInDate = new Date(bookingData.checkIn);
    checkInDate.setDate(checkInDate.getDate() + 1);
    return checkInDate.toISOString().split('T')[0];
  };

  if (loading) {
    return (
      <div className="dashboard">
        <Navbar 
          user={user} 
          handleLogout={handleLogout} 
          onSearch={handleSearch}
          searchResults={searchResults}
          onSearchResultClick={handleSearchResultClick}
          onSearchSubmit={handleSearchSubmit}
        />
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading all properties...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard">
        <Navbar 
          user={user} 
          handleLogout={handleLogout} 
          onSearch={handleSearch}
          searchResults={searchResults}
          onSearchResultClick={handleSearchResultClick}
          onSearchSubmit={handleSearchSubmit}
        />
        <div className="error-container">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <Navbar 
        user={user} 
        handleLogout={handleLogout} 
        onSearch={handleSearch}
        searchResults={searchResults}
        onSearchResultClick={handleSearchResultClick}
        onSearchSubmit={handleSearchSubmit}
      />

      <div className="main-content">
        {/* All Properties Header */}
        <div className="properties-header">
          <div className="header-content">
            <h1 className="header-title">All Farmhouse Properties</h1>
            <p className="header-subtitle">
              Discover our complete collection of premium farmhouses for your perfect getaway
            </p>
           
          </div>
          <div className="header-wave">
            <svg viewBox="0 0 1200 120" preserveAspectRatio="none">
              <path d="M0,0V46.29c47.79,22.2,103.59,32.17,158,28,70.36-5.37,136.33-33.31,206.8-37.5C438.64,32.43,512.34,53.67,583,72.05c69.27,18,138.3,24.88,209.4,13.08,36.15-6,69.85-17.84,104.45-29.34C989.49,25,1113-14.29,1200,52.47V0Z" opacity=".25" className="shape-fill"></path>
              <path d="M0,0V15.81C13,36.92,27.64,56.86,47.69,72.05,99.41,111.27,165,111,224.58,91.58c31.15-10.15,60.09-26.07,89.67-39.8,40.92-19,84.73-46,130.83-49.67,36.26-2.85,70.9,9.42,98.6,31.56,31.77,25.39,62.32,62,103.63,73,40.44,10.79,81.35-6.69,119.13-24.28s75.16-39,116.92-43.05c59.73-5.85,113.28,22.88,168.9,38.84,30.2,8.66,59,6.17,87.09-7.5,22.43-10.89,48-26.93,60.65-49.24V0Z" opacity=".5" className="shape-fill"></path>
              <path d="M0,0V5.63C149.93,59,314.09,71.32,475.83,42.57c43-7.64,84.23-20.12,127.61-26.46,59-8.63,112.48,12.24,165.56,35.4C827.93,77.22,886,95.24,951.2,90c86.53-7,172.46-45.71,248.8-84.81V0Z" className="shape-fill"></path>
            </svg>
          </div>
        </div>

        <div className="listings-section">
          {/* Enhanced Listings Header */}
          <div className="listings-header-container">
            <div className="listings-header-content">
              <div className="listings-title-section" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', flexWrap: 'wrap', gap: '20px' }}>
                <div>
                  <h2 className="listings-main-title" style={{ margin: 0 }}>
                    {isSearchActive ? `Search Results for "${searchQuery}"` : 'Available Properties'}
                  </h2>
                  <p className="listings-subtitle" style={{ margin: '5px 0 0 0' }}>
                    {isSearchActive 
                      ? `Found ${filteredFarmhouses.length} properties matching your search`
                      : 'Find your perfect farmhouse retreat'
                    }
                  </p>
                </div>
                
                <div className="explore-search-bar" style={{ display: 'flex', alignItems: 'center', background: '#ffffff', borderRadius: '50px', padding: '5px 15px', border: '1px solid #e2e8f0', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', flex: '1', maxWidth: '400px' }}>
                  <input
                    type="text"
                    placeholder="Search by name, location, or amenities..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      handleSearch(e.target.value);
                      if (e.target.value.trim()) setIsSearchActive(true);
                    }}
                    style={{ border: 'none', outline: 'none', background: 'transparent', flex: 1, padding: '8px', fontSize: '0.95rem' }}
                  />
                  <i className="fas fa-search" style={{ color: '#3b82f6', fontSize: '1.1rem', cursor: 'pointer' }}></i>
                </div>
              </div>
              
              {/* Search Controls - Only show clear button when search is active */}
              {isSearchActive && (
                <div className="search-controls">
                  <button 
                    className="clear-search-btn"
                    onClick={handleClearSearch}
                  >
                    Clear Search
                  </button>
                </div>
              )}
            </div>
            <div className="listings-divider"></div>
          </div>

          {filteredFarmhouses.length === 0 ? (
            <div className="no-farmhouses">
              {isSearchActive ? (
                <div className="no-search-results-message">
                  <p>No properties found for "{searchQuery}"</p>
                  <button 
                    className="clear-search-btn large"
                    onClick={handleClearSearch}
                  >
                    Show All Properties
                  </button>
                </div>
              ) : (
                <p>No farmhouses available at the moment.</p>
              )}
            </div>
          ) : (
            <div className="listings-grid">
              {filteredFarmhouses.map(farmhouse => (
                <div 
                  key={farmhouse._id} 
                  id={`property-${farmhouse._id}`}
                  className="farmhouse-card property-card"
                >
                  <div 
                    className="farmhouse-image" 
                    style={{ 
                      backgroundImage: `url(${getImageUrl(farmhouse.image)})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      backgroundRepeat: 'no-repeat'
                    }}
                  >
                    <div className="farmhouse-price">{formatPrice(farmhouse.price)}</div>
                    <div className="farmhouse-overlay">
                      <button className="quick-view-btn">Quick View</button>
                    </div>
                  </div>
                  <div className="farmhouse-details">
                    <div className="farmhouse-header">
                      <h3 className="farmhouse-name">{farmhouse.name}</h3>
                      <div className="farmhouse-rating">
                        <span className="rating-star">★</span>
                        4.8
                      </div>
                    </div>
                    <p className="farmhouse-location">
                      <span className="location-icon">📍</span> 
                      {farmhouse.location}
                    </p>
                    <p className="farmhouse-phone">
                      <span className="phone-icon">📞</span> 
                      {getOwnerPhone(farmhouse)}
                    </p>
                    <p className="farmhouse-description">{farmhouse.description}</p>
                    <div className="farmhouse-features">
                      <span className="rooms">{farmhouse.rooms} rooms</span>
                      <span className="amenities">
                        {farmhouse.amenities && farmhouse.amenities.length > 0 
                          ? farmhouse.amenities.slice(0, 2).join(', ')
                          : 'No amenities listed'
                        }
                      </span>
                    </div>
                    <button 
                      className="book-now-btn"
                      onClick={() => openBookingModal(farmhouse)}
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <Footer />
      </div>

      {/* Booking Modal */}
      {showBookingModal && selectedFarmhouse && (
        <div className="booking-modal-overlay">
          <div className="booking-modal">
            <div className="booking-modal-header">
              <h3>Book {selectedFarmhouse.name}</h3>
              <button className="close-modal" onClick={closeBookingModal}>×</button>
            </div>
            
            <div className="booking-modal-content">
              <div className="booking-details">
                <div className="booking-form-group">
                  <label htmlFor="checkIn">Check-in Date:</label>
                  <input
                    type="date"
                    id="checkIn"
                    name="checkIn"
                    value={bookingData.checkIn}
                    onChange={handleInputChange}
                    min={getMinDate()}
                    required
                  />
                </div>
                
                <div className="booking-form-group">
                  <label htmlFor="checkOut">Check-out Date:</label>
                  <input
                    type="date"
                    id="checkOut"
                    name="checkOut"
                    value={bookingData.checkOut}
                    onChange={handleInputChange}
                    min={getMinCheckOutDate()}
                    required
                  />
                </div>
                
                <div className="booking-form-group">
                  <label htmlFor="guests">Number of Guests:</label>
                  <select
                    id="guests"
                    name="guests"
                    value={bookingData.guests}
                    onChange={handleInputChange}
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                      <option key={num} value={num}>{num} {num === 1 ? 'Guest' : 'Guests'}</option>
                    ))}
                  </select>
                </div>
                
                <div className="booking-summary">
                  <div className="summary-item">
                    <span>Price per night:</span>
                    <span>₹{selectedFarmhouse.price}</span>
                  </div>
                  <div className="summary-item">
                    <span>Number of days:</span>
                    <span>{bookingData.totalDays}</span>
                  </div>
                  <div className="summary-item">
                    <span>Number of guests:</span>
                    <span>{bookingData.guests}</span>
                  </div>
                  <div className="summary-item">
                    <span>Calculation:</span>
                    <span>{bookingData.totalDays} days × ₹{selectedFarmhouse.price}/day</span>
                  </div>
                  <div className="summary-item total">
                    <span>Total Price:</span>
                    <span>₹{bookingData.totalPrice}</span>
                  </div>
                </div>
                
                {bookingMessage && (
                  <div className={`booking-message ${bookingMessage.includes('successfully') ? 'success' : 'error'}`}>
                    {bookingMessage}
                  </div>
                )}
                
                <div className="booking-actions">
                  <button 
                    className="cancel-btn"
                    onClick={closeBookingModal}
                  >
                    Cancel
                  </button>
                  <button 
                    className="confirm-book-btn"
                    onClick={handleBookNow}
                    disabled={bookingLoading || bookingData.totalDays === 0}
                  >
                    {bookingLoading ? 'Booking...' : 'Confirm Booking'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AllProperties;