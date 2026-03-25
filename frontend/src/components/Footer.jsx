import './footer.css';
import { useState } from 'react';

const Footer = () => {
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [feedbackData, setFeedbackData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [feedbackMessage, setFeedbackMessage] = useState({ text: '', type: '' });

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!feedbackData.name || !feedbackData.email || !feedbackData.message) {
      setFeedbackMessage({ text: 'Please fill in all fields', type: 'error' });
      return;
    }

    try {
      console.log('Feedback submitted:', feedbackData);
      
      // Simulate API call
      setFeedbackMessage({ text: 'Thank you for your feedback!', type: 'success' });
      
      // Reset form
      setFeedbackData({
        name: '',
        email: '',
        message: ''
      });
      
      // Hide form after successful submission
      setTimeout(() => {
        setShowFeedbackForm(false);
        setFeedbackMessage({ text: '', type: '' });
      }, 3000);
      
    } catch (error) {
      setFeedbackMessage({ text: 'Failed to send feedback. Please try again.', type: 'error' });
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFeedbackData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <footer className="footer" id="footer">
      {/* Feedback Form Modal */}
      {showFeedbackForm && (
        <div className="feedback-modal-overlay" onClick={() => setShowFeedbackForm(false)}>
          <div className="feedback-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="feedback-modal-header">
              <h3>Send Us Your Feedback</h3>
              <button 
                className="close-feedback-btn"
                onClick={() => setShowFeedbackForm(false)}
              >
                ×
              </button>
            </div>
            
            {feedbackMessage.text && (
              <div className={`feedback-message ${feedbackMessage.type}`}>
                {feedbackMessage.text}
              </div>
            )}
            
            <form onSubmit={handleFeedbackSubmit} className="feedback-form">
              <div className="form-group">
                <label htmlFor="name">Your Name</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={feedbackData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="email">Your Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={feedbackData.email}
                  onChange={handleInputChange}
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="message">Your Message</label>
                <textarea
                  id="message"
                  name="message"
                  value={feedbackData.message}
                  onChange={handleInputChange}
                  rows="4"
                  placeholder="Tell us about your experience or suggestions..."
                  required
                />
              </div>
              
              <div className="feedback-buttons">
                <button 
                  type="button" 
                  className="cancel-feedback-btn"
                  onClick={() => setShowFeedbackForm(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="submit-feedback-btn">
                  Send Feedback
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="footer-content">
        <div className="footer-section">
          <h3>Farmhouse Rentals</h3>
          <p>Your perfect countryside getaway experience, crafted with care.</p>
        </div>
        
        <div className="footer-section">
          <h4>Quick Links</h4>
          <ul>
            <li><a href="/">Home</a></li>
            <li><a href="/about">About Us</a></li>
            <li><a href="#footer" onClick={() => setShowFeedbackForm(true)}>Contact & Feedback</a></li>
            <li><a href="/faq">FAQ</a></li>
          </ul>
        </div>
        
        <div className="footer-section">
          <h4>Contact Info</h4>
          <p>Email: info@farmhouserentals.com</p>
          <p>Phone: +1 (555) 123-4567</p>
          <p>Address: 123 Countryside Lane, Rural Town</p>
        </div>
        
        <div className="footer-section">
          <h4>Follow Us</h4>
          <div className="social-icons">
            <a href="#" aria-label="Facebook"><i className="fab fa-facebook-f"></i></a>
            <a href="#" aria-label="Instagram"><i className="fab fa-instagram"></i></a>
            <a href="#" aria-label="Twitter"><i className="fab fa-twitter"></i></a>
            <a href="#" aria-label="Pinterest"><i className="fab fa-pinterest-p"></i></a>
          </div>
          
          {/* Feedback Button */}
          <button 
            className="feedback-btn"
            onClick={() => setShowFeedbackForm(true)}
          >
            Give Feedback
          </button>
        </div>
      </div>
      
      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} Farmhouse Rentals. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;