import React, { useState, useContext, useEffect } from 'react';
import { Container, Form, Button, Alert } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUser, faLock, faTruck, faExclamationTriangle, faKey, faPlug, faBuilding, faUserTie, faShieldAlt } from '@fortawesome/free-solid-svg-icons';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import './Login.css';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [validated, setValidated] = useState(false);
  const { login, error, loading, setError } = useContext(AuthContext);

  // Clear any errors when component mounts
  useEffect(() => {
    setError(null);
  }, [setError]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    
    if (form.checkValidity() === false) {
      e.stopPropagation();
      setValidated(true);
      return;
    }

    console.log('[Login] Attempting login with:', { username });
    try {
      await login(username, password);
      console.log('[Login] Login function completed successfully');
    } catch (err) {
      console.error('[Login] Error during login:', err);
    }
  };

  return (
    <div className="login-container">
      <Container className="d-flex align-items-center justify-content-center min-vh-100 cyberpunk-login-page">
        <div className="login-wrapper cyberpunk-wrapper">
          {/* Brand Section - Top */}
          <div className="text-center mb-5 cyberpunk-brand-section">
            <div className="brand-logo-icon mb-4 cyberpunk-logo-glow">
              <FontAwesomeIcon icon={faTruck} />
            </div>
            <h1 className="brand-title cyberpunk-brand-title">TransportFlow</h1>
            <p className="brand-subtitle cyberpunk-brand-subtitle">Fleet Management System</p>
          </div>

          {/* Login Card */}
          <div className="cyber-card login-card cyberpunk-glow tilt-card">
            <div className="cyber-panel p-5 cyberpunk-login-panel">
              {/* Welcome Header */}
              <div className="text-center mb-4 login-welcome">
                <h2 className="login-heading cyberpunk-title neon-glow">Welcome Back</h2>
                <p className="cyber-text-muted login-subheading">Sign in to your fleet dashboard</p>
              </div>

              {/* Error Alert */}
              {error && (
                <Alert variant="danger" dismissible onClose={() => setError(null)} className="mb-4 cyber-alert-danger cyberpunk-error-shake">
                  <FontAwesomeIcon icon={faExclamationTriangle} className="me-2 cyber-icon-danger" />
                  <strong>Login Failed</strong>
                  <p className="mb-0">{error}</p>
                </Alert>
              )}

              {/* Login Form */}
              <Form noValidate validated={validated} onSubmit={handleSubmit} className="cyber-form cyberpunk-login-form">
                {/* Username Input */}
                <Form.Group className="mb-4 cyber-form-group" controlId="username">
                  <Form.Label className="cyber-label neon-label mb-2">
                    <FontAwesomeIcon icon={faUser} className="me-2 cyber-icon-primary" />
                    Username or Email
                  </Form.Label>
                  <div className="input-group input-group-lg cyber-input-group cyberpunk-input-glow">
                    <span className="input-group-text cyberpunk-icon-bg">
                      <FontAwesomeIcon icon={faUser} className="cyber-icon-glow" />
                    </span>
                    <Form.Control
                      type="text"
                      placeholder="Enter your username or email"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="cyber-form-control cyberpunk-neon-input"
                      required
                    />
                  </div>
                  <Form.Control.Feedback type="invalid" className="cyber-error-text">
                    Please enter your username or email.
                  </Form.Control.Feedback>
                </Form.Group>

                {/* Password Input */}
                <Form.Group className="mb-4 cyber-form-group" controlId="password">
                  <Form.Label className="cyber-label neon-label mb-2">
                    <FontAwesomeIcon icon={faLock} className="me-2 cyber-icon-primary" />
                    Password
                  </Form.Label>
                  <div className="input-group input-group-lg cyber-input-group cyberpunk-input-glow">
                    <span className="input-group-text cyberpunk-icon-bg">
                      <FontAwesomeIcon icon={faLock} className="cyber-icon-glow" />
                    </span>
                    <Form.Control
                      type="password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="cyber-form-control cyberpunk-neon-input"
                      required
                    />
                  </div>
                  <Form.Control.Feedback type="invalid" className="cyber-error-text">
                    Please enter your password.
                  </Form.Control.Feedback>
                </Form.Group>

                {/* Auth Options */}
                <div className="d-flex justify-content-between align-items-center mb-4 cyberpunk-auth-options">
                  <Form.Check 
                    type="checkbox" 
                    label="Remember me" 
                    className="cyber-checkbox"
                    id="rememberMe"
                  />
                  <Link to="#" className="cyber-link cyberpunk-forgot-link small neon-glow hover-scale">
                    <FontAwesomeIcon icon={faKey} className="me-1" />
                    Forgot password?
                  </Link>
                </div>

                {/* Login Button */}
                <Button
                  variant="primary"
                  type="submit"
                  className="w-100 cyber-btn cyberpunk-entry-btn cyberpunk-glow mega-glow"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span
                        className="cyber-spinner cyberpunk-loading-spinner me-2"
                        role="status"
                        aria-hidden="true"
                      ></span>
                      Signing in...
                    </>
                  ) : (
                    <>
                      <FontAwesomeIcon icon={faPlug} className="me-2" />
                      Sign In to TransportFlow
                    </>
                  )}
                </Button>
              </Form>

              {/* Divider */}
              <div className="position-relative my-4 cyber-divider cyberpunk-quantum-divider">
                <hr className="cyber-hr neon-border" />
                <span className="position-absolute start-50 translate-middle cyberpunk-divider-text bg-dark px-3 neon-glow">
                  New to TransportFlow?
                </span>
              </div>

              {/* Registration Links */}
              <div className="text-center cyberpunk-access-grid">
                <div className="d-grid gap-2 cyberpunk-reg-buttons">
                  <Link to="/register/company" className="cyber-btn cyberpunk-reg-btn cyberpunk-company-btn hover-pulse">
                    <FontAwesomeIcon icon={faBuilding} className="me-2" />
                    Register as a Company
                  </Link>
                  <Link to="/register/driver" className="cyber-btn cyberpunk-reg-btn cyberpunk-driver-btn hover-pulse">
                    <FontAwesomeIcon icon={faUserTie} className="me-2" />
                    Register as a Driver
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center mt-5 cyberpunk-footer">
            <div className="cyberpunk-footer-glow mb-2">
              <FontAwesomeIcon icon={faShieldAlt} className="neon-shield mega-glow" />
            </div>
            <p className="cyber-text-secondary text-white-50 small cyberpunk-copyright">
              © 2026 TransportFlow. All rights reserved.
            </p>
            <div className="cyberpunk-security-badge mt-2">
              <span className="cyber-badge cyberpunk-secured-badge pulse-animation">Secure Connection</span>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
};

export default Login;

