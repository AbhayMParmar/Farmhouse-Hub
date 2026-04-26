
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import './ownerRedesign.css';

const Owner = ({ user, setUser }) => {
  const navigate = useNavigate();
  const [farmhouses, setFarmhouses] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState({ text: '', type: '' });
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [activeTab, setActiveTab] = useState('properties'); // 'properties' or 'bookings'
  const [showDeleteModal, setShowDeleteModal] = useState(null);
  const [showEditModal, setShowEditModal] = useState(null);
  const [editFormData, setEditFormData] = useState({
    name: '', location: '', description: '', price: '', rooms: '', amenities: '', image: null
  });
  const location = useLocation();
  const [editPreview, setEditPreview] = useState(null);
  const [editLoading, setEditLoading] = useState(false);

  const [showAddModal, setShowAddModal] = useState(false);
  const [addFormData, setAddFormData] = useState({
    name: '', location: '', description: '', price: '', rooms: '', amenities: '', image: null
  });
  const [addPreview, setAddPreview] = useState(null);
  const [addLoading, setAddLoading] = useState(false);

  const [showReviewsModal, setShowReviewsModal] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('tab') === 'reviews') setActiveTab('reviews');
  }, [location]);

  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [fhRes, bookRes] = await Promise.all([
        axios.get('/api/farmhouse/my-farmhouses', { withCredentials: true }),
        axios.get('/api/booking/owner-bookings', { withCredentials: true })
      ]);
      setFarmhouses(fhRes.data.farmhouses || []);
      setBookings(bookRes.data.bookings || []);
    } catch (err) {
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const updateBookingStatus = async (bookingId, newStatus) => {
    try {
      await axios.put(`/api/booking/update-status/${bookingId}`, { status: newStatus }, { withCredentials: true });
      setBookings(prev => prev.map(b => b._id === bookingId ? { ...b, status: newStatus } : b));
      setMessage({ text: 'Status updated!', type: 'success' });
      setTimeout(() => setMessage({ text: '', type: '' }), 2000);
    } catch (err) {
      setMessage({ text: 'Update failed', type: 'error' });
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/farmhouse/${id}`, { withCredentials: true });
      setFarmhouses(prev => prev.filter(fh => fh._id !== id));
      setShowDeleteModal(null);
      setMessage({ text: 'Deleted successfully', type: 'success' });
    } catch (err) {
      setMessage({ text: 'Delete failed', type: 'error' });
    }
  };

  const openEditModal = (fh) => {
    setShowEditModal(fh._id);
    setEditFormData({
      name: fh.name,
      location: fh.location,
      description: fh.description,
      price: fh.price,
      rooms: fh.rooms,
      amenities: Array.isArray(fh.amenities) ? fh.amenities.join(', ') : (fh.amenities || ''),
      image: null
    });
    setEditPreview(fh.image || null);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleEditImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setEditFormData(prev => ({ ...prev, image: file }));
      const reader = new FileReader();
      reader.onloadend = () => setEditPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditLoading(true);
    try {
      const submitData = new FormData();
      Object.keys(editFormData).forEach(key => {
        if (editFormData[key] !== null) submitData.append(key, editFormData[key]);
      });

      const res = await axios.put(`/api/farmhouse/${showEditModal}`, submitData, {
        withCredentials: true,
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      setFarmhouses(prev => prev.map(fh => fh._id === showEditModal ? res.data.farmhouse : fh));
      setShowEditModal(null);
      setMessage({ text: 'Updated successfully!', type: 'success' });
    } catch (err) {
      setMessage({ text: 'Update failed', type: 'error' });
    } finally {
      setEditLoading(false);
    }
  };

  const handleAddChange = (e) => {
    const { name, value } = e.target;
    setAddFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAddImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAddFormData(prev => ({ ...prev, image: file }));
      const reader = new FileReader();
      reader.onloadend = () => setAddPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setAddLoading(true);
    try {
      const submitData = new FormData();
      Object.keys(addFormData).forEach(key => {
        if (addFormData[key] !== null) submitData.append(key, addFormData[key]);
      });

      const res = await axios.post('/api/farmhouse/add', submitData, {
        withCredentials: true,
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      setFarmhouses(prev => [...prev, res.data.farmhouse]);
      setShowAddModal(false);
      setAddFormData({ name: '', location: '', description: '', price: '', rooms: '', amenities: '', image: null });
      setAddPreview(null);
      setMessage({ text: 'Farmhouse added successfully!', type: 'success' });
    } catch (err) {
      setMessage({ text: 'Failed to add farmhouse', type: 'error' });
    } finally {
      setAddLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await axios.post('/api/user/logout', {}, { withCredentials: true });
      setUser(null);
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  if (loading) return (
    <div className="owner-redesign">
      <Navbar user={user} handleLogout={handleLogout} />
      <div className="container" style={{ textAlign: 'center', marginTop: '100px' }}>
        <div className="spinner"></div>
        <p>Syncing your properties...</p>
      </div>
    </div>
  );

  return (
    <div className="owner-redesign">
      <Navbar user={user} handleLogout={handleLogout} />
      
      <div className="bg-blobs">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
      </div>

      <div className="container">
        <header className="dashboard-header">
          <div className="welcome-section">
            <h1>Welcome Back, {user?.name.split(' ')[0]}!</h1>
            <p>You have {farmhouses.length} properties and {bookings.filter(b => b.status === 'confirmed').length} active bookings.</p>
          </div>
          
          <div className="controls">
            <div className="view-toggle">
              <button 
                className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
                title="Grid View"
              >
                <i className="fas fa-th-large"></i>
              </button>
              <button 
                className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
                title="List View"
              >
                <i className="fas fa-list"></i>
              </button>
            </div>
          </div>
        </header>

        {message.text && <div className={`message ${message.type}`} style={{ marginBottom: '20px' }}>{message.text}</div>}

        <nav className="tabs-nav">
          <div 
            className={`tab-link ${activeTab === 'properties' ? 'active' : ''}`}
            onClick={() => setActiveTab('properties')}
          >
            My Properties
          </div>
          <div 
            className={`tab-link ${activeTab === 'bookings' ? 'active' : ''}`}
            onClick={() => { setActiveTab('bookings'); navigate('/owner'); }}
          >
            Manage Bookings
          </div>
          <div 
            className={`tab-link ${activeTab === 'reviews' ? 'active' : ''}`}
            onClick={() => { setActiveTab('reviews'); navigate('/owner?tab=reviews'); }}
          >
            Reviews
          </div>
        </nav>

        {activeTab === 'properties' ? (
          <section className="properties-section">
            {farmhouses.length === 0 ? (
              <div className="no-data" style={{ textAlign: 'center', padding: '50px' }}>
                <i className="fas fa-home" style={{ fontSize: '3rem', color: '#cbd5e1', marginBottom: '15px' }}></i>
                <h3>No Properties Found</h3>
                <p>Click the "+" button to add your first farmhouse!</p>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="horizontal-grid">
                {farmhouses.map(fh => (
                  <div key={fh._id} className="property-card-h">
                    <img src={fh.image || 'https://via.placeholder.com/400x300'} alt={fh.name} className="card-img-h" />
                    <div className="card-content-h">
                      <div>
                        <h3>{fh.name}</h3>
                        <p className="card-loc"><i className="fas fa-map-marker-alt"></i> {fh.location}</p>
                        <p className="card-price">₹{fh.price} <span>/night</span></p>
                      </div>
                      <div className="card-actions">
                        <button className="action-btn edit-btn" onClick={() => openEditModal(fh)}>Edit</button>
                        <button className="action-btn delete-btn" onClick={() => setShowDeleteModal(fh._id)}>Delete</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="vertical-list">
                {farmhouses.map(fh => (
                  <div key={fh._id} className="property-row">
                    <div className="row-info">
                      <img src={fh.image || 'https://via.placeholder.com/100'} alt="" className="row-img" />
                      <div className="row-name">
                        <h3>{fh.name}</h3>
                        <p>{fh.location}</p>
                      </div>
                    </div>
                    <div className="row-stats">
                      <div className="stat-item">
                        <span>Price</span>
                        <p>₹{fh.price}</p>
                      </div>
                      <div className="stat-item">
                        <span>Rooms</span>
                        <p>{fh.rooms}</p>
                      </div>
                    </div>
                    <div className="card-actions" style={{ margin: 0 }}>
                      <button className="view-btn" onClick={() => openEditModal(fh)}><i className="fas fa-edit"></i></button>
                      <button className="view-btn" style={{ color: '#ef4444' }} onClick={() => setShowDeleteModal(fh._id)}><i className="fas fa-trash"></i></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        ) : activeTab === 'bookings' ? (
          <section className="bookings-section">
            <div className="bookings-table-wrapper">
              <table className="bookings-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Farmhouse</th>
                    <th>Duration</th>
                    <th>Total Price</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map(book => (
                    <tr key={book._id}>
                      <td>
                        <div className="user-cell">
                          <div className="user-avatar">{book.user?.name ? book.user.name[0] : '?'}</div>
                          <div>
                            <div style={{ fontWeight: 700 }}>{book.user?.name || 'Deleted User'}</div>
                            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{book.user?.phone || 'N/A'}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{book.farmhouse?.name}</div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 500 }}>{new Date(book.checkIn).toLocaleDateString()} - {new Date(book.checkOut).toLocaleDateString()}</div>
                        <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{book.totalDays} Days</div>
                      </td>
                      <td style={{ fontWeight: 800, color: '#1e293b' }}>₹{book.totalPrice}</td>
                      <td>
                        <span className={`status-badge status-${book.status.toLowerCase()}`}>
                          {book.status}
                        </span>
                      </td>
                      <td>
                        <select 
                          className="status-select"
                          value={book.status}
                          onChange={(e) => updateBookingStatus(book._id, e.target.value)}
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                  {bookings.length === 0 && (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>No bookings received yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        ) : (
          <section className="reviews-section">
            {farmhouses.length === 0 ? (
              <div className="no-data" style={{ textAlign: 'center', padding: '50px' }}>
                <i className="fas fa-star" style={{ fontSize: '3rem', color: '#cbd5e1', marginBottom: '15px' }}></i>
                <h3>No Properties Found</h3>
                <p>Add a farmhouse to start receiving reviews.</p>
              </div>
            ) : (
              <div className="horizontal-grid">
                {farmhouses.map(fh => (
                  <div key={fh._id} className="property-card-h" onClick={() => setShowReviewsModal(fh)} style={{ cursor: 'pointer' }}>
                    <img src={fh.image || 'https://via.placeholder.com/400x300'} alt={fh.name} className="card-img-h" />
                    <div className="card-content-h">
                      <div>
                        <h3>{fh.name}</h3>
                        <p className="card-loc"><i className="fas fa-map-marker-alt"></i> {fh.location}</p>
                        <p style={{ marginTop: '10px', color: '#10b981', fontWeight: 'bold' }}>
                          <i className="fas fa-star"></i> Click to view reviews
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>

      <button className="fab-btn" onClick={() => setShowAddModal(true)} title="Add New Farmhouse">
        <i className="fas fa-plus"></i>
      </button>

      {showDeleteModal && (
        <div className="modal-overlay" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="modal-content" style={{ maxWidth: '400px', textAlign: 'center' }}>
            <i className="fas fa-exclamation-circle" style={{ fontSize: '3rem', color: '#ef4444', marginBottom: '15px' }}></i>
            <h2>Delete Property?</h2>
            <p>This action will permanently remove your farmhouse listing.</p>
            <div className="form-buttons" style={{ marginTop: '20px', gap: '10px' }}>
              <button className="btn-secondary" onClick={() => setShowDeleteModal(null)}>Cancel</button>
              <button className="btn-primary-form" style={{ background: '#ef4444' }} onClick={() => handleDelete(showDeleteModal)}>Delete Now</button>
            </div>
          </div>
        </div>
      )}

      {showEditModal && (
        <div className="modal-overlay" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div className="modal-content" style={{ width: '100%', maxWidth: '700px', maxHeight: '90vh', overflowY: 'auto', padding: '30px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2>Edit Property</h2>
              <button className="close-btn" onClick={() => setShowEditModal(null)}>&times;</button>
            </div>
            <form className="farmhouse-form" onSubmit={handleEditSubmit}>
              <div className="form-group">
                <label>Farmhouse Name</label>
                <input type="text" name="name" value={editFormData.name} onChange={handleEditChange} required />
              </div>
              <div className="form-group">
                <label>Location</label>
                <input type="text" name="location" value={editFormData.location} onChange={handleEditChange} required />
              </div>
              <div className="form-group full-width">
                <label>Description</label>
                <textarea name="description" value={editFormData.description} onChange={handleEditChange} required rows="3" />
              </div>
              <div className="form-group">
                <label>Price per Night (₹)</label>
                <input type="number" name="price" value={editFormData.price} onChange={handleEditChange} required />
              </div>
              <div className="form-group">
                <label>Number of Rooms</label>
                <input type="number" name="rooms" value={editFormData.rooms} onChange={handleEditChange} required />
              </div>
              <div className="form-group full-width">
                <label>Amenities (comma-separated)</label>
                <input type="text" name="amenities" value={editFormData.amenities} onChange={handleEditChange} />
              </div>
              <div className="image-upload-wrapper full-width">
                <label>Update Photo</label>
                <div className="image-dropzone" style={{ padding: '20px', minHeight: '100px' }}>
                  <i className="fas fa-cloud-upload-alt"></i>
                  <p className="hint">Click to upload new image</p>
                  <input type="file" onChange={handleEditImageChange} accept="image/*" />
                </div>
                {editPreview && (
                  <div className="preview-container" style={{ marginTop: '10px', height: '150px' }}>
                    <img src={editPreview} alt="Preview" style={{ height: '100%', objectFit: 'cover', borderRadius: '8px' }} />
                  </div>
                )}
              </div>
              <div className="form-buttons full-width" style={{ marginTop: '20px' }}>
                <button type="button" className="btn-secondary" onClick={() => setShowEditModal(null)}>Cancel</button>
                <button type="submit" className="btn-primary-form" disabled={editLoading}>
                  {editLoading ? 'Updating...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {showAddModal && (
        <div className="modal-overlay" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div className="modal-content" style={{ width: '100%', maxWidth: '700px', maxHeight: '90vh', overflowY: 'auto', padding: '30px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2>Add New Property</h2>
              <button className="close-btn" onClick={() => setShowAddModal(false)}>&times;</button>
            </div>
            <form className="farmhouse-form" onSubmit={handleAddSubmit}>
              <div className="form-group">
                <label>Farmhouse Name</label>
                <input type="text" name="name" value={addFormData.name} onChange={handleAddChange} required placeholder="The Royal Estate" />
              </div>
              <div className="form-group">
                <label>Location</label>
                <input type="text" name="location" value={addFormData.location} onChange={handleAddChange} required placeholder="Lonavala, Maharashtra" />
              </div>
              <div className="form-group full-width">
                <label>Description</label>
                <textarea name="description" value={addFormData.description} onChange={handleAddChange} required rows="3" placeholder="Tell guests what makes your place unique..." />
              </div>
              <div className="form-group">
                <label>Price per Night (₹)</label>
                <input type="number" name="price" value={addFormData.price} onChange={handleAddChange} required placeholder="5000" />
              </div>
              <div className="form-group">
                <label>Number of Rooms</label>
                <input type="number" name="rooms" value={addFormData.rooms} onChange={handleAddChange} required placeholder="3" />
              </div>
              <div className="form-group full-width">
                <label>Amenities (comma-separated)</label>
                <input type="text" name="amenities" value={addFormData.amenities} onChange={handleAddChange} placeholder="WiFi, Pool, AC, Kitchen, Parking" />
              </div>
              <div className="image-upload-wrapper full-width">
                <label>Property Photo</label>
                <div className="image-dropzone" style={{ padding: '20px', minHeight: '100px' }}>
                  <i className="fas fa-cloud-upload-alt"></i>
                  <p className="hint">Click or drag to upload property image</p>
                  <input type="file" onChange={handleAddImageChange} accept="image/*" required />
                </div>
                {addPreview && (
                  <div className="preview-container" style={{ marginTop: '10px', height: '150px' }}>
                    <img src={addPreview} alt="Preview" style={{ height: '100%', objectFit: 'cover', borderRadius: '8px' }} />
                  </div>
                )}
              </div>
              <div className="form-buttons full-width" style={{ marginTop: '20px' }}>
                <button type="button" className="btn-secondary" onClick={() => setShowAddModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary-form" disabled={addLoading}>
                  {addLoading ? 'Publishing...' : 'Publish Farmhouse'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showReviewsModal && (
        <div className="modal-overlay" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div className="modal-content" style={{ width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto', padding: '30px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div>
                <h2>{showReviewsModal.name} Reviews</h2>
                <p style={{ color: '#64748b', fontSize: '0.9rem' }}><i className="fas fa-map-marker-alt"></i> {showReviewsModal.location}</p>
              </div>
              <button className="close-btn" onClick={() => setShowReviewsModal(null)}>&times;</button>
            </div>
            
            <div className="reviews-list" style={{ marginTop: '20px' }}>
              {(!showReviewsModal.reviews || showReviewsModal.reviews.length === 0) ? (
                <div style={{ textAlign: 'center', padding: '40px 0' }}>
                  <i className="fas fa-comment-slash" style={{ fontSize: '3rem', color: '#cbd5e1', marginBottom: '15px' }}></i>
                  <h3 style={{ color: '#64748b' }}>No Reviews Yet</h3>
                  <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>This property hasn't received any reviews.</p>
                </div>
              ) : (
                showReviewsModal.reviews.map((review, index) => (
                  <div key={index} style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', marginBottom: '15px', border: '1px solid #f1f5f9' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                      <strong style={{ color: '#1e293b' }}>{review.user?.name || 'Guest'}</strong>
                      <div style={{ color: '#f59e0b' }}>
                        {[...Array(5)].map((_, i) => (
                          <i key={i} className={i < review.rating ? "fas fa-star" : "far fa-star"} style={{ marginLeft: '2px' }}></i>
                        ))}
                      </div>
                    </div>
                    <p style={{ color: '#475569', fontSize: '0.95rem', lineHeight: '1.5' }}>"{review.comment}"</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default Owner;