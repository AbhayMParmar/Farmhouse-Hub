
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import './home.css';
import { useState, useEffect } from 'react';

const Home = ({ user, setUser }) => {
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [farmhouses, setFarmhouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  // Format price function - Indian Rupees
  const formatPrice = (price) => {
    return `₹${price}/night`;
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

  // Handle book now button click - Redirect to register if not logged in
  const handleBookNow = (farmhouse) => {
    if (!user) {
      alert('Please register or login to book a farmhouse');
      navigate('/register');
      return;
    }
    
    // If user is logged in, they can proceed to booking
    // You can redirect to booking page or show booking modal here
    navigate('/dashboard'); // Redirect to dashboard for booking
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
      // Book a Tour - redirect to register if not logged in
      if (!user) {
        alert('Please register to book a tour');
        navigate('/register');
        return;
      }
      if (farmhouses.length > 0) {
        handleBookNow(farmhouses[0]);
      }
    }
  };

  // Navigate to register page
  const navigateToRegister = () => {
    navigate('/register');
  };

  if (loading) {
    return (
      <div className="home">
        <Navbar user={user} handleLogout={handleLogout} />
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading farmhouses...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="home">
        <Navbar user={user} handleLogout={handleLogout} />
        <div className="error-container">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="home">
      <Navbar user={user} handleLogout={handleLogout} />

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
          <h2 className="listings-title">Featured Farmhouses</h2>
          {farmhouses.length === 0 ? (
            <div className="no-farmhouses">
              <p>No farmhouses available at the moment.</p>
            </div>
          ) : (
            <div className="listings-grid">
              {farmhouses.slice(0, 3).map(farmhouse => (
                <div key={farmhouse._id} className="farmhouse-card">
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
                      onClick={() => handleBookNow(farmhouse)}
                    >
                      {user ? 'Book Now' : 'Register to Book'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {/* View All Properties Button */}
          {farmhouses.length > 0 && (
            <div className="view-all-container" style={{ textAlign: 'center', marginTop: '40px' }}>
              <button 
                className="view-all-btn"
                onClick={navigateToAllProperties}
              >
                View All Properties ({farmhouses.length})
              </button>
            </div>
          )}

          {/* Registration CTA Section for non-logged in users */}
          {!user && (
            <div className="registration-cta">
              <div className="cta-content">
                <h3>Ready to Book Your Dream Farmhouse?</h3>
                <p>Create an account to book farmhouses, manage your reservations, and get exclusive offers.</p>
                <button 
                  className="cta-register-btn"
                  onClick={navigateToRegister}
                >
                  Register Now
                </button>
              </div>
            </div>
          )}
        </div>

        <Footer />
      </div>
    </div>
  );
};

export default Home;