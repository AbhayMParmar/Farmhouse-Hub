
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './landing.css';

const Landing = () => {
    const navigate = useNavigate();
    const [farmhouses, setFarmhouses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeCategory, setActiveCategory] = useState('All');
    const featuredSectionRef = useRef(null);

    const categories = ['All', 'Luxury', 'Couple', 'Family', 'Party'];

    useEffect(() => {
        const fetchFarmhouses = async () => {
            try {
                const response = await axios.get('/api/farmhouse');
                setFarmhouses(response.data.farmhouses || []);
            } catch (error) {
                console.error('Error fetching farmhouses:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchFarmhouses();
    }, []);

    const scrollToFeatured = () => {
        const element = featuredSectionRef.current;
        if (element) {
            requestAnimationFrame(() => {
                const offset = 80;
                const elementPosition = element.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - offset;
                window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
            });
        }
    };

    const filteredFarmhouses = activeCategory === 'All' 
        ? farmhouses 
        : farmhouses.filter(farm => farm.description?.toLowerCase().includes(activeCategory.toLowerCase()));

    return (
        <div className="landing-container">
            {/* Glossy Navbar */}
            <nav className="landing-nav">
                <div className="logo">Farm<span>House</span></div>
                <div className="nav-links">
                    <button onClick={() => navigate('/login')} className="nav-btn login-btn">Sign In</button>
                    <button onClick={() => navigate('/register')} className="nav-btn register-btn">Join Now</button>
                </div>
            </nav>

            {/* Immersive Hero with Animated Blobs */}
            <header className="hero-section">
                <div className="hero-circles">
                    <div className="circle c1"></div>
                    <div className="circle c2"></div>
                    <div className="circle c3"></div>
                </div>
                
                <div className="hero-content">
                    <span className="hero-badge pulse">🏡 Discover Your Dream Escape</span>
                    <h1>Experience The <span>Nature</span> In Style</h1>
                    <p>Unlock the doors to handpicked premium farmhouses. Whether it's a family getaway or a romantic escape, we have it all.</p>
                    <div className="hero-actions">
                        <button className="explore-btn" onClick={scrollToFeatured}>Explore Stays</button>
                        
                        {/* New Unique Concept Button: The Magnetic Concierge */}
                        <button className="magnetic-btn" onClick={() => navigate('/register')}>
                            <div className="magnetic-content">
                                <span className="btn-label">Virtual Concierge</span>
                                <span className="btn-hover-label">Join The Club</span>
                            </div>
                            <div className="magnetic-blob"></div>
                        </button>
                    </div>
                </div>
            </header>

            {/* Category Filter */}
            <section className="category-section" ref={featuredSectionRef}>
                <div className="section-header">
                    <h2>Find Your <span>Escape</span></h2>
                    <p>Filter by your favorite stay type</p>
                </div>
                <div className="category-tabs">
                    {categories.map(cat => (
                        <button 
                            key={cat} 
                            className={`cat-tab ${activeCategory === cat ? 'active' : ''}`}
                            onClick={() => setActiveCategory(cat)}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </section>

            {/* Farmhouse Grid */}
            <section className="featured-section">
                {loading ? (
                    <div className="loading-state">
                        <div className="premium-spinner"></div>
                        <p>Curating your perfect views...</p>
                    </div>
                ) : (
                    <div className="farmhouse-grid">
                        {filteredFarmhouses.length > 0 ? (
                            filteredFarmhouses.map((farm) => (
                                <div key={farm._id} className="farm-card">
                                    <div className="farm-image-container">
                                        <img src={farm.image || 'https://images.unsplash.com/photo-1500382017468-9049fed747ef'} alt={farm.name} />
                                        <div className="price-overlay">₹{farm.price}<span>/night</span></div>
                                        <div className="type-badge">{activeCategory !== 'All' ? activeCategory : 'Premium'}</div>
                                    </div>
                                    <div className="farm-details">
                                        <h3>{farm.name}</h3>
                                        <p className="loc"><i className="fas fa-map-marker-alt"></i> {farm.location}</p>
                                        <div className="features">
                                            <span>
                                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8"/><path d="M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4"/><path d="M12 4v16"/><rect width="16" height="6" x="4" y="14" rx="2"/></svg>
                                                {farm.rooms} Rooms
                                            </span>
                                            <span>
                                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>
                                                Free High-Speed WiFi
                                            </span>
                                            <span>
                                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/></svg>
                                                Private Swimming Pool
                                            </span>
                                        </div>
                                        <button className="book-cta" onClick={() => navigate('/login')}>Book Now</button>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="no-data">
                                <h3>No stays found in this category</h3>
                                <p>Try another filter or check back later!</p>
                            </div>
                        )}
                    </div>
                )}
            </section>

            {/* Stats Section */}
            <section className="stats-section">
                <div className="stat-card">
                    <h3>500+</h3>
                    <p>Luxury Properties</p>
                </div>
                <div className="stat-card">
                    <h3>12k+</h3>
                    <p>Happy Guests</p>
                </div>
                <div className="stat-card">
                    <h3>4.9/5</h3>
                    <p>User Rating</p>
                </div>
            </section>

            {/* Proper Premium Footer */}
            <footer className="advanced-footer">
                <div className="footer-grid">
                    <div className="footer-brand">
                        <div className="logo white">Farm<span>House</span></div>
                        <p>The leading marketplace for elite farmhouse rentals and nature escapes worldwide.</p>
                        <div className="social-links">
                            <a href="#"><i className="fab fa-instagram"></i></a>
                            <a href="#"><i className="fab fa-facebook"></i></a>
                            <a href="#"><i className="fab fa-twitter"></i></a>
                        </div>
                    </div>
                    <div className="footer-links">
                        <h4>Explore</h4>
                        <ul>
                            <li><a href="#">Featured Stays</a></li>
                            <li><a href="#">New On Platform</a></li>
                            <li><a href="#">Partner With Us</a></li>
                            <li><a href="#">Travel Guides</a></li>
                        </ul>
                    </div>
                    <div className="footer-links">
                        <h4>Company</h4>
                        <ul>
                            <li><a href="#">About Us</a></li>
                            <li><a href="#">Careers</a></li>
                            <li><a href="#">Terms of Service</a></li>
                            <li><a href="#">Privacy Policy</a></li>
                        </ul>
                    </div>
                    <div className="footer-newsletter">
                        <h4>Stay Updated</h4>
                        <p>Subscribe for exclusive offers and news.</p>
                        <div className="subscribe-box">
                            <input type="email" placeholder="Your Email" />
                            <button>Join</button>
                        </div>
                    </div>
                </div>
                <div className="footer-bottom">
                    <p>&copy; 2024 Farmhouse Rental HQ. Made with ❤️ for Nature Lovers.</p>
                </div>
            </footer>
        </div>
    );
};

export default Landing;
