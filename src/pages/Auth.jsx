
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './Auth.css';

function Auth() {
  const navigate = useNavigate();
  const location = useLocation();

  const isRegisterPage = location.pathname === '/register';

  const [isLogin, setIsLogin] = useState(!isRegisterPage);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));

    setError('');
    setMessage('');
  };

  const switchMode = (loginMode) => {
    setIsLogin(loginMode);
    setError('');
    setMessage('');
    setShowPassword(false);

    setFormData({
      name: '',
      email: '',
      password: ''
    });

    navigate(loginMode ? '/login' : '/register');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setMessage('');

    if (!isLogin && formData.name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    setLoading(true);

    try {
      const endpoint = isLogin ? 'login' : 'register';

      const response = await fetch(
        `http://localhost:5000/api/auth/${endpoint}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: formData.name.trim(),
            email: formData.email.trim().toLowerCase(),
            password: formData.password
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Authentication failed.'
        );
      }

      if (!data.token || !data.user) {
        throw new Error('Invalid server response. Please try again.');
      }

      // SAVE AUTHENTICATED USER
      localStorage.setItem('cadsync_token', data.token);
      localStorage.setItem(
        'cadsync_user',
        JSON.stringify(data.user)
      );

      localStorage.setItem(
        'cadsync_name',
        data.user.name || 'User'
      );

      localStorage.setItem(
        'cadsync_role',
        data.user.role || 'user'
      );

      // UPDATE APP COMPONENT
      window.dispatchEvent(
        new Event('cadsync-auth-updated')
      );

      setMessage(data.message || 'Authentication successful.');

      // OPEN DASHBOARD
      navigate('/', { replace: true });

    } catch (err) {
      console.error('Authentication Error:', err);

      setError(
        err.message ||
        'Unable to connect to CADSYNC server. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">

      {/* LEFT BRANDING SECTION */}
      <div className="auth-left">

        <div className="auth-brand">
          <div className="auth-brand-icon">C</div>

          <span>
            CAD<span>SYNC</span>
          </span>
        </div>

        <div className="auth-intro">

          <span className="auth-eyebrow">
            COLLABORATIVE CAD WORKSPACE
          </span>

          <h1>
            Design better.
            <br />
            <span>Build together.</span>
          </h1>

          <p>
            A smarter workspace for 3D model viewing,
            design collaboration, version comparison
            and project management.
          </p>

          <div className="auth-features">

            <div>
              <span>01</span>
              <p>Advanced 3D Model Viewer</p>
            </div>

            <div>
              <span>02</span>
              <p>Real-time Design Collaboration</p>
            </div>

            <div>
              <span>03</span>
              <p>Version History & Annotations</p>
            </div>

          </div>

        </div>

        <div className="auth-footer">
          CADSYNC © 2027 · Engineering Collaboration Platform
        </div>

      </div>

      {/* RIGHT AUTHENTICATION SECTION */}
      <div className="auth-right">

        <div className="auth-form-container">

          <div className="auth-mobile-brand">
            CAD<span>SYNC</span>
          </div>

          <div className="auth-heading">

            <span className="auth-eyebrow">
              {isLogin ? 'WELCOME BACK' : 'GET STARTED'}
            </span>

            <h2>
              {isLogin
                ? 'Sign in to your workspace'
                : 'Create your account'}
            </h2>

            <p>
              {isLogin
                ? 'Enter your credentials to access CADSYNC.'
                : 'Set up your account and start collaborating.'}
            </p>

          </div>

          {/* LOGIN / REGISTER SWITCH */}
          <div className="auth-switch">

            <button
              type="button"
              className={isLogin ? 'active' : ''}
              onClick={() => switchMode(true)}
            >
              Sign In
            </button>

            <button
              type="button"
              className={!isLogin ? 'active' : ''}
              onClick={() => switchMode(false)}
            >
              Create Account
            </button>

          </div>

          {/* AUTH FORM */}
          <form onSubmit={handleSubmit}>

            {!isLogin && (
              <div className="auth-field">

                <label htmlFor="auth-name">
                  Full Name
                </label>

                <input
                  id="auth-name"
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  autoComplete="name"
                  minLength={2}
                  maxLength={60}
                  required
                />

              </div>
            )}

            <div className="auth-field">

              <label htmlFor="auth-email">
                Email Address
              </label>

              <input
                id="auth-email"
                type="email"
                name="email"
                placeholder="name@company.com"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />

            </div>

            <div className="auth-field">

              <label htmlFor="auth-password">
                Password
              </label>

              <div className="auth-password">

                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete={
                    isLogin
                      ? 'current-password'
                      : 'new-password'
                  }
                  minLength={8}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>

              </div>

              {!isLogin && (
                <p className="auth-password-hint">
                  Use at least 8 characters for your password.
                </p>
              )}

            </div>

            {isLogin && (
              <div className="auth-options">
                <span>Secure account access</span>
                <span>JWT Protected</span>
              </div>
            )}

            {/* ERROR MESSAGE */}
            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            {/* SUCCESS MESSAGE */}
            {message && (
              <div className="auth-success" role="status">
                {message}
              </div>
            )}

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading
                ? 'Please wait...'
                : isLogin
                  ? 'Sign In to CADSYNC'
                  : 'Create My Account'}
            </button>

          </form>

          <div className="auth-bottom">
            By continuing, you agree to use CADSYNC
            responsibly and keep your account secure.
          </div>

        </div>

      </div>

    </div>
  );
}

export default Auth;
