
import { useState } from 'react';
import './Settings.css';

function Settings() {
  const savedUser = JSON.parse(
    localStorage.getItem('cadsync_user') || '{}'
  );

  const [activeTab, setActiveTab] = useState('profile');

  const [name, setName] = useState(
    localStorage.getItem('cadsync_name') ||
    savedUser.name ||
    'Project Owner'
  );

  const [email, setEmail] = useState(
    savedUser.email ||
    localStorage.getItem('cadsync_email') ||
    'engineer@cadsync.com'
  );

  const [role] = useState(
    savedUser.role ||
    localStorage.getItem('cadsync_role') ||
    'Engineer'
  );

  const [notifications, setNotifications] = useState(
    localStorage.getItem('cadsync_notifications') !== 'false'
  );

  const [emailAlerts, setEmailAlerts] = useState(
    localStorage.getItem('cadsync_emailAlerts') !== 'false'
  );

  const [darkMode, setDarkMode] = useState(
    localStorage.getItem('cadsync_darkMode') !== 'false'
  );

  const [workspace, setWorkspace] = useState(
    localStorage.getItem('cadsync_workspace') || 'CADSYNC Workspace'
  );

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');
  const [loading, setLoading] = useState(false);

  const showMessage = (text, type = 'success') => {
    setMessage(text);
    setMessageType(type);
  };

  const saveSettings = () => {
    if (!name.trim() || !email.trim()) {
      showMessage('Name and email are required.', 'error');
      return;
    }

    localStorage.setItem('cadsync_name', name.trim());
    localStorage.setItem('cadsync_email', email.trim());
    localStorage.setItem('cadsync_role', role);
    localStorage.setItem('cadsync_notifications', notifications);
    localStorage.setItem('cadsync_emailAlerts', emailAlerts);
    localStorage.setItem('cadsync_darkMode', darkMode);
    localStorage.setItem('cadsync_workspace', workspace);

    const updatedUser = {
      ...savedUser,
      name: name.trim(),
      email: email.trim()
    };

    localStorage.setItem(
      'cadsync_user',
      JSON.stringify(updatedUser)
    );

    window.dispatchEvent(
      new Event('cadsync-settings-updated')
    );

    showMessage('Your settings have been saved successfully!');
  };

  const changePassword = async (e) => {
    e.preventDefault();

    if (!currentPassword || !newPassword || !confirmPassword) {
      showMessage('Please complete all password fields.', 'error');
      return;
    }

    if (newPassword.length < 8) {
      showMessage('New password must contain at least 8 characters.', 'error');
      return;
    }

    if (newPassword !== confirmPassword) {
      showMessage('New password and confirmation do not match.', 'error');
      return;
    }

    if (currentPassword === newPassword) {
      showMessage('New password must be different.', 'error');
      return;
    }

    const token = localStorage.getItem('cadsync_token');

    if (!token) {
      showMessage('Please login again to change your password.', 'error');
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        'http://localhost:5000/api/auth/change-password',
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            currentPassword,
            newPassword
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Password update failed.');
      }

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');

      showMessage('Password changed successfully!');

    } catch (error) {
      showMessage(error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const exportSettings = () => {
    const settings = {
      name,
      email,
      role,
      notifications,
      emailAlerts,
      darkMode,
      workspace,
      exportedAt: new Date().toISOString()
    };

    const blob = new Blob(
      [JSON.stringify(settings, null, 2)],
      { type: 'application/json' }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'cadsync-settings.json';
    link.click();

    URL.revokeObjectURL(url);
    showMessage('Settings export downloaded.');
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: '👤' },
    { id: 'security', label: 'Security', icon: '🔐' },
    { id: 'notifications', label: 'Notifications', icon: '🔔' },
    { id: 'appearance', label: 'Appearance', icon: '🎨' },
    { id: 'workspace', label: 'Workspace', icon: '🏢' },
    { id: 'data', label: 'Data & Storage', icon: '💾' }
  ];

  return (
    <section className="settings-section">

      <div className="settings-header">
        <div>
          <span className="settings-eyebrow">
            WORKSPACE CONFIGURATION
          </span>

          <h1>Settings</h1>

          <p>
            Manage your account, security and CADSYNC workspace
            preferences from one place.
          </p>
        </div>

        <div className="settings-header-status">
          <span className="settings-status-dot"></span>
          Workspace Active
        </div>
      </div>

      {message && (
        <div className={`settings-message ${messageType}`}>
          {message}
          <button onClick={() => setMessage('')}>×</button>
        </div>
      )}

      <div className="settings-layout">

        <aside className="settings-sidebar">

          <div className="settings-user-summary">
            <div className="settings-avatar">
              {name.charAt(0).toUpperCase()}
            </div>

            <div>
              <h3>{name}</h3>
              <p>{role}</p>
            </div>
          </div>

          <div className="settings-nav-title">
            GENERAL SETTINGS
          </div>

          <nav className="settings-navigation">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                className={
                  activeTab === tab.id
                    ? 'settings-nav-item active'
                    : 'settings-nav-item'
                }
                onClick={() => {
                  setActiveTab(tab.id);
                  setMessage('');
                }}
              >
                <span>{tab.icon}</span>
                {tab.label}
                {activeTab === tab.id && (
                  <span className="settings-nav-arrow">›</span>
                )}
              </button>
            ))}
          </nav>

          <div className="settings-sidebar-footer">
            <span>CADSYNC</span>
            <small>Account & Workspace Center</small>
          </div>

        </aside>

        <main className="settings-content">

          {activeTab === 'profile' && (
            <>
              <div className="settings-content-heading">
                <div>
                  <h2>Profile Information</h2>
                  <p>Manage your personal account information.</p>
                </div>
                <span className="settings-section-number">01</span>
              </div>

              <div className="settings-panel">
                <div className="settings-panel-heading">
                  <h3>Personal Details</h3>
                  <p>Your account information displayed across CADSYNC.</p>
                </div>

                <div className="settings-profile-preview">
                  <div className="settings-avatar large">
                    {name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3>{name}</h3>
                    <p>{email}</p>
                    <span className="settings-role-badge">{role}</span>
                  </div>
                </div>

                <div className="settings-form-grid">

                  <div className="settings-form-group">
                    <label>Full Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                    />
                  </div>

                  <div className="settings-form-group">
                    <label>Email Address</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                    />
                  </div>

                  <div className="settings-form-group">
                    <label>Account Role</label>
                    <input value={role} readOnly />
                    <small>Role is managed by your account permissions.</small>
                  </div>

                </div>

                <div className="settings-panel-actions">
                  <button
                    className="settings-primary-btn"
                    onClick={saveSettings}
                  >
                    Save Profile Changes
                  </button>
                </div>
              </div>
            </>
          )}

          {activeTab === 'security' && (
            <>
              <div className="settings-content-heading">
                <div>
                  <h2>Security & Authentication</h2>
                  <p>Protect your CADSYNC account and credentials.</p>
                </div>
                <span className="settings-section-number">02</span>
              </div>

              <div className="settings-panel">
                <div className="settings-panel-heading">
                  <h3>Change Password</h3>
                  <p>Update your account password securely.</p>
                </div>

                <form onSubmit={changePassword}>
                  <div className="settings-form-grid single">

                    <div className="settings-form-group">
                      <label>Current Password</label>
                      <input
                        type="password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="Enter current password"
                      />
                    </div>

                    <div className="settings-form-group">
                      <label>New Password</label>
                      <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Enter new password"
                      />
                      <small>Use at least 8 characters.</small>
                    </div>

                    <div className="settings-form-group">
                      <label>Confirm New Password</label>
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Confirm new password"
                      />
                    </div>

                  </div>

                  <div className="settings-panel-actions">
                    <button
                      type="submit"
                      className="settings-primary-btn"
                      disabled={loading}
                    >
                      {loading ? 'Updating...' : 'Update Password'}
                    </button>
                  </div>
                </form>
              </div>

              <div className="settings-panel">
                <div className="settings-panel-heading">
                  <h3>Account Session</h3>
                  <p>Your current login session information.</p>
                </div>

                <div className="settings-info-row">
                  <div>
                    <strong>Authentication Status</strong>
                    <small>Your account login session</small>
                  </div>
                  <span className="settings-active-label">Authenticated</span>
                </div>
              </div>
            </>
          )}

          {activeTab === 'notifications' && (
            <>
              <div className="settings-content-heading">
                <div>
                  <h2>Notification Preferences</h2>
                  <p>Control how CADSYNC communicates with you.</p>
                </div>
                <span className="settings-section-number">03</span>
              </div>

              <div className="settings-panel">
                <div className="settings-panel-heading">
                  <h3>Notification Controls</h3>
                  <p>Choose which notifications you want to receive.</p>
                </div>

                <label className="settings-option-row">
                  <div>
                    <strong>Application Notifications</strong>
                    <small>Receive project and workspace updates.</small>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications}
                    onChange={(e) => setNotifications(e.target.checked)}
                  />
                </label>

                <label className="settings-option-row">
                  <div>
                    <strong>Email Alerts</strong>
                    <small>Manage email notification preference.</small>
                  </div>
                  <input
                    type="checkbox"
                    checked={emailAlerts}
                    onChange={(e) => setEmailAlerts(e.target.checked)}
                  />
                </label>

                <div className="settings-panel-actions">
                  <button
                    className="settings-primary-btn"
                    onClick={saveSettings}
                  >
                    Save Notification Preferences
                  </button>
                </div>
              </div>
            </>
          )}

          {activeTab === 'appearance' && (
            <>
              <div className="settings-content-heading">
                <div>
                  <h2>Appearance & Display</h2>
                  <p>Customize your CADSYNC interface preferences.</p>
                </div>
                <span className="settings-section-number">04</span>
              </div>

              <div className="settings-panel">
                <div className="settings-panel-heading">
                  <h3>Interface Theme</h3>
                  <p>Choose your preferred workspace appearance.</p>
                </div>

                <div className="settings-theme-options">

                  <button
                    className={`settings-theme-card ${darkMode ? 'selected' : ''}`}
                    onClick={() => setDarkMode(true)}
                  >
                    <div className="settings-theme-preview dark-preview">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                    <strong>Dark Mode</strong>
                    <small>Engineering workspace dark theme</small>
                    {darkMode && <span className="settings-selected-mark">✓ Selected</span>}
                  </button>

                  <button
                    className={`settings-theme-card ${!darkMode ? 'selected' : ''}`}
                    onClick={() => setDarkMode(false)}
                  >
                    <div className="settings-theme-preview light-preview">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                    <strong>Light Mode</strong>
                    <small>Bright and minimal interface</small>
                    {!darkMode && <span className="settings-selected-mark">✓ Selected</span>}
                  </button>

                </div>

                <div className="settings-panel-actions">
                  <button
                    className="settings-primary-btn"
                    onClick={saveSettings}
                  >
                    Apply Appearance
                  </button>
                </div>
              </div>
            </>
          )}

          {activeTab === 'workspace' && (
            <>
              <div className="settings-content-heading">
                <div>
                  <h2>Workspace Configuration</h2>
                  <p>Manage your CADSYNC workspace identity.</p>
                </div>
                <span className="settings-section-number">05</span>
              </div>

              <div className="settings-panel">
                <div className="settings-panel-heading">
                  <h3>Workspace Details</h3>
                  <p>Configure your workspace display information.</p>
                </div>

                <div className="settings-form-grid single">
                  <div className="settings-form-group">
                    <label>Workspace Name</label>
                    <input
                      value={workspace}
                      onChange={(e) => setWorkspace(e.target.value)}
                      placeholder="Enter workspace name"
                    />
                  </div>

                  <div className="settings-form-group">
                    <label>Platform</label>
                    <input value="CADSYNC Engineering Collaboration" readOnly />
                  </div>
                </div>

                <div className="settings-panel-actions">
                  <button
                    className="settings-primary-btn"
                    onClick={saveSettings}
                  >
                    Save Workspace Settings
                  </button>
                </div>
              </div>
            </>
          )}

          {activeTab === 'data' && (
            <>
              <div className="settings-content-heading">
                <div>
                  <h2>Data & Storage</h2>
                  <p>Manage your local settings and export information.</p>
                </div>
                <span className="settings-section-number">06</span>
              </div>

              <div className="settings-panel">
                <div className="settings-panel-heading">
                  <h3>Settings Backup</h3>
                  <p>Download a backup of your current preferences.</p>
                </div>

                <div className="settings-data-card">
                  <div className="settings-data-icon">↓</div>
                  <div>
                    <strong>Export Settings</strong>
                    <p>Download your profile and preference settings as a JSON file.</p>
                  </div>
                  <button
                    className="settings-secondary-btn"
                    onClick={exportSettings}
                  >
                    Export JSON
                  </button>
                </div>

                <div className="settings-info-row">
                  <div>
                    <strong>Storage Information</strong>
                    <small>Project files are managed separately in your workspace.</small>
                  </div>
                  <span>Workspace Data</span>
                </div>
              </div>
            </>
          )}

        </main>
      </div>
    </section>
  );
}

export default Settings;
