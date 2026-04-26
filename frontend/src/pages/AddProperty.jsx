import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar.jsx';
import './addProperty.css';

const AddFarmhouse = ({ user, setUser }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const editMode = location.state?.editMode || false;
  const existingFarmhouse = location.state?.farmhouse || null;

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [preview, setPreview] = useState(existingFarmhouse?.image || null);
  const [formData, setFormData] = useState({
    name: existingFarmhouse?.name || '',
    location: existingFarmhouse?.location || '',
    description: existingFarmhouse?.description || '',
    price: existingFarmhouse?.price || '',
    rooms: existingFarmhouse?.rooms || '',
    amenities: Array.isArray(existingFarmhouse?.amenities) ? existingFarmhouse.amenities.join(', ') : (existingFarmhouse?.amenities || ''),
    image: null
  });

  useEffect(() => {
    window.scrollTo(0, 0);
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

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({ ...prev, image: file }));
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setFormData(prev => ({ ...prev, image: null }));
    setPreview(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const submitData = new FormData();
      Object.keys(formData).forEach(key => {
        if (key === 'amenities') {
          // Send as array if your backend expects it, or just string. 
          // Usually backend splits comma string.
          submitData.append(key, formData[key]);
        } else if (formData[key] !== null) {
          submitData.append(key, formData[key]);
        }
      });

      if (editMode && existingFarmhouse) {
        await axios.put(`/api/farmhouse/${existingFarmhouse._id}`, submitData, {
          withCredentials: true,
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        setMessage('Farmhouse updated successfully!');
      } else {
        await axios.post('/api/farmhouse/add', submitData, {
          withCredentials: true,
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        setMessage('Farmhouse added successfully!');
      }

      setTimeout(() => navigate('/owner'), 1500);
    } catch (error) {
      setMessage(error.response?.data?.message || `Error ${editMode ? 'updating' : 'adding'} farmhouse`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-property-page">
      <Navbar user={user} handleLogout={handleLogout} />
      
      <div className="bg-blobs">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
        <div className="blob blob-3"></div>
      </div>

      <div className="add-property-container">
        <div className="property-form-wrapper">
          <div className="form-header">
            <h1>{editMode ? 'Update Listing' : 'List Your Property'}</h1>
            <p>{editMode ? 'Refine the details of your beautiful farmhouse.' : 'Ready to host? Tell us about your beautiful farmhouse.'}</p>
          </div>

          {message && (
            <div className={`message ${message.toLowerCase().includes('successfully') ? 'success' : 'error'}`}>
              {message}
            </div>
          )}

          <form className="farmhouse-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Farmhouse Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                placeholder="The Royal Estate"
              />
            </div>

            <div className="form-group">
              <label>Location</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                required
                placeholder="Lonavala, Maharashtra"
              />
            </div>

            <div className="form-group full-width">
              <label>Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                required
                placeholder="Tell guests what makes your place unique..."
                rows="4"
              />
            </div>

            <div className="form-group">
              <label>Price per Night (₹)</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleInputChange}
                required
                placeholder="5000"
              />
            </div>

            <div className="form-group">
              <label>Number of Rooms</label>
              <input
                type="number"
                name="rooms"
                value={formData.rooms}
                onChange={handleInputChange}
                required
                placeholder="3"
              />
            </div>

            <div className="form-group full-width">
              <label>Amenities</label>
              <input
                type="text"
                name="amenities"
                value={formData.amenities}
                onChange={handleInputChange}
                placeholder="WiFi, Pool, AC, Kitchen, Parking"
              />
              <div className="file-hint">Use commas to separate features</div>
            </div>

            <div className="image-upload-wrapper">
              <label>Property Photos</label>
              <div className="image-dropzone">
                <i className="fas fa-cloud-upload-alt"></i>
                <p className="hint">Click or drag to upload property image</p>
                <input
                  type="file"
                  onChange={handleImageChange}
                  accept="image/*"
                />
              </div>

              {preview && (
                <div className="preview-container">
                  <img src={preview} alt="Preview" />
                  <button type="button" className="remove-img" onClick={removeImage}>
                    <i className="fas fa-times"></i>
                  </button>
                </div>
              )}
            </div>

            <div className="form-buttons">
              <button type="button" className="btn-secondary" onClick={() => navigate('/owner')}>
                Discard Changes
              </button>
              <button type="submit" className="btn-primary-form" disabled={loading}>
                {loading ? (editMode ? 'Updating...' : 'Publishing...') : (editMode ? 'Update Farmhouse' : 'Publish Farmhouse')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddFarmhouse;
