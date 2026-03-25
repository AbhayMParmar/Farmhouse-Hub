import { NavLink } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import '../index.css';

const Navbar = ({ handleLogout, toggleSidebar, user, currentPath, onSearch, searchResults, onSearchResultClick, onSearchSubmit, onContactClick }) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [profileImage, setProfileImage] = useState(null);
  const searchContainerRef = useRef(null);
  const fileInputRef = useRef(null);

  const toggleProfile = () => {
    setIsProfileOpen(!isProfileOpen);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  // Check if Authentication
  const isOwner = user?.role === 'owner';
  const isAdmin = user?.role === 'admin';
  const isUser = user?.role === 'user';

  // Load profile image from localStorage 
  useEffect(() => {
    const savedProfileImage = localStorage.getItem('userProfileImage');
    if (savedProfileImage) {
      setProfileImage(savedProfileImage);
    }
  }, []);

  // Handle Contact link click - scroll to footer and open feedback form
  const handleContactLinkClick = (e) => {
    if (onContactClick && (window.location.pathname === '/dashboard' || window.location.pathname === '/')) {
      e.preventDefault();
      onContactClick();
    }
    // Close mobile menu if open
    setIsMobileMenuOpen(false);
  };

  // Handle search input change
  const handleSearchChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    
    if (onSearch) {
      onSearch(query);
    }
  };

  // Handle search button click
  const handleSearchButtonClick = () => {
    if (onSearchSubmit && searchQuery.trim()) {
      onSearchSubmit(searchQuery);
    }
  };

  // Handle Enter key press in search input
  const handleSearchKeyPress = (e) => {
    if (e.key === 'Enter' && onSearchSubmit && searchQuery.trim()) {
      onSearchSubmit(searchQuery);
    }
  };

  // Handle profile image upload
  const handleProfileImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
    
      if (!file.type.startsWith('image/')) {
        alert('Please select a valid image file.');
        return;
      }
      
      if (file.size > 5 * 1024 * 1024) {
        alert('Please select an image smaller than 5MB.');
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const imageDataUrl = event.target.result;
        setProfileImage(imageDataUrl);
        localStorage.setItem('userProfileImage', imageDataUrl);
      };
      reader.readAsDataURL(file);
    }
    // Reset file input
    e.target.value = '';
  };

  //remove profile image
  const handleRemoveProfileImage = () => {
    setProfileImage(null);
    localStorage.removeItem('userProfileImage');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleProfileImageClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // Clear search when mobile menu closes
  useEffect(() => {
    if (!isMobileMenuOpen) {
      setSearchQuery('');
    }
  }, [isMobileMenuOpen]);

  return (
    <nav className={`navbar ${isOwner ? 'owner-navbar' : ''}`}>
      <div className="navbar-container">
        {/* Brand Logo - Left side */}
        <div className="navbar-brand">
          Farmhouse<span>Rental</span>
        </div>

        {/* Navigation Links - Centered for owners */}
        <div className={`nav-links ${isMobileMenuOpen ? 'mobile-open' : ''} ${isOwner ? 'owner-nav-links' : ''}`}>
          {/* Home/Dashboard link*/}
          {isOwner ? (
            <NavLink
              to="/owner"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <span>Home</span>
            </NavLink>
          ) : isAdmin ? (
            <NavLink
              to="/admin"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <span>Dashboard</span>
            </NavLink>
          ) : (
            <NavLink
              to="/dashboard"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <span>Home</span>
            </NavLink>
          )}

          {/* All Properties link  */}
          {(isUser || isAdmin) && (
            <NavLink
              to="/all-properties"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <span>All Properties</span>
            </NavLink>
          )}

          {/* Owner-specific links */}
          {isOwner && (
            <>
              <NavLink
                to="/add-property"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <span>Add Property</span>
              </NavLink>
              <NavLink
                to="/booked-properties"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <span>Booking</span>
              </NavLink>
            </>
          )}

          {/* Booking link  */}
          {isUser && (
            <NavLink
              to="/booking" 
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <span>Booking</span>
            </NavLink>
          )}

          {/* Contact link - Show for all roles */}
          {isOwner ? (
            <a
              href="#footer"
              className="nav-link"
              onClick={handleContactLinkClick}
            >
              <span>Contact</span>
            </a>
          ) : (
            <a
              href="#footer"
              className="nav-link"
              onClick={handleContactLinkClick}
            >
              <span>Contact</span>
            </a>
          )}

          {/* Search Bar  */}
          {!isOwner && (
            <div className="search-container" ref={searchContainerRef}>
              <input
                type="text"
                placeholder="Search properties..."
                className="search-input"
                value={searchQuery}
                onChange={handleSearchChange}
                onKeyPress={handleSearchKeyPress}
              />
              <button 
                className="search-button"
                onClick={handleSearchButtonClick}
              >
                <i className="fas fa-search"></i>
              </button>
            </div>
          )}

          {/* Mobile Logout Button  */}
          <button
            onClick={() => {
              handleLogout();
              setIsMobileMenuOpen(false);
            }}
            className="nav-link mobile-logout-btn"
          >
            <span>Logout</span>
          </button>
        </div>

        {/* User Profile Dropdown (Desktop) - Right side */}
        <div className="user-profile-container">
          <button
            onClick={toggleProfile}
            className="user-profile-btn"
          >
            <div className="profile-image-container">
              {profileImage ? (
                <img 
                  src={profileImage} 
                  alt="Profile" 
                  className="profile-image"
                />
              ) : (
                <i className="fas fa-user-circle profile-icon"></i>
              )}
            </div>
            <span className="username-text">{user?.name || 'User'}</span>
            <i className="fas fa-chevron-down dropdown-arrow"></i>
          </button>

          {isProfileOpen && (
            <div className="profile-dropdown">
              <div className="profile-info">
                <div className="profile-name">{user?.name || 'User'}</div>
                <div className="profile-email">{user?.email || 'user@example.com'}</div>
                <div className="profile-role">{user?.role || 'Role'}</div>
              </div>
              
              {/* Profile Image Upload Section */}
              <div className="profile-image-section">
                <div className="profile-image-preview">
                  {profileImage ? (
                    <img 
                      src={profileImage} 
                      alt="Profile Preview" 
                      className="profile-image-preview-img"
                    />
                  ) : (
                    <div className="profile-image-placeholder">
                      <i className="fas fa-user"></i>
                    </div>
                  )}
                </div>
                
                <div className="profile-image-actions">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleProfileImageUpload}
                    accept="image/*"
                    className="profile-image-input"
                  />
                  <button
                    onClick={handleProfileImageClick}
                    className="profile-image-upload-btn"
                  >
                    <i className="fas fa-upload"></i> Upload Image
                  </button>
                  
                  {profileImage && (
                    <button
                      onClick={handleRemoveProfileImage}
                      className="profile-image-remove-btn"
                    >
                      <i className="fas fa-trash"></i> Remove Image
                    </button>
                  )}
                </div>
              </div>
              
              <button
                onClick={handleLogout}
                className="logout-btn"
              >
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>

        {/* Hidden file input for profile image upload */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleProfileImageUpload}
          accept="image/*"
          style={{ display: 'none' }}
        />

        {/* Hamburger Menu Icon  */}
        <button
          className={`hamburger-menu ${isMobileMenuOpen ? 'open' : ''}`}
          onClick={toggleMobileMenu}
          aria-label="Toggle menu"
        >
          <span className="hamburger-line"></span>
          <span className="hamburger-line"></span>
          <span className="hamburger-line"></span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;