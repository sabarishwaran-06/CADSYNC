
import { useState, useEffect, useRef } from 'react';
import {
  Routes,
  Route,
  NavLink,
  Navigate,
  useNavigate
} from 'react-router-dom';

import './App.css';

import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import Viewer from './pages/Viewer';
import Compare from './pages/Compare';
import AnnotationsPage from './pages/AnnotationsPage';
import History from './pages/History';
import Team from './pages/Team';
import SettingsPage from './pages/SettingsPage';
import Auth from './pages/Auth';

// AUTHENTICATION PROTECTION
function ProtectedRoute({ children }) {
  const token = localStorage.getItem('cadsync_token');

  return token ? children : <Navigate to="/login" replace />;
}

function App() {
  const navigate = useNavigate();

  const [token, setToken] = useState(
    () => localStorage.getItem('cadsync_token')
  );

  const [annotationCount, setAnnotationCount] = useState(0);

  // SHARED CAD MODEL STATE
  const [uploadedModel, setUploadedModel] = useState(null);
  const [uploadedModelName, setUploadedModelName] = useState('');

  const handleModelLoad = (model, fileName) => {
    setUploadedModel(model);
    setUploadedModelName(fileName);
  };

  const [userName, setUserName] = useState(
    () => localStorage.getItem('cadsync_name') || 'Pooja'
  );

  const [userRole, setUserRole] = useState(
    () => localStorage.getItem('cadsync_role') || 'Manager'
  );

  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem('cadsync_darkMode') !== 'false'
  );

  const [profilePhoto, setProfilePhoto] = useState(
    () => localStorage.getItem('cadsync_profilePhoto') || ''
  );

  const fileInputRef = useRef(null);

  // SYNC AUTHENTICATED USER
  useEffect(() => {
    const syncUser = () => {
      const user = JSON.parse(
        localStorage.getItem('cadsync_user') || 'null'
      );

      if (user) {
        setUserName(user.name || 'User');
        setUserRole(user.role || 'user');
        localStorage.setItem('cadsync_name', user.name || 'User');
        localStorage.setItem('cadsync_role', user.role || 'user');
      }

      setToken(localStorage.getItem('cadsync_token'));
    };

    window.addEventListener('cadsync-auth-updated', syncUser);

    return () => {
      window.removeEventListener('cadsync-auth-updated', syncUser);
    };
  }, []);

  // SETTINGS SYNC
  useEffect(() => {
    const updateSettings = () => {
      setUserName(
        localStorage.getItem('cadsync_name') || 'Pooja'
      );

      setUserRole(
        localStorage.getItem('cadsync_role') || 'Manager'
      );

      setDarkMode(
        localStorage.getItem('cadsync_darkMode') !== 'false'
      );

      setProfilePhoto(
        localStorage.getItem('cadsync_profilePhoto') || ''
      );
    };

    window.addEventListener(
      'cadsync-settings-updated',
      updateSettings
    );

    return () => {
      window.removeEventListener(
        'cadsync-settings-updated',
        updateSettings
      );
    };
  }, []);

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem('cadsync_token');
    localStorage.removeItem('cadsync_user');
    localStorage.removeItem('cadsync_name');
    localStorage.removeItem('cadsync_role');

    setToken(null);
    setUserName('Pooja');
    setUserRole('Manager');

    navigate('/login');
  };

  // UPLOAD PROFILE PHOTO
  const handlePhotoUpload = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file.');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert('Please select an image smaller than 2 MB.');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const imageData = reader.result;

      try {
        localStorage.setItem('cadsync_profilePhoto', imageData);
        setProfilePhoto(imageData);
      } catch {
        alert('Unable to save this image. Please try a smaller photo.');
      }
    };

    reader.onerror = () => {
      alert('Unable to read the selected image.');
    };

    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const removeProfilePhoto = () => {
    localStorage.removeItem('cadsync_profilePhoto');
    setProfilePhoto('');
  };

  const initials = userName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map(word => word[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const renderAvatar = (className) => (
    <div className={`${className} avatar-wrapper`}>
      {profilePhoto ? (
        <img
          src={profilePhoto}
          alt="Profile"
          className="profile-photo-image"
        />
      ) : (
        initials || 'PO'
      )}
    </div>
  );

  return (
    <div className={`app ${darkMode ? 'dark-theme' : 'light-theme'}`}>

      <Routes>

        {/* LOGIN AND REGISTRATION */}
        <Route
          path="/login"
          element={
            token
              ? <Navigate to="/" replace />
              : <Auth />
          }
        />

        <Route
          path="/register"
          element={
            token
              ? <Navigate to="/" replace />
              : <Auth />
          }
        />

        {/* PROTECTED WORKSPACE */}
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <>

                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  ref={fileInputRef}
                  onChange={handlePhotoUpload}
                  style={{ display: 'none' }}
                />

                <aside className="sidebar">

                  <h2 className="logo">
                    CAD<span>SYNC</span>
                  </h2>

                  <div className="sidebar-label">
                    WORKSPACE MENU
                  </div>

                  <nav>
                    <NavLink to="/" end>
                      <span className="nav-icon">▦</span>
                      Dashboard
                    </NavLink>

                    <NavLink to="/projects">
                      <span className="nav-icon">▤</span>
                      My Projects
                    </NavLink>

                    <NavLink to="/viewer">
                      <span className="nav-icon">◇</span>
                      3D Viewer
                    </NavLink>

                    <NavLink to="/compare">
                      <span className="nav-icon">⇄</span>
                      Compare Versions
                    </NavLink>

                    <NavLink to="/annotations">
                      <span className="nav-icon">✎</span>
                      Annotations
                    </NavLink>

                    <NavLink to="/history">
                      <span className="nav-icon">◷</span>
                      Version History
                    </NavLink>

                    <NavLink to="/team">
                      <span className="nav-icon">♧</span>
                      Team Members
                    </NavLink>
                  </nav>

                  <div className="sidebar-label settings-label">
                    PREFERENCES
                  </div>

                  <nav>
                    <NavLink to="/settings">
                      <span className="nav-icon">⚙</span>
                      Settings
                    </NavLink>
                  </nav>

                  <div className="sidebar-profile">

                    <button
                      type="button"
                      className="profile-photo-button"
                      onClick={() => fileInputRef.current?.click()}
                      title="Upload profile photo"
                    >
                      {renderAvatar('profile-avatar')}
                      <span className="photo-edit-icon">✎</span>
                    </button>

                    <NavLink to="/settings" className="profile-details">
                      <strong>{userName}</strong>
                      <span>{userRole}</span>
                      <small>
                        <i></i>
                        Online
                      </small>
                    </NavLink>

                    <button
                      type="button"
                      className="profile-arrow"
                      onClick={handleLogout}
                      title="Logout"
                    >
                      ⇥
                    </button>

                  </div>

                  {profilePhoto && (
                    <button
                      type="button"
                      className="remove-photo-button"
                      onClick={removeProfilePhoto}
                    >
                      Remove Profile Photo
                    </button>
                  )}

                </aside>

                <main className="main-content">

                  <header className="topbar">

                    <div>
                      <h1>CADSYNC Workspace</h1>
                      <p>Collaborative 3D CAD Viewer</p>
                    </div>

                    <div className="user-profile">

                      <button
                        type="button"
                        className="topbar-photo-button"
                        onClick={() => fileInputRef.current?.click()}
                        title="Change profile photo"
                      >
                        {renderAvatar('topbar-avatar')}
                      </button>

                      <div className="topbar-user-details">
                        <strong>{userName}</strong>
                        <small>{userRole}</small>
                      </div>

                    </div>

                  </header>

                  <div className="page-content">

                    <Routes>

                      <Route
                        path="/"
                        element={
                          <Dashboard
                            annotationCount={annotationCount}
                          />
                        }
                      />

                      <Route
                        path="/projects"
                        element={
                          <Projects
                            uploadedModel={uploadedModel}
                            uploadedModelName={uploadedModelName}
                          />
                        }
                      />

                      <Route
                        path="/viewer"
                        element={
                          <Viewer onModelLoad={handleModelLoad} />
                        }
                      />

                      <Route path="/compare" element={<Compare />} />

                      <Route
                        path="/annotations"
                        element={
                          <AnnotationsPage
                            onCountChange={setAnnotationCount}
                          />
                        }
                      />

                      <Route path="/history" element={<History />} />

                      <Route path="/team" element={<Team />} />

                      <Route
                        path="/settings"
                        element={<SettingsPage />}
                      />

                      <Route path="*" element={<Navigate to="/" replace />} />

                    </Routes>

                  </div>

                </main>

              </>
            </ProtectedRoute>
          }
        />

      </Routes>

    </div>
  );
}

export default App;
