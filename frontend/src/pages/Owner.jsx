
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import './Owner.css';

const Owner = ({ user, setUser }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [farmhouses, setFarmhouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState({ text: '', type: '' });
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingFarmhouse, setEditingFarmhouse] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  // Farmhouse images data with text
  const slides = [
    {
      image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80',
      title: 'Manage Your Farmhouses',
      subtitle: 'Easily view and manage your farmhouse listings',
      cta: 'View Properties'
    },
    {
      image: 'https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80',
      title: 'Your Properties',
      subtitle: 'View all your farmhouse listings in one place',
      cta: 'Manage Listings'
    },
    {
      image: 'https://i.pinimg.com/originals/23/fc/a8/23fca88be7ffa6d1279c59d444b4ac61.jpg',
      title: 'Farmhouse Management',
      subtitle: 'Complete overview of your property listings',
      cta: 'Get Started'
    },
    {
      image: 'https://images.unsplash.com/photo-1600607688969-a5bfcd646154?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80',
      title: 'Owner Dashboard',
      subtitle: 'Welcome to your farmhouse management center',
      cta: 'Explore Features'
    }
  ];

  // Form state for editing
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    description: '',
    price: '',
    rooms: '',
    amenities: '',
    phone: ''
  });

  // Fetch only the owner's farmhouses from backend
  useEffect(() => {
    const fetchOwnerFarmhouses = async () => {
      try {
        const response = await axios.get('/api/farmhouse/my-farmhouses', {
          withCredentials: true
        });
        console.log('Owner farmhouses data:', response.data);
        setFarmhouses(response.data.farmhouses || []);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching owner farmhouses:', err);
        setError('Failed to load your farmhouses');
        setLoading(false);
      }
    };

    if (user) {
      fetchOwnerFarmhouses();
    } else {
      setLoading(false);
    }
  }, [user]);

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

  // Format price function - Changed to Indian Rupees
  const formatPrice = (price) => {
    return `₹${price}/Per Day`;
  };

  // Get owner phone number
  const getOwnerPhone = (farmhouse) => {
    return farmhouse.owner?.phone || 'Contact for details';
  };

  // Fixed image URL function
  const getImageUrl = (imagePath) => {
    console.log('Original image path:', imagePath);
    
    if (!imagePath) {
      return 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80';
    }
    
    return imagePath;
  };


  const handleAddFarmhouse = () => {
    navigate('/add-property');
  };

  const handleViewBookings = () => {
    navigate('/booked-properties');
  };

  const handleEditFarmhouse = (farmhouse) => {
    setEditingFarmhouse(farmhouse);
    setFormData({
      name: farmhouse.name || '',
      location: farmhouse.location || '',
      description: farmhouse.description || '',
      price: farmhouse.price || '',
      rooms: farmhouse.rooms || '',
      amenities: Array.isArray(farmhouse.amenities) ? farmhouse.amenities.join(', ') : '',
      phone: farmhouse.owner?.phone || ''
    });
    setShowEditModal(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const updatedData = {
        ...formData,
        amenities: formData.amenities.split(',').map(item => item.trim()).filter(item => item)
      };

      const response = await axios.put(
        `/api/farmhouse/${editingFarmhouse._id}`,
        updatedData,
        { withCredentials: true }
      );

      setFarmhouses(prev => prev.map(fh => 
        fh._id === editingFarmhouse._id ? response.data.farmhouse : fh
      ));

      setShowEditModal(false);
      setEditingFarmhouse(null);
      setMessage({ text: 'Farmhouse updated successfully!', type: 'success' });
      
      setTimeout(() => setMessage({ text: '', type: '' }), 3000);
    } catch (err) {
      console.error('Error updating farmhouse:', err);
      setMessage({ text: 'Failed to update farmhouse. Please try again.', type: 'error' });
    }
  };

  const handleDeleteFarmhouse = async (farmhouseId) => {
    try {
      await axios.delete(`/api/farmhouse/${farmhouseId}`, {
        withCredentials: true
      });


      setFarmhouses(prev => prev.filter(fh => fh._id !== farmhouseId));
      setDeleteConfirm(null);
      setMessage({ text: 'Farmhouse deleted successfully!', type: 'success' });
      

      setTimeout(() => setMessage({ text: '', type: '' }), 3000);
    } catch (err) {
      console.error('Error deleting farmhouse:', err);
      setMessage({ text: 'Failed to delete farmhouse. Please try again.', type: 'error' });
    }
  };
  const closeModal = () => {
    setShowEditModal(false);
    setEditingFarmhouse(null);
    setDeleteConfirm(null);
  };

  if (loading) {
    return (
      <div className="dashboard">
        <Navbar user={user} handleLogout={handleLogout} currentPath={location.pathname} />
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading your farmhouses...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard">
        <Navbar user={user} handleLogout={handleLogout} currentPath={location.pathname} />
        <div className="error-container">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard owner-page">
      <Navbar user={user} handleLogout={handleLogout} currentPath={location.pathname} />

      <div className="main-content">
        {/* Success/Error Message */}
        {message.text && (
          <div className={`message ${message.type}`}>
            {message.text}
          </div>
        )}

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
                  <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <button className="slide-button" onClick={handleAddFarmhouse}>
                      Add New Farmhouse
                    </button>
                    <button className="slide-button" onClick={handleViewBookings}>
                      View Bookings
                    </button>
                  </div>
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
          <div className="listings-header">
            <h2 className="listings-title">Your Farmhouses</h2>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button className="add-farmhouse-btn" onClick={handleViewBookings}>
                View Bookings
              </button>
              <button className="add-farmhouse-btn" onClick={handleAddFarmhouse}>
                + Add New Farmhouse
              </button>
            </div>
          </div>
          
          {farmhouses.length === 0 ? (
            <div className="no-farmhouses">
              <p>You haven't added any farmhouses yet.</p>
              <button className="auth-button" onClick={handleAddFarmhouse}>
                Add Your First Farmhouse
              </button>
            </div>
          ) : (
            <div className="listings-grid">
              {farmhouses.map(farmhouse => (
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
                    
                    {/* Edit and Delete buttons */}
                    <div className="farmhouse-actions">
                      <button 
                        className="edit-button"
                        onClick={() => handleEditFarmhouse(farmhouse)}
                      >
                        Edit
                      </button>
                      <button 
                        className="delete-button"
                        onClick={() => setDeleteConfirm(farmhouse._id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <Footer />
      </div>

      {/* Edit Farmhouse Modal */}
      {showEditModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Edit Farmhouse</h2>
              <button className="close-button" onClick={closeModal}>×</button>
            </div>
            
            <form onSubmit={handleEditSubmit} className="farmhouse-form">
              <div className="form-group">
                <label htmlFor="name">Farmhouse Name</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="location">Location</label>
                <input
                  type="text"
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows="3"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="price">Price (₹ per day)</label>
                  <input
                    type="number"
                    id="price"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="rooms">Number of Rooms</label>
                  <input
                    type="number"
                    id="rooms"
                    name="rooms"
                    value={formData.rooms}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="amenities">Amenities (comma separated)</label>
                <input
                  type="text"
                  id="amenities"
                  name="amenities"
                  value={formData.amenities}
                  onChange={handleInputChange}
                  placeholder="Swimming Pool, Garden, Parking, etc."
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">Contact Phone</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-buttons">
                <button type="button" className="cancel-button" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="auth-button">
                  Update Farmhouse
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Confirm Delete</h2>
              <button className="close-button" onClick={closeModal}>×</button>
            </div>
            
            <div style={{ textAlign: 'center', padding: '2rem 0' }}>
              <p>Are you sure you want to delete this farmhouse? This action cannot be undone.</p>
              
              <div className="form-buttons" style={{ justifyContent: 'center', marginTop: '2rem' }}>
                <button type="button" className="cancel-button" onClick={closeModal}>
                  Cancel
                </button>
                <button 
                  type="button" 
                  className="delete-button" 
                  onClick={() => handleDeleteFarmhouse(deleteConfirm)}
                  style={{ background: '#ef4444', color: 'white', border: 'none' }}
                >
                  Delete Farmhouse
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Owner;