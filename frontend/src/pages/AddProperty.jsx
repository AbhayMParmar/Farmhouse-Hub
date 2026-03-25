import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar.jsx';
import './Owner.css';

const AddFarmhouse = ({ user, setUser }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    description: '',
    price: '',
    rooms: '',
    amenities: '',
    image: null
  });

  const handleLogout = async () => {
    try {
      await axios.post('/api/user/logout', {}, { withCredentials: true });
      setUser(null);
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e) => {
    setFormData(prev => ({
      ...prev,
      image: e.target.files[0]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const submitData = new FormData();
      
      // Append all form fields
      submitData.append('name', formData.name);
      submitData.append('location', formData.location);
      submitData.append('description', formData.description);
      submitData.append('price', formData.price);
      submitData.append('rooms', formData.rooms);
      submitData.append('amenities', formData.amenities);
      
      if (formData.image) {
        submitData.append('image', formData.image);
      }

      console.log('Submitting farmhouse data...');
      
      // Changed from '/create' to '/add' to match backend route
      const response = await axios.post('/api/farmhouse/add', submitData, {
        withCredentials: true,
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      console.log('Farmhouse created successfully:', response.data);
      setMessage('Farmhouse added successfully!');
      
      setTimeout(() => {
        navigate('/owner');
      }, 2000);
      
    } catch (error) {
      console.error('Error adding farmhouse:', error);
      console.error('Error response:', error.response);
      
      if (error.response) {
        setMessage(`Error: ${error.response.status} - ${error.response.data?.message || 'Server error'}`);
      } else if (error.request) {
        setMessage('Network error: Unable to connect to server');
      } else {
        setMessage('Error: ' + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/owner');
  };

  return (
    <div className="dashboard add-property-page">
      <Navbar user={user} handleLogout={handleLogout} currentPath="/add-farmhouse" />
      
      <div className="add-property-container">
        <div className="property-form-wrapper">
          <div className="form-header">
            <h1>Add New Farmhouse</h1>
            <p>Fill in the details below to list your farmhouse</p>
          </div>

          {message && (
            <div className={`message ${message.includes('successfully') ? 'success' : 'error'}`}>
              {message}
            </div>
          )}

          <form className="farmhouse-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Farmhouse Name</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                placeholder="Enter farmhouse name"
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
                placeholder="Enter location"
              />
            </div>

            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                required
                placeholder="Describe your farmhouse"
                rows="4"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="price">Price per Night (₹)</label>
                <input
                  type="number"
                  id="price"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  required
                  placeholder="Enter price"
                  min="1"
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
                  placeholder="Enter number of rooms"
                  min="1"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="amenities">Amenities</label>
              <input
                type="text"
                id="amenities"
                name="amenities"
                value={formData.amenities}
                onChange={handleInputChange}
                placeholder="Enter amenities separated by commas (e.g., WiFi, Swimming Pool, Parking)"
              />
              <div className="file-hint">Separate multiple amenities with commas</div>
            </div>

            <div className="form-group">
              <label htmlFor="image" className="file-input-label">
                <span>Farmhouse Image</span>
                <input
                  type="file"
                  id="image"
                  name="image"
                  onChange={handleImageChange}
                  accept="image/*"
                />
              </label>
              <div className="file-hint">Upload a high-quality image of your farmhouse</div>
            </div>

            <div className="form-buttons">
              <button type="button" className="cancel-button" onClick={handleCancel}>
                Cancel
              </button>
              <button type="submit" className="auth-button" disabled={loading}>
                {loading ? 'Adding...' : 'Add Farmhouse'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddFarmhouse;