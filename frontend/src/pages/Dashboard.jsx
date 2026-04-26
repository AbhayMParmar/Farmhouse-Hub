
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import './dash.css';
import { useState, useEffect } from 'react';

const Dashboard = ({ user, setUser }) => {
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);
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

  // Farmhouse images data with text
  const slides = [
    {
      image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80',
      title: 'Luxury Farmhouse Living',
      subtitle: 'Experience the perfect blend of rustic charm and modern comfort',
      cta: 'Explore Properties'
    },
    {
      image: 'https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80',
      title: 'Countryside Retreat',
      subtitle: 'Your peaceful escape from the hustle and bustle of city life',
      cta: 'View Gallery'
    },
    {
      image: 'https://i.pinimg.com/originals/23/fc/a8/23fca88be7ffa6d1279c59d444b4ac61.jpg',
      title: 'Modern Farmhouse Design',
      subtitle: 'Contemporary elegance meets traditional countryside aesthetics',
      cta: 'Learn More'
    },
    {
      image: 'https://images.unsplash.com/photo-1600607688969-a5bfcd646154?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80',
      title: 'Rustic Elegance',
      subtitle: 'Timeless designs that celebrate natural materials and textures',
      cta: 'Book a Tour'
    }
  ];

  // Fetch farmhouses from backend
  useEffect(() => {
    const fetchFarmhouses = async () => {
      try {
        const response = await axios.get('/api/farmhouse');
        console.log('Farmhouses data:', response.data);
        setFarmhouses(response.data.farmhouses);
        // Show first 6 farmhouses (2 rows of 3)
        setFilteredFarmhouses(response.data.farmhouses.slice(0, 6));
        setLoading(false);
      } catch (err) {
        console.error('Error fetching farmhouses:', err);
        setError('Failed to load farmhouses');
        setLoading(false);
      }
    };

    fetchFarmhouses();
  }, []);

  // Auto slide change
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(interval);
  }, [slides.length]);

  const handleLogout = async () => {
    try {
      await axios.post('/api/user/logout', {}, { withCredentials: true });
      setUser(null);
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  // Search functionality
  const handleSearch = (query) => {
    setSearchQuery(query);
    
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    const filtered = farmhouses.filter(farmhouse => 
      farmhouse.name.toLowerCase().includes(query.toLowerCase()) ||
      farmhouse.location.toLowerCase().includes(query.toLowerCase()) ||
      farmhouse.description.toLowerCase().includes(query.toLowerCase()) ||
      (farmhouse.amenities && farmhouse.amenities.some(amenity => 
        amenity.toLowerCase().includes(query.toLowerCase())
      ))
    );

    setSearchResults(filtered);
  };

  // Handle search submit (when user clicks search icon)
  const handleSearchSubmit = (query) => {
    if (query.trim()) {
      setIsSearchActive(true);
      // Show all matching results
      setFilteredFarmhouses(searchResults);
    } else {
      setIsSearchActive(false);
      // Show first 6 farmhouses (2 rows of 3)
      setFilteredFarmhouses(farmhouses.slice(0, 6));
    }
  };

  // Handle search result click
  const handleSearchResultClick = (property) => {
    const propertyElement = document.getElementById(`property-${property._id}`);
    if (propertyElement) {
      propertyElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      
      propertyElement.classList.add('property-highlight');
      setTimeout(() => {
        propertyElement.classList.remove('property-highlight');
      }, 2000);
    }
  };

  // Clear search and show featured properties
  const handleClearSearch = () => {
    setSearchQuery('');
    setIsSearchActive(false);
    // Show first 6 farmhouses (2 rows of 3)
    setFilteredFarmhouses(farmhouses.slice(0, 6));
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

  // Close booking modal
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

  // Navigate to all properties page
  const navigateToAllProperties = () => {
    navigate('/all-properties');
  };

  // Navigate to specific slide action
  const handleSlideAction = (slideIndex) => {
    if (slideIndex === 0 || slideIndex === 1) {
      navigateToAllProperties();
    } else if (slideIndex === 3) {
      if (farmhouses.length > 0) {
        openBookingModal(farmhouses[0]);
      }
    }
  };

  const handleContactClick = () => {
    const footer = document.getElementById('footer');
    if (footer) {
      footer.scrollIntoView({ behavior: 'smooth' });
      
      setTimeout(() => {
        const feedbackBtn = document.querySelector('.feedback-btn');
        if (feedbackBtn) {
          feedbackBtn.click();
        }
      }, 500);
    }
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
          onContactClick={handleContactClick}
        />
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading farmhouses...</p>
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
          onContactClick={handleContactClick}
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
        onContactClick={handleContactClick}
      />

      <div className="main-content">
        <div className="slider-container">
          <div
            className="slider"
            style={{ transform: `translateX(-${currentSlide * 100}%)` }}
          >
            {slides.map((slide, index) => (
              <div
                key={index}
                className={`slide ${currentSlide === index ? 'active' : ''}`}
                style={{ backgroundImage: `url(${slide.image})` }}
              >
                <div className="slide-overlay"></div>
                <div className="slide-content">
                  <h2 className="slide-title">{slide.title}</h2>
                  <p className="slide-subtitle">{slide.subtitle}</p>
                  <button 
                    className="slide-button" 
                    onClick={() => handleSlideAction(index)}
                  >
                    {slide.cta}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="slider-dots">
            {slides.map((_, index) => (
              <button
                key={index}
                className={`dot ${currentSlide === index ? 'active' : ''}`}
                onClick={() => goToSlide(index)}
              />
            ))}
          </div>
        </div>

        {/* Farmhouse listings section */}
        <div className="farmhouse-listings">
          <div className="listings-header-container">
            <div className="listings-header-content">
              <div className="listings-title-section">
                <h2 className="listings-main-title">
                  {isSearchActive ? `Search Results for "${searchQuery}"` : 'Featured Farmhouses'}
                </h2>
                <p className="listings-subtitle">
                  {isSearchActive 
                    ? `Found ${filteredFarmhouses.length} properties matching your search`
                    : 'Discover our handpicked selection of premium farmhouses'
                  }
                </p>
              </div>
              
              {/* Search Controls*/}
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
                    Show Featured Properties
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
          
          {/* View All Properties Button */}
          {!isSearchActive && farmhouses.length > 0 && (
            <div className="view-all-container">
              <button 
                className="view-all-btn"
                onClick={navigateToAllProperties}
              >
                View All Properties ({farmhouses.length})
              </button>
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

export default Dashboard;