import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import './auth.css';

const LoadingOverlay = () => (
  <div className="loading-overlay">
    <div className="advanced-loader">
      <div className="circle"></div>
      <div className="circle"></div>
      <div className="circle"></div>
      <div className="text">Authenticating...</div>
    </div>
  </div>
);

const Auth = ({ setUser }) => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [isFlipped, setIsFlipped] = useState(location.pathname === '/register');
  
  // Login States
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginSuccess, setLoginSuccess] = useState('');
  
  // Register States
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [role, setRole] = useState('');
  const [regError, setRegError] = useState('');
  const [regSuccess, setRegSuccess] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Only add class for specific styling needs if any, 
    // but the wrapper div handles most things now.
    document.body.classList.add('auth-active');
    return () => document.body.classList.remove('auth-active');
  }, []);

  useEffect(() => {
    setIsFlipped(location.pathname === '/register');
    setLoginError('');
    setLoginSuccess('');
    setRegError('');
    setRegSuccess('');
  }, [location.pathname]);

  const handleFlip = (toRegister) => {
    setIsFlipped(toRegister);
    navigate(toRegister ? '/register' : '/login');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setIsLoading(true);

    try {
      const response = await axios.post(
        '/api/user/login',
        { email: loginEmail, password: loginPassword },
        { withCredentials: true }
      );
      setUser(response.data.user);
      setLoginSuccess('Login successful!');
      
      setTimeout(() => {
        const target = response.data.user.role === 'admin' ? '/admin' :
                       response.data.user.role === 'owner' ? '/owner' : '/dashboard';
        navigate(target);
      }, 1500);
      
    } catch (error) {
      setLoginError(error.response?.data?.message || 'Invalid email or password.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegError('');
    setRegSuccess('');
    setIsLoading(true);

    try {
      await axios.post('/api/user/register',
        {
          name: `${firstName} ${lastName}`,
          email: regEmail,
          phone,
          password: regPassword,
          role
        },
        { withCredentials: true }
      );
      setRegSuccess('Registration successful!');
      setTimeout(() => handleFlip(false), 2000);
    } catch (error) {
      setRegError(error.response?.data?.message || 'Registration failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page-wrapper">
      {isLoading && <LoadingOverlay />}
      
      {/* Background Animations */}
      <div className="auth-bg-animations">
        <div className="shape shape-1"></div>
        <div className="shape shape-2"></div>
        <div className="shape shape-3"></div>
        <div className="shape shape-4"></div>
      </div>

      <div className={`auth-container ${isFlipped ? 'right-panel-active' : ''}`} id="container">
        
        {/* SIGN UP CONTAINER */}
        <div className="form-container sign-up-container">
          <form onSubmit={handleRegister} className="auth-form">
            <h1>Create Account</h1>
            <p>Join us today</p>
            
            {regError && <div className="message error">{regError}</div>}
            {regSuccess && <div className="message success">{regSuccess}</div>}

            <div className="name-fields">
              <div className="form-group">
                <label>First Name</label>
                <input type="text" className="form-input" placeholder="First name" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Last Name</label>
                <input type="text" className="form-input" placeholder="Last name" value={lastName} onChange={(e) => setLastName(e.target.value)} />
              </div>
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input type="email" className="form-input" placeholder="Enter your email" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} />
            </div>

            <div className="form-group">
              <label>Phone Number</label>
              <input type="tel" className="form-input" placeholder="10-digit number" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))} />
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className="password-input-wrapper">
                <input type={showRegPassword ? "text" : "password"} className="form-input" placeholder="Create password" value={regPassword} onChange={(e) => setRegPassword(e.target.value)} />
                <button type="button" className="password-toggle" onClick={() => setShowRegPassword(!showRegPassword)}>
                  {showRegPassword ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.52 13.52 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/></svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
                  )}
                </button>
              </div>
              <p className="input-hint">Use 6-10 characters</p>
            </div>

            <div className="form-group">
              <label>Role</label>
              <select className="form-select" value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="">Select your role</option>
                <option value="user">User</option>
                <option value="owner">Owner</option>
              </select>
            </div>

            <button type="submit" className="btn-primary" disabled={isLoading}>
              Register Now
            </button>
            <div className="auth-switch-mobile">
              Already have an account? <button type="button" onClick={() => handleFlip(false)}>Sign in instead</button>
            </div>
            <button type="button" className="back-home-link" onClick={() => navigate('/')}>
              Back to Home
            </button>
          </form>
        </div>

        {/* SIGN IN CONTAINER */}
        <div className="form-container sign-in-container">
          <form onSubmit={handleLogin} className="auth-form">
            <h1>Welcome Back</h1>
            <p>Sign in to your account</p>
            
            {loginError && <div className="message error">{loginError}</div>}
            {loginSuccess && <div className="message success">{loginSuccess}</div>}

            <div className="form-group">
              <label>Email Address</label>
              <input type="email" className="form-input" placeholder="Enter your email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} />
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className="password-input-wrapper">
                <input type={showLoginPassword ? "text" : "password"} className="form-input" placeholder="Enter your password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} />
                <button type="button" className="password-toggle" onClick={() => setShowLoginPassword(!showLoginPassword)}>
                  {showLoginPassword ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.52 13.52 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/></svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
                  )}
                </button>
              </div>
              <p className="input-hint">Password must be 6-10 characters</p>
            </div>

            <button type="submit" className="btn-primary" disabled={isLoading}>
              Login
            </button>
            <div className="auth-switch-mobile">
              Don't have an account? <button type="button" onClick={() => handleFlip(true)}>Create account</button>
            </div>
            <button type="button" className="back-home-link" onClick={() => navigate('/')}>
              Back to Home
            </button>
          </form>
        </div>

        {/* OVERLAY CONTAINER */}
        <div className="overlay-container">
          <div className="overlay">
            <div className="overlay-panel overlay-left">
              <h2>Join Our Community</h2>
              <h1>Welcome Back!</h1>
              <p>To keep connected with us please login with your personal info</p>
              <button type="button" className="btn-ghost" id="signIn" onClick={() => handleFlip(false)}>Sign In</button>
            </div>
            <div className="overlay-panel overlay-right">
              <h2>Access Your Dashboard</h2>
              <h1>Hello, Friend!</h1>
              <p>Enter your personal details and start your journey with us</p>
              <button type="button" className="btn-ghost" id="signUp" onClick={() => handleFlip(true)}>Create Account</button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Auth;
