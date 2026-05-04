import React, { useState, useContext, useEffect } from 'react';
import { Container, Form, Button, Alert } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faUser, faLock, faEnvelope, faPhone, faMapMarkerAlt, 
  faBuilding, faUserTie, faFileContract, faExclamationTriangle,
  faCheckCircle, faArrowRight, faFileText, faCheck
} from '@fortawesome/free-solid-svg-icons';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import './RegisterCompany.css';

const RegisterCompany = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    company_name: '',
    contact_person: '',
    phone: '',
    address: '',
    description: ''
  });

  const [validated, setValidated] = useState(false);
  const [passwordMatch, setPasswordMatch] = useState(true);
  const [successMessage, setSuccessMessage] = useState('');
  const [activeStep] = useState('account');
  const { registerCompany, error, loading, setError } = useContext(AuthContext);

  useEffect(() => {
    setError(null);
  }, [setError]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    if (name === 'confirmPassword' || name === 'password') {
      const match = name === 'confirmPassword' 
        ? value === formData.password 
        : formData.confirmPassword === value;
      setPasswordMatch(match);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;

    setError(null);
    setSuccessMessage('');

    if (formData.password !== formData.confirmPassword) {
      setPasswordMatch(false);
      return;
    }

    if (form.checkValidity() === false) {
      e.stopPropagation();
      setValidated(true);
      return;
    }

    setValidated(true);

    const { confirmPassword, ...registrationData } = formData;
    
    const success = await registerCompany(registrationData);
    
    if (success) {
      setSuccessMessage('Registration successful! Your company account has been created and is awaiting administrative approval.');
      setFormData({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        company_name: '',
        contact_person: '',
        phone: '',
        address: '',
        description: ''
      });
      setValidated(false);

      setTimeout(() => {
        navigate('/login');
      }, 5000);
    }
  };

  const stepIndicators = [
    { id: 'account', label: 'Account', icon: faUser },
    { id: 'company', label: 'Company', icon: faBuilding },
    { id: 'details', label: 'Details', icon: faFileContract }
  ];

  return (
    <div className="register-company-container">
      <Container className="d-flex align-items-center justify-content-center min-vh-100 cyberpunk-register-page">
        <div className="register-wrapper cyberpunk-wrapper">

          {/* Brand Section */}
          <div className="text-center mb-4 cyberpunk-brand-section">
            <div className="brand-logo-icon mb-3 cyberpunk-logo-glow register-company-icon">
              <FontAwesomeIcon icon={faBuilding} />
            </div>
            <h1 className="brand-title cyberpunk-brand-title">TransportFlow</h1>
            <p className="brand-subtitle cyberpunk-brand-subtitle">Create a Company Account</p>
          </div>

          {/* Step Indicator */}
          <div className="cyberpunk-step-indicator mb-5">
            <div className="step-progress-line"></div>
            <div className="row g-0 cyberpunk-steps">
              {stepIndicators.map((step) => (
                <div key={step.id} className="col cyberpunk-step-item">
                  <div className={`step-node ${activeStep === step.id ? 'active' : ''}`}>
                    <FontAwesomeIcon icon={step.icon} />
                  </div>
                  <p className="step-label">{step.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Main Registration Card */}
          <div className="cyber-card register-card cyberpunk-glow tilt-card">
            <div className="cyber-panel p-5 cyberpunk-register-panel company-panel">

              {/* Error Alert */}
              {error && (
                <Alert variant="danger" dismissible onClose={() => setError(null)} className="mb-4 cyber-alert-danger cyberpunk-error-shake">
                  <FontAwesomeIcon icon={faExclamationTriangle} className="me-2 cyber-icon-danger" />
                  <strong>Registration Failed</strong>
                  <p className="mb-0">{error}</p>
                </Alert>
              )}

              {/* Success Alert */}
              {successMessage && (
                <Alert variant="success" dismissible className="mb-4 cyber-alert-success cyberpunk-success-pulse">
                  <FontAwesomeIcon icon={faCheckCircle} className="me-2 cyber-icon-success" />
                  <strong>Registration Successful!</strong>
                  <p className="mb-0">{successMessage}</p>
                </Alert>
              )}

              {/* Registration Form */}
              <Form noValidate validated={validated} onSubmit={handleSubmit} className="cyber-form cyberpunk-register-form">
                
                {/* Account Details Section */}
                <div className="form-section account-section">
                  <h3 className="section-title neon-glow mb-4">
                    <FontAwesomeIcon icon={faUser} className="me-2" />
                    Account Details
                  </h3>

                  <div className="row g-3">
                    <div className="col-md-6">
                      <Form.Group className="mb-4 cyber-form-group" controlId="username">
                        <Form.Label className="cyber-label neon-label mb-2">
                          <FontAwesomeIcon icon={faUser} className="me-2 cyber-icon-primary" />
                          Username
                        </Form.Label>
                        <div className="input-group input-group-lg cyber-input-group cyberpunk-input-glow">
                          <span className="input-group-text cyberpunk-icon-bg">
                            <FontAwesomeIcon icon={faUser} className="cyber-icon-glow" />
                          </span>
                          <Form.Control
                            type="text"
                            name="username"
                            placeholder="Choose a username"
                            value={formData.username}
                            onChange={handleChange}
                            className="cyber-form-control cyberpunk-neon-input"
                            required
                          />
                        </div>
                        <Form.Control.Feedback type="invalid" className="cyber-error-text">
                          Username is required.
                        </Form.Control.Feedback>
                      </Form.Group>
                    </div>

                    <div className="col-md-6">
                      <Form.Group className="mb-4 cyber-form-group" controlId="email">
                        <Form.Label className="cyber-label neon-label mb-2">
                          <FontAwesomeIcon icon={faEnvelope} className="me-2 cyber-icon-primary" />
                          Email Address
                        </Form.Label>
                        <div className="input-group input-group-lg cyber-input-group cyberpunk-input-glow">
                          <span className="input-group-text cyberpunk-icon-bg">
                            <FontAwesomeIcon icon={faEnvelope} className="cyber-icon-glow" />
                          </span>
                          <Form.Control
                            type="email"
                            name="email"
                            placeholder="your@company.com"
                            value={formData.email}
                            onChange={handleChange}
                            className="cyber-form-control cyberpunk-neon-input"
                            required
                          />
                        </div>
                        <Form.Control.Feedback type="invalid" className="cyber-error-text">
                          Please enter a valid email address.
                        </Form.Control.Feedback>
                      </Form.Group>
                    </div>
                  </div>

                  <div className="row g-3">
                    <div className="col-md-6">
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
                            name="password"
                            placeholder="Create a password"
                            value={formData.password}
                            onChange={handleChange}
                            className="cyber-form-control cyberpunk-neon-input"
                            required
                            minLength={6}
                          />
                        </div>
                        <Form.Control.Feedback type="invalid" className="cyber-error-text">
                          Password must be at least 6 characters.
                        </Form.Control.Feedback>
                      </Form.Group>
                    </div>

                    <div className="col-md-6">
                      <Form.Group className="mb-4 cyber-form-group" controlId="confirmPassword">
                        <Form.Label className="cyber-label neon-label mb-2">
                          <FontAwesomeIcon icon={faLock} className="me-2 cyber-icon-primary" />
                          Confirm Password
                        </Form.Label>
                        <div className="input-group input-group-lg cyber-input-group cyberpunk-input-glow">
                          <span className="input-group-text cyberpunk-icon-bg">
                            <FontAwesomeIcon icon={faLock} className="cyber-icon-glow" />
                          </span>
                          <Form.Control
                            type="password"
                            name="confirmPassword"
                            placeholder="Confirm your password"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            className="cyber-form-control cyberpunk-neon-input"
                            required
                            isInvalid={validated && !passwordMatch}
                          />
                        </div>
                        <Form.Control.Feedback type="invalid" className="cyber-error-text">
                          Passwords must match.
                        </Form.Control.Feedback>
                      </Form.Group>
                    </div>
                  </div>
                </div>

                {/* Company Information Section */}
                <div className="form-section company-section my-4">
                  <div className="cyberpunk-divider my-4"></div>
                  <h3 className="section-title neon-glow mb-4">
                    <FontAwesomeIcon icon={faBuilding} className="me-2" />
                    Company Information
                  </h3>

                  <div className="row g-3">
                    <div className="col-md-6">
                      <Form.Group className="mb-4 cyber-form-group" controlId="company_name">
                        <Form.Label className="cyber-label neon-label mb-2">
                          <FontAwesomeIcon icon={faBuilding} className="me-2 cyber-icon-primary" />
                          Company Name
                        </Form.Label>
                        <Form.Control
                          type="text"
                          name="company_name"
                          placeholder="Your company name"
                          value={formData.company_name}
                          onChange={handleChange}
                          className="cyber-form-control cyberpunk-neon-input"
                          required
                        />
                        <Form.Control.Feedback type="invalid" className="cyber-error-text">
                          Company name is required.
                        </Form.Control.Feedback>
                      </Form.Group>
                    </div>

                    <div className="col-md-6">
                      <Form.Group className="mb-4 cyber-form-group" controlId="contact_person">
                        <Form.Label className="cyber-label neon-label mb-2">
                          <FontAwesomeIcon icon={faUserTie} className="me-2 cyber-icon-primary" />
                          Contact Person
                        </Form.Label>
                        <Form.Control
                          type="text"
                          name="contact_person"
                          placeholder="Full name of primary contact"
                          value={formData.contact_person}
                          onChange={handleChange}
                          className="cyber-form-control cyberpunk-neon-input"
                          required
                        />
                        <Form.Control.Feedback type="invalid" className="cyber-error-text">
                          Contact person is required.
                        </Form.Control.Feedback>
                      </Form.Group>
                    </div>
                  </div>

                  <div className="row g-3">
                    <div className="col-md-6">
                      <Form.Group className="mb-4 cyber-form-group" controlId="phone">
                        <Form.Label className="cyber-label neon-label mb-2">
                          <FontAwesomeIcon icon={faPhone} className="me-2 cyber-icon-primary" />
                          Phone Number
                        </Form.Label>
                        <Form.Control
                          type="text"
                          name="phone"
                          placeholder="e.g. +1 (555) 123-4567"
                          value={formData.phone}
                          onChange={handleChange}
                          className="cyber-form-control cyberpunk-neon-input"
                          required
                        />
                        <Form.Control.Feedback type="invalid" className="cyber-error-text">
                          Phone number is required.
                        </Form.Control.Feedback>
                      </Form.Group>
                    </div>

                    <div className="col-md-6">
                      <Form.Group className="mb-4 cyber-form-group" controlId="address">
                        <Form.Label className="cyber-label neon-label mb-2">
                          <FontAwesomeIcon icon={faMapMarkerAlt} className="me-2 cyber-icon-primary" />
                          Address
                        </Form.Label>
                        <Form.Control
                          type="text"
                          name="address"
                          placeholder="Company address"
                          value={formData.address}
                          onChange={handleChange}
                          className="cyber-form-control cyberpunk-neon-input"
                          required
                        />
                        <Form.Control.Feedback type="invalid" className="cyber-error-text">
                          Address is required.
                        </Form.Control.Feedback>
                      </Form.Group>
                    </div>
                  </div>
                </div>

                {/* DESCRIPTION SECTION */}
                <div className="form-section description-section my-4">
                  <div className="cyberpunk-divider my-4"></div>
                  <h3 className="section-title neon-glow mb-4">
                    <FontAwesomeIcon icon={faFileText} className="me-2" />
                    About Your Business
                  </h3>

                  <Form.Group className="mb-4 cyber-form-group" controlId="description">
                    <Form.Label className="cyber-label neon-label mb-2">
                      <FontAwesomeIcon icon={faFileContract} className="me-2 cyber-icon-primary" />
                      Company Description
                    </Form.Label>
                    <Form.Control
                      as="textarea"
                      name="description"
                      rows={4}
                      placeholder="Tell us about your transportation services, fleet size, and coverage area..."
                      value={formData.description}
                      onChange={handleChange}
                      className="cyber-form-control cyberpunk-neon-input"
                      style={{ fontFamily: "'Rajdhani', sans-serif" }}
                    />
                    <small className="cyber-text-muted">
                      <FontAwesomeIcon icon={faCheckCircle} className="me-1" />
                      A detailed description helps speed up approval
                    </small>
                  </Form.Group>
                </div>

                {/* Divider */}
                <div className="position-relative my-4 cyber-divider cyberpunk-quantum-divider">
                  <hr className="cyber-hr neon-border" />
                  <span className="position-absolute start-50 translate-middle cyberpunk-divider-text bg-dark px-3 neon-glow">
                    Complete Registration
                  </span>
                </div>

                {/* Submission Section */}
                <div className="cyberpunk-submit-section">
                  <Button
                    variant="primary"
                    type="submit"
                    className="w-100 cyber-btn cyberpunk-submit-btn cyberpunk-glow mega-glow mb-3 company-submit-btn"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span
                          className="cyber-spinner cyberpunk-loading-spinner me-2"
                          role="status"
                          aria-hidden="true"
                        ></span>
                        Creating your account...
                      </>
                    ) : (
                      <>
                        <FontAwesomeIcon icon={faCheck} className="me-2" />
                        Create Company Account
                      </>
                    )}
                  </Button>

                  <div className="text-center cyberpunk-alternate-links mt-4">
                    <p className="cyber-text-muted mb-3 small">Already have an account or want to register as a driver?</p>
                    <div className="d-flex flex-column gap-2">
                      <Link to="/login" className="cyber-link cyberpunk-link-secondary">
                        <FontAwesomeIcon icon={faArrowRight} className="me-1" />
                        Back to Sign In
                      </Link>
                      <Link to="/register/driver" className="cyber-link cyberpunk-link-secondary">
                        <FontAwesomeIcon icon={faArrowRight} className="me-1" />
                        Register as a Driver Instead
                      </Link>
                    </div>
                  </div>
                </div>
              </Form>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
};

export default RegisterCompany;