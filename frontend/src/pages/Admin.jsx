import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useState, useEffect } from 'react';
import './admin.css';

const Admin = ({ user, setUser }) => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalFarmhouses: 0,
    totalUsers: 0,
    totalOwners: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeView, setActiveView] = useState('dashboard');
  const [farmhouses, setFarmhouses] = useState([]);
  const [users, setUsers] = useState([]);
  const [owners, setOwners] = useState([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const response = await axios.get('/api/admin/stats', {
          withCredentials: true
        });

        if (response.data.success) {
          setStats({
            totalFarmhouses: response.data.stats.totalFarmhouses || 0,
            totalUsers: response.data.stats.totalUsers || 0,
            totalOwners: response.data.stats.totalOwners || 0,
          });
        } else {
          setError('Failed to fetch statistics');
        }
      } catch (error) {
        console.error('Failed to fetch stats:', error);
        setError('Error loading dashboard statistics');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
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

  const fetchFarmhouses = async () => {
    try {
      setDetailLoading(true);
      const response = await axios.get('/api/admin/farmhouses', {
        withCredentials: true
      });

      if (response.data.success) {
        setFarmhouses(response.data.farmhouses || []);
        setActiveView('farmhouses');
      } else {
        setError('Failed to fetch farmhouses');
      }
    } catch (error) {
      console.error('Failed to fetch farmhouses:', error);
      setError('Error loading farmhouses');
    } finally {
      setDetailLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      setDetailLoading(true);
      const response = await axios.get('/api/admin/users', {
        withCredentials: true
      });

      if (response.data.success) {
        setUsers(response.data.users || []);
        setActiveView('users');
      } else {
        setError('Failed to fetch users');
      }
    } catch (error) {
      console.error('Failed to fetch users:', error);
      setError('Error loading users');
    } finally {
      setDetailLoading(false);
    }
  };

  const fetchOwners = async () => {
    try {
      setDetailLoading(true);
      const response = await axios.get('/api/admin/owners', {
        withCredentials: true
      });

      if (response.data.success) {
        setOwners(response.data.owners || []);
        setActiveView('owners');
      } else {
        setError('Failed to fetch owners');
      }
    } catch (error) {
      console.error('Failed to fetch owners:', error);
      setError('Error loading owners');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`Are you sure you want to delete user "${userName}"? This action cannot be undone.`)) {
      return;
    }

    try {
      setDeleteLoading(userId);
      const response = await axios.delete(`/api/admin/users/${userId}`, {
        withCredentials: true
      });

      if (response.data.success) {
        setUsers(users.filter(user => user._id !== userId));
        // Update stats
        setStats(prev => ({
          ...prev,
          totalUsers: prev.totalUsers - 1
        }));
        setError('');
      } else {
        setError('Failed to delete user');
      }
    } catch (error) {
      console.error('Failed to delete user:', error);
      setError('Error deleting user');
    } finally {
      setDeleteLoading(null);
    }
  };

  const handleDeleteOwner = async (ownerId, ownerName) => {
    if (!window.confirm(`Are you sure you want to delete owner "${ownerName}"? This will also delete all their farmhouses. This action cannot be undone.`)) {
      return;
    }

    try {
      setDeleteLoading(ownerId);
      const response = await axios.delete(`/api/admin/owners/${ownerId}`, {
        withCredentials: true
      });

      if (response.data.success) {
        setOwners(owners.filter(owner => owner._id !== ownerId));
        // Update stats
        setStats(prev => ({
          ...prev,
          totalOwners: prev.totalOwners - 1
        }));
        setError('');
      } else {
        setError('Failed to delete owner');
      }
    } catch (error) {
      console.error('Failed to delete owner:', error);
      setError('Error deleting owner');
    } finally {
      setDeleteLoading(null);
    }
  };

  const handleBackToDashboard = () => {
    setActiveView('dashboard');
    setError('');
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="admin-page">
        <nav className="admin-navbar">
          <div className="navbar-container">
            <div className="navbar-brand">Admin Dashboard</div>
            <div className="navbar-menu">
              <span className="navbar-user">Hello, {user.name} (Admin)</span>
              <button className="logout-btn" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </div>
        </nav>
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading dashboard statistics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      {/* Admin Navbar - Fixed at top */}
      <nav className="admin-navbar">
        <div className="navbar-container">
          <div className="navbar-brand">Admin Dashboard</div>
          <div className="navbar-menu">
            <span className="navbar-user">Hello, {user.name} (Admin)</span>
            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content Area - Scrollable */}
      <main className="admin-main-content">
        {/* Error Message */}
        {error && (
          <div className="error-message">
            <p>{error}</p>
          </div>
        )}

        {/* Dashboard View - Only Quick Stats */}
        {activeView === 'dashboard' && (
          <div className="dashboard-content">
            {/* Quick Stats Section Only */}
            <section className="quick-stats-section">
              <div className="section-header">
                <h2>Admin Dashboard</h2>
                <p>Quick overview of your platform</p>
              </div>
              <div className="quick-stats">
                <div className="stat-card clickable" onClick={fetchFarmhouses}>
                  <div className="stat-icon">🏡</div>
                  <h3>Total Farmhouses</h3>
                  <p>{stats.totalFarmhouses}</p>
                  <small>Click to view all farmhouses</small>
                </div>
                <div className="stat-card clickable" onClick={fetchUsers}>
                  <div className="stat-icon">👥</div>
                  <h3>Total Users</h3>
                  <p>{stats.totalUsers}</p>
                  <small>Click to view all users</small>
                </div>
                <div className="stat-card clickable" onClick={fetchOwners}>
                  <div className="stat-icon">👨‍💼</div>
                  <h3>Total Owners</h3>
                  <p>{stats.totalOwners}</p>
                  <small>Click to view all owners</small>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* Farmhouses Detail View */}
        {activeView === 'farmhouses' && (
          <div className="detail-view">
            <div className="detail-header">
              <button className="back-btn" onClick={handleBackToDashboard}>
                ← Back to Dashboard
              </button>
              <div className="detail-title">
                <h2>All Farmhouses</h2>
                <p>Total: {farmhouses.length} properties</p>
              </div>
            </div>

            {detailLoading ? (
              <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Loading farmhouses...</p>
              </div>
            ) : (
              <div className="detail-content">
                {farmhouses.length === 0 ? (
                  <div className="no-data">
                    <div className="no-data-icon">🏡</div>
                    <h3>No Farmhouses Found</h3>
                    <p>There are no farmhouses registered in the system yet.</p>
                  </div>
                ) : (
                  <div className="farmhouses-grid-container">
                    {/* UPDATED: Using 3-column grid layout */}
                    <div className="farmhouses-grid">
                      {farmhouses.map(farmhouse => (
                        <div key={farmhouse._id} className="item-card">
                          {farmhouse.image && (
                            <img
                              src={farmhouse.image}
                              alt={farmhouse.name}
                              className="item-image"
                            />
                          )}
                          <div className="item-details">
                            <h3>{farmhouse.name}</h3>
                            <div className="item-info-grid">
                              <div className="info-item">
                                <span className="info-label">Location:</span>
                                <span className="info-value">{farmhouse.location}</span>
                              </div>
                              <div className="info-item">
                                <span className="info-label">Price:</span>
                                <span className="info-value">${farmhouse.price}/night</span>
                              </div>
                              <div className="info-item">
                                <span className="info-label">Rooms:</span>
                                <span className="info-value">{farmhouse.rooms}</span>
                              </div>
                              <div className="info-item">
                                <span className="info-label">Rating:</span>
                                <span className="info-value">{farmhouse.rating} ⭐</span>
                              </div>
                              <div className="info-item full-width">
                                <span className="info-label">Amenities:</span>
                                <span className="info-value">{farmhouse.amenities?.join(', ') || 'None'}</span>
                              </div>
                              <div className="info-item">
                                <span className="info-label">Owner:</span>
                                <span className="info-value">{farmhouse.owner?.name || 'N/A'}</span>
                              </div>
                              <div className="info-item">
                                <span className="info-label">Created:</span>
                                <span className="info-value">{formatDate(farmhouse.createdAt)}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Users Detail View */}
        {activeView === 'users' && (
          <div className="detail-view">
            <div className="detail-header">
              <button className="back-btn" onClick={handleBackToDashboard}>
                ← Back to Dashboard
              </button>
              <div className="detail-title">
                <h2>All Users</h2>
                <p>Total: {users.length} regular users</p>
              </div>
            </div>

            {detailLoading ? (
              <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Loading users...</p>
              </div>
            ) : (
              <div className="detail-content">
                {users.length === 0 ? (
                  <div className="no-data">
                    <div className="no-data-icon">👥</div>
                    <h3>No Users Found</h3>
                    <p>There are no regular users registered in the system yet.</p>
                  </div>
                ) : (
                  <div className="items-table-container">
                    <div className="table-responsive">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Role</th>
                            <th>Joined Date</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {users.map(user => (
                            <tr key={user._id}>
                              <td className="user-name">
                                <div className="user-avatar">
                                  {user.name.charAt(0).toUpperCase()}
                                </div>
                                {user.name}
                              </td>
                              <td>{user.email}</td>
                              <td>{user.phone}</td>
                              <td>
                                <span className={`role-badge role-${user.role}`}>
                                  {user.role}
                                </span>
                              </td>
                              <td>{formatDate(user.createdAt)}</td>
                              <td>
                                <button
                                  className="delete-btn"
                                  onClick={() => handleDeleteUser(user._id, user.name)}
                                  disabled={deleteLoading === user._id}
                                >
                                  {deleteLoading === user._id ? 'Deleting...' : 'Delete'}
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Owners Detail View */}
        {activeView === 'owners' && (
          <div className="detail-view">
            <div className="detail-header">
              <button className="back-btn" onClick={handleBackToDashboard}>
                ← Back to Dashboard
              </button>
              <div className="detail-title">
                <h2>All Owners</h2>
                <p>Total: {owners.length} property owners</p>
              </div>
            </div>

            {detailLoading ? (
              <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Loading owners...</p>
              </div>
            ) : (
              <div className="detail-content">
                {owners.length === 0 ? (
                  <div className="no-data">
                    <div className="no-data-icon">👨‍💼</div>
                    <h3>No Owners Found</h3>
                    <p>There are no property owners registered in the system yet.</p>
                  </div>
                ) : (
                  <div className="items-table-container">
                    <div className="table-responsive">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Role</th>
                            <th>Joined Date</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {owners.map(owner => (
                            <tr key={owner._id}>
                              <td className="user-name">
                                <div className="user-avatar owner-avatar">
                                  {owner.name.charAt(0).toUpperCase()}
                                </div>
                                {owner.name}
                              </td>
                              <td>{owner.email}</td>
                              <td>{owner.phone}</td>
                              <td>
                                <span className="role-badge role-owner">
                                  {owner.role}
                                </span>
                              </td>
                              <td>{formatDate(owner.createdAt)}</td>
                              <td>
                                <button
                                  className="delete-btn"
                                  onClick={() => handleDeleteOwner(owner._id, owner.name)}
                                  disabled={deleteLoading === owner._id}
                                >
                                  {deleteLoading === owner._id ? 'Deleting...' : 'Delete'}
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default Admin;