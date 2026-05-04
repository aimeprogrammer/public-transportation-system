import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Button, Form, Alert } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCog, faPalette, faBell, faServer, 
  faDownload, faCheck, faSun, faMoon
} from '@fortawesome/free-solid-svg-icons';
import axios from 'axios';
import { useCyberpunkTheme } from '../../context/ThemeContext';

const API_URL = 'http://localhost:5000/api';

const AdminSettings = () => {
  const { theme } = useCyberpunkTheme();
  const [settings, setSettings] = useState({
    refreshInterval: 30,
    enableNotifications: true,
    darkMode: true,
  });
  const [systemInfo, setSystemInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [exportStatus, setExportStatus] = useState(null);

  // Load settings from localStorage
  useEffect(() => {
    const savedSettings = localStorage.getItem('adminSettings');
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
    
    // Fetch system info
    fetchSystemInfo();
  }, []);

  const fetchSystemInfo = async () => {
    try {
      const headers = { Authorization: `Bearer ${localStorage.getItem('token')}` };
      const res = await axios.get(`${API_URL}/admin/system-info`, { headers });
      setSystemInfo(res.data);
    } catch (err) {
      console.error('Error fetching system info:', err);
    }
  };

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSaveSettings = () => {
    setLoading(true);
    try {
      localStorage.setItem('adminSettings', JSON.stringify(settings));
      setSuccess('Settings saved successfully!');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError('Failed to save settings');
      setTimeout(() => setError(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleExportData = async (dataType) => {
    setExportStatus(`Exporting ${dataType}...`);
    try {
      const headers = { Authorization: `Bearer ${localStorage.getItem('token')}` };
      
      const response = await axios.get(`${API_URL}/admin/export/${dataType}`, {
        headers,
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `admin_${dataType}_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);

      setExportStatus(null);
      setSuccess(`${dataType} exported successfully!`);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setExportStatus(null);
      setError(`Failed to export ${dataType}`);
      setTimeout(() => setError(null), 3000);
    }
  };

  return (
    <div className="admin-settings">
      <div style={{ marginBottom: '2rem' }}>
        <h2
          style={{
            color: theme.primary,
            fontFamily: '"Orbitron", monospace',
            fontWeight: 700,
            letterSpacing: '0.1em',
            textShadow: `0 0 20px ${theme.primary}`,
            marginBottom: '1rem',
          }}
        >
          <FontAwesomeIcon icon={faCog} style={{ marginRight: '0.75rem' }} />
          ADMIN SETTINGS
        </h2>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      <Row style={{ gap: '2rem' }}>
        {/* Display Preferences */}
        <Col lg={6}>
          <Card
            style={{
              background: `linear-gradient(135deg, ${theme.cardBg} 0%, rgba(19, 24, 41, 0.8) 100%)`,
              border: `1px solid rgba(0, 243, 255, 0.2)`,
              borderRadius: '16px',
              boxShadow: `0 8px 32px rgba(0, 243, 255, 0.15)`,
            }}
          >
            <Card.Header style={{ borderBottom: `1px solid ${theme.border}` }}>
              <h5 style={{ color: theme.primary, margin: 0 }}>
                <FontAwesomeIcon icon={faPalette} style={{ marginRight: '0.5rem' }} />
                Display Preferences
              </h5>
            </Card.Header>
            <Card.Body>
              <Form.Group className="mb-3">
                <Form.Label>Refresh Interval (seconds)</Form.Label>
                <Form.Control
                  type="number"
                  min="10"
                  max="300"
                  value={settings.refreshInterval}
                  onChange={(e) => handleSettingChange('refreshInterval', parseInt(e.target.value))}
                  style={{
                    background: theme.cardBg,
                    border: `1px solid ${theme.border}`,
                    color: theme.textPrimary,
                  }}
                />
                <Form.Text>Controls how often dashboard data refreshes</Form.Text>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Check
                  type="switch"
                  label={
                    <span>
                      <FontAwesomeIcon icon={settings.darkMode ? faMoon : faSun} style={{ marginRight: '0.5rem' }} />
                      Dark Mode
                    </span>
                  }
                  checked={settings.darkMode}
                  onChange={(e) => handleSettingChange('darkMode', e.target.checked)}
                  style={{ color: theme.textPrimary }}
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Check
                  type="switch"
                  label={
                    <span>
                      <FontAwesomeIcon icon={faBell} style={{ marginRight: '0.5rem' }} />
                      Enable Notifications
                    </span>
                  }
                  checked={settings.enableNotifications}
                  onChange={(e) => handleSettingChange('enableNotifications', e.target.checked)}
                  style={{ color: theme.textPrimary }}
                />
              </Form.Group>

              <Button
                variant="primary"
                onClick={handleSaveSettings}
                disabled={loading}
                style={{
                  background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
                  border: 'none',
                  borderRadius: '8px',
                  boxShadow: `0 0 20px ${theme.primary}50`,
                }}
              >
                <FontAwesomeIcon icon={faCheck} style={{ marginRight: '0.5rem' }} />
                {loading ? 'Saving...' : 'Save Settings'}
              </Button>
            </Card.Body>
          </Card>
        </Col>

        {/* System Information */}
        <Col lg={6}>
          <Card
            style={{
              background: `linear-gradient(135deg, ${theme.cardBg} 0%, rgba(19, 24, 41, 0.8) 100%)`,
              border: `1px solid rgba(0, 243, 255, 0.2)`,
              borderRadius: '16px',
              boxShadow: `0 8px 32px rgba(0, 243, 255, 0.15)`,
            }}
          >
            <Card.Header style={{ borderBottom: `1px solid ${theme.border}` }}>
              <h5 style={{ color: theme.primary, margin: 0 }}>
                <FontAwesomeIcon icon={faServer} style={{ marginRight: '0.5rem' }} />
                System Information
              </h5>
            </Card.Header>
            <Card.Body>
              {systemInfo ? (
                <div>
                  <div className="mb-3">
                    <small style={{ color: theme.textSecondary }}>Server Status</small>
                    <div style={{ color: theme.success, fontWeight: 'bold' }}>
                      <FontAwesomeIcon icon={faCheck} style={{ marginRight: '0.5rem' }} />
                      Online
                    </div>
                  </div>
                  <div className="mb-3">
                    <small style={{ color: theme.textSecondary }}>Uptime</small>
                    <div style={{ color: theme.textPrimary, fontWeight: 'bold' }}>
                      {systemInfo.uptime || 'N/A'}
                    </div>
                  </div>
                  <div className="mb-3">
                    <small style={{ color: theme.textSecondary }}>Database Status</small>
                    <div style={{ color: theme.success, fontWeight: 'bold' }}>
                      Connected
                    </div>
                  </div>
                  <div>
                    <small style={{ color: theme.textSecondary }}>Last Updated</small>
                    <div style={{ color: theme.textPrimary, fontWeight: 'bold' }}>
                      {new Date().toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              ) : (
                <div style={{ color: theme.warning }}>Loading system information...</div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Data Export Section */}
      <Row style={{ marginTop: '2rem' }}>
        <Col lg={12}>
          <Card
            style={{
              background: `linear-gradient(135deg, ${theme.cardBg} 0%, rgba(19, 24, 41, 0.8) 100%)`,
              border: `1px solid rgba(0, 243, 255, 0.2)`,
              borderRadius: '16px',
              boxShadow: `0 8px 32px rgba(0, 243, 255, 0.15)`,
            }}
          >
            <Card.Header style={{ borderBottom: `1px solid ${theme.border}` }}>
              <h5 style={{ color: theme.primary, margin: 0 }}>
                <FontAwesomeIcon icon={faDownload} style={{ marginRight: '0.5rem' }} />
                Data Export
              </h5>
            </Card.Header>
            <Card.Body>
              <p style={{ color: theme.textSecondary, marginBottom: '1rem' }}>
                Export admin data for backup or analysis purposes.
              </p>
              <Row style={{ gap: '1rem' }}>
                <Col xs={12} sm={6} md={3}>
                  <Button
                    onClick={() => handleExportData('users')}
                    disabled={exportStatus === 'Exporting users...'}
                    style={{
                      background: `linear-gradient(135deg, ${theme.success}, ${theme.success}dd)`,
                      border: 'none',
                      borderRadius: '8px',
                      width: '100%',
                      boxShadow: `0 0 15px ${theme.success}30`,
                    }}
                  >
                    <FontAwesomeIcon icon={faDownload} style={{ marginRight: '0.5rem' }} />
                    {exportStatus === 'Exporting users...' ? 'Exporting...' : 'Users'}
                  </Button>
                </Col>
                <Col xs={12} sm={6} md={3}>
                  <Button
                    onClick={() => handleExportData('trips')}
                    disabled={exportStatus === 'Exporting trips...'}
                    style={{
                      background: `linear-gradient(135deg, ${theme.warning}, ${theme.warning}dd)`,
                      border: 'none',
                      borderRadius: '8px',
                      width: '100%',
                      boxShadow: `0 0 15px ${theme.warning}30`,
                    }}
                  >
                    <FontAwesomeIcon icon={faDownload} style={{ marginRight: '0.5rem' }} />
                    {exportStatus === 'Exporting trips...' ? 'Exporting...' : 'Trips'}
                  </Button>
                </Col>
                <Col xs={12} sm={6} md={3}>
                  <Button
                    onClick={() => handleExportData('reports')}
                    disabled={exportStatus === 'Exporting reports...'}
                    style={{
                      background: `linear-gradient(135deg, ${theme.info}, ${theme.info}dd)`,
                      border: 'none',
                      borderRadius: '8px',
                      width: '100%',
                      boxShadow: `0 0 15px ${theme.info}30`,
                    }}
                  >
                    <FontAwesomeIcon icon={faDownload} style={{ marginRight: '0.5rem' }} />
                    {exportStatus === 'Exporting reports...' ? 'Exporting...' : 'Reports'}
                  </Button>
                </Col>
                <Col xs={12} sm={6} md={3}>
                  <Button
                    onClick={() => handleExportData('system')}
                    disabled={exportStatus === 'Exporting system...'}
                    style={{
                      background: `linear-gradient(135deg, ${theme.danger}, ${theme.danger}dd)`,
                      border: 'none',
                      borderRadius: '8px',
                      width: '100%',
                      boxShadow: `0 0 15px ${theme.danger}30`,
                    }}
                  >
                    <FontAwesomeIcon icon={faDownload} style={{ marginRight: '0.5rem' }} />
                    {exportStatus === 'Exporting system...' ? 'Exporting...' : 'System'}
                  </Button>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default AdminSettings;
