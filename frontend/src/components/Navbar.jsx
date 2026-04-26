import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import '../index.css';
import './navbar.css';

const Navbar = ({ handleLogout, user, onSearch, searchResults, onSearchResultClick, onSearchSubmit, onContactClick }) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const profileRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  const isOwner = user?.role === 'owner';
  const isAdmin = user?.role === 'admin';

  // Handle Search Input Change
  const handleSearchChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    onSearch?.(query);
  };

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <nav className="navbar">
      <div className="navbar-container">
        
        {/* Logo - Left Side */}
        <div className="navbar-brand">
          Farmhouse<span>Hub</span>
        </div>

        {/* Center Section: Separate Nav Capsule and Search Bar */}
        <div className="nav-center-wrapper">
          {/* Navigation Pill Capsule (Only Anchor Tags) */}
          <div className="nav-pill-capsule">
            <div className="nav-links">
              <NavLink 
                to={isOwner ? "/owner" : isAdmin ? "/admin" : "/dashboard"} 
                className={({ isActive }) => `nav-link ${isActive && location.hash !== '#footer' ? 'active' : ''}`}
                end
              >
                <span>HOME</span>
              </NavLink>

              {isOwner ? (
                <>
                  <NavLink to="/booked-properties" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                    <span>BOOKINGS</span>
                  </NavLink>
                </>
              ) : isAdmin ? (
                <>
                  <NavLink to="/all-properties" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                    <span>PROPERTIES</span>
                  </NavLink>
                </>
              ) : (
                <>
                  <NavLink to="/all-properties" className={({ isActive }) => `nav-link ${isActive && location.hash !== '#footer' ? 'active' : ''}`}>
                    <span>EXPLORE</span>
                  </NavLink>
                  <NavLink to="/booking" className={({ isActive }) => `nav-link ${isActive && location.hash !== '#footer' ? 'active' : ''}`}>
                    <span>MY BOOKINGS</span>
                  </NavLink>
                  <a 
                    href="#footer" 
                    className={`nav-link ${location.hash === '#footer' ? 'active' : ''}`}
                    onClick={(e) => {
                      e.preventDefault();
                      const footer = document.getElementById('footer');
                      if (footer) {
                        footer.scrollIntoView({ behavior: 'smooth' });
                        if (location.hash !== '#footer') {
                          navigate(location.pathname + '#footer');
                        }
                      }
                    }}
                  >
                    <span>CONTACT</span>
                  </a>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Profile */}
        <div className="navbar-right">
          <div className="user-profile-container" ref={profileRef}>
            <button 
              className="user-profile-btn" 
              onClick={() => setIsProfileOpen(!isProfileOpen)}
            >
              <div className="profile-image-container">
                {user?.avatar ? (
                  <img src={user.avatar} alt={user.name} className="profile-image" />
                ) : (
                  <i className="fas fa-user-circle"></i>
                )}
              </div>
              <span className="username-text">ACCOUNT</span>
              <i className={`fas fa-chevron-down dropdown-arrow ${isProfileOpen ? 'open' : ''}`}></i>
            </button>

            {isProfileOpen && (
              <div className="profile-dropdown">
                <div className="profile-info">
                  <p className="profile-name">{user?.name}</p>
                  <p className="profile-email">{user?.email}</p>
                  <p className="profile-role">Role: {user?.role}</p>
                </div>
                <button className="logout-btn" onClick={handleLogout}>
                  <i className="fas fa-sign-out-alt"></i> Logout
                </button>
              </div>
            )}
          </div>
        </div>

      </div>
    </nav>
  );
};

export default Navbar;