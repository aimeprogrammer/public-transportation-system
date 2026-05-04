import React, { useState, useContext, useEffect } from 'react';
import { Container, Form, Button, Alert } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faUser, faLock, faEnvelope, faPhone, faMapMarkerAlt, 
  faFileContract, faCalendar, faTruck, faCheckCircle, 
  faExclamationTriangle, faArrowRight, faCertificate,
  faCheck, faUserTie
} from '@fortawesome/free-solid-svg-icons';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import './RegisterDriver.css';

const RegisterDriver = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    first_name: '',
    last_name: '',
    phone: '',
    address: '',
    license_number: '',
    license_expiry: '',
    vehicle_type: '',
    vehicle_plate: ''
  });

  const [validated, setValidated] = useState(false);
  const [passwordMatch, setPasswordMatch] = useState(true);
  const [successMessage, setSuccessMessage] = useState('');
  const [activeStep] = useState('account');
  const { registerDriver, error, loading, setError } = useContext(AuthContext);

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
    
    const success = await registerDriver(registrationData);
    
    if (success) {
      setSuccessMessage('Registration successful! Your account is pending approval by an administrator.');
      setFormData({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        first_name: '',
        last_name: '',
        phone: '',
        address: '',
        license_number: '',
        license_expiry: '',
        vehicle_type: '',
        vehicle_plate: ''
      });
      setValidated(false);

      setTimeout(() => {
        navigate('/login');
      }, 5000);
    }
  };

  const stepIndicators = [
    { id: 'account', label: 'Account Setup', icon: faUser },
    { id: 'personal', label: 'Personal Info', icon: faUserTie },
    { id: 'license', label: 'License & Vehicle', icon: faCertificate }
  ];

  return (
    <div className="register-driver-container">
      <Container className="d-flex align-items-center justify-content-center min-vh-100 cyberpunk-register-page">
        <div className="register-wrapper cyberpunk-wrapper">
          {/* Brand Section */}
          <div className="text-center mb-4 cyberpunk-brand-section">
            <div className="brand-logo-icon mb-3 cyberpunk-logo-glow register-driver-icon">
              <FontAwesomeIcon icon={faUserTie} />
            </div>
            <h1 className="brand-title cyberpunk-brand-title glitch-text">Driver Registration</h1>
            <p className="brand-subtitle cyberpunk-brand-subtitle">Join the Neural Fleet Network</p>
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
            <div className="cyber-panel p-5 cyberpunk-register-panel">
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
                  <strong>Neural Construct Initialized!</strong>
                  <p className="mb-0">{successMessage}</p>
                </Alert>
              )}

              {/* Registration Form */}
              <Form noValidate validated={validated} onSubmit={handleSubmit} className="cyber-form cyberpunk-register-form">
                
                {/* ACCOUNT SETUP SECTION */}
                <div className="form-section account-section">
                  <h3 className="section-title neon-glow mb-4">
                    <FontAwesomeIcon icon={faUser} className="me-2" />
                    ACCOUNT CREDENTIALS
                  </h3>

                  <div className="row g-3">
                    <div className="col-md-6">
                      <Form.Group className="mb-4 cyber-form-group" controlId="username">
                        <Form.Label className="cyber-label neon-label mb-2">
                          <FontAwesomeIcon icon={faUser} className="me-2 cyber-icon-primary" />
                          Neural ID
                        </Form.Label>
                        <div className="input-group input-group-lg cyber-input-group cyberpunk-input-glow">
                          <span className="input-group-text cyberpunk-icon-bg">
                            <FontAwesomeIcon icon={faUser} className="cyber-icon-glow" />
                          </span>
                          <Form.Control
                            type="text"
                            name="username"
                            placeholder="Choose your neural identifier..."
                            value={formData.username}
                            onChange={handleChange}
                            className="cyber-form-control cyberpunk-neon-input"
                            required
                          />
                        </div>
                        <Form.Control.Feedback type="invalid" className="cyber-error-text">
                          Neural ID is required.
                        </Form.Control.Feedback>
                      </Form.Group>
                    </div>

                    <div className="col-md-6">
                      <Form.Group className="mb-4 cyber-form-group" controlId="email">
                        <Form.Label className="cyber-label neon-label mb-2">
                          <FontAwesomeIcon icon={faEnvelope} className="me-2 cyber-icon-primary" />
                          Digital Mail
                        </Form.Label>
                        <div className="input-group input-group-lg cyber-input-group cyberpunk-input-glow">
                          <span className="input-group-text cyberpunk-icon-bg">
                            <FontAwesomeIcon icon={faEnvelope} className="cyber-icon-glow" />
                          </span>
                          <Form.Control
                            type="email"
                            name="email"
                            placeholder="Enter your digital address..."
                            value={formData.email}
                            onChange={handleChange}
                            className="cyber-form-control cyberpunk-neon-input"
                            required
                          />
                        </div>
                        <Form.Control.Feedback type="invalid" className="cyber-error-text">
                          Valid email required.
                        </Form.Control.Feedback>
                      </Form.Group>
                    </div>
                  </div>

                  <div className="row g-3">
                    <div className="col-md-6">
                      <Form.Group className="mb-4 cyber-form-group" controlId="password">
                        <Form.Label className="cyber-label neon-label mb-2">
                          <FontAwesomeIcon icon={faLock} className="me-2 cyber-icon-primary" />
                          Encryption Key
                        </Form.Label>
                        <div className="input-group input-group-lg cyber-input-group cyberpunk-input-glow">
                          <span className="input-group-text cyberpunk-icon-bg">
                            <FontAwesomeIcon icon={faLock} className="cyber-icon-glow" />
                          </span>
                          <Form.Control
                            type="password"
                            name="password"
                            placeholder="Create secure encryption..."
                            value={formData.password}
                            onChange={handleChange}
                            className="cyber-form-control cyberpunk-neon-input"
                            required
                            minLength={6}
                          />
                        </div>
                        <Form.Control.Feedback type="invalid" className="cyber-error-text">
                          Minimum 6 characters required.
                        </Form.Control.Feedback>
                      </Form.Group>
                    </div>

                    <div className="col-md-6">
                      <Form.Group className="mb-4 cyber-form-group" controlId="confirmPassword">
                        <Form.Label className="cyber-label neon-label mb-2">
                          <FontAwesomeIcon icon={faLock} className="me-2 cyber-icon-primary" />
                          Confirm Key
                        </Form.Label>
                        <div className="input-group input-group-lg cyber-input-group cyberpunk-input-glow">
                          <span className="input-group-text cyberpunk-icon-bg">
                            <FontAwesomeIcon icon={faLock} className="cyber-icon-glow" />
                          </span>
                          <Form.Control
                            type="password"
                            name="confirmPassword"
                            placeholder="Confirm your encryption..."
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

                {/* PERSONAL INFO SECTION */}
                <div className="form-section personal-section my-4">
                  <div className="cyberpunk-divider my-4"></div>
                  <h3 className="section-title neon-glow mb-4">
                    <FontAwesomeIcon icon={faUserTie} className="me-2" />
                    PERSONAL PROFILE
                  </h3>

                  <div className="row g-3">
                    <div className="col-md-6">
                      <Form.Group className="mb-4 cyber-form-group" controlId="first_name">
                        <Form.Label className="cyber-label neon-label mb-2">First Name</Form.Label>
                        <Form.Control
                          type="text"
                          name="first_name"
                          placeholder="Enter your first designation..."
                          value={formData.first_name}
                          onChange={handleChange}
                          className="cyber-form-control cyberpunk-neon-input"
                          required
                        />
                        <Form.Control.Feedback type="invalid" className="cyber-error-text">
                          First name required.
                        </Form.Control.Feedback>
                      </Form.Group>
                    </div>

                    <div className="col-md-6">
                      <Form.Group className="mb-4 cyber-form-group" controlId="last_name">
                        <Form.Label className="cyber-label neon-label mb-2">Last Name</Form.Label>
                        <Form.Control
                          type="text"
                          name="last_name"
                          placeholder="Enter your last designation..."
                          value={formData.last_name}
                          onChange={handleChange}
                          className="cyber-form-control cyberpunk-neon-input"
                          required
                        />
                        <Form.Control.Feedback type="invalid" className="cyber-error-text">
                          Last name required.
                        </Form.Control.Feedback>
                      </Form.Group>
                    </div>
                  </div>

                  <Form.Group className="mb-4 cyber-form-group" controlId="phone">
                    <Form.Label className="cyber-label neon-label mb-2">
                      <FontAwesomeIcon icon={faPhone} className="me-2 cyber-icon-primary" />
                      Signal Frequency
                    </Form.Label>
                    <Form.Control
                      type="text"
                      name="phone"
                      placeholder="Enter your communication frequency..."
                      value={formData.phone}
                      onChange={handleChange}
                      className="cyber-form-control cyberpunk-neon-input"
                      required
                    />
                    <Form.Control.Feedback type="invalid" className="cyber-error-text">
                      Phone number required.
                    </Form.Control.Feedback>
                  </Form.Group>

                  <Form.Group className="mb-4 cyber-form-group" controlId="address">
                    <Form.Label className="cyber-label neon-label mb-2">
                      <FontAwesomeIcon icon={faMapMarkerAlt} className="me-2 cyber-icon-primary" />
                      Location Vector
                    </Form.Label>
                    <Form.Control
                      type="text"
                      name="address"
                      placeholder="Enter your location coordinates..."
                      value={formData.address}
                      onChange={handleChange}
                      className="cyber-form-control cyberpunk-neon-input"
                      required
                    />
                    <Form.Control.Feedback type="invalid" className="cyber-error-text">
                      Address required.
                    </Form.Control.Feedback>
                  </Form.Group>
                </div>

                {/* LICENSE & VEHICLE SECTION */}
                <div className="form-section vehicle-section my-4">
                  <div className="cyberpunk-divider my-4"></div>
                  <h3 className="section-title neon-glow mb-4">
                    <FontAwesomeIcon icon={faCertificate} className="me-2" />
                    CERTIFICATION & VEHICLE
                  </h3>

                  <div className="row g-3">
                    <div className="col-md-6">
                      <Form.Group className="mb-4 cyber-form-group" controlId="license_number">
                        <Form.Label className="cyber-label neon-label mb-2">
                          <FontAwesomeIcon icon={faFileContract} className="me-2 cyber-icon-primary" />
                          License Code
                        </Form.Label>
                        <Form.Control
                          type="text"
                          name="license_number"
                          placeholder="Enter your license identifier..."
                          value={formData.license_number}
                          onChange={handleChange}
                          className="cyber-form-control cyberpunk-neon-input"
                          required
                        />
                        <Form.Control.Feedback type="invalid" className="cyber-error-text">
                          License number required.
                        </Form.Control.Feedback>
                      </Form.Group>
                    </div>

                    <div className="col-md-6">
                      <Form.Group className="mb-4 cyber-form-group" controlId="license_expiry">
                        <Form.Label className="cyber-label neon-label mb-2">
                          <FontAwesomeIcon icon={faCalendar} className="me-2 cyber-icon-primary" />
                          Expiration Date
                        </Form.Label>
                        <Form.Control
                          type="date"
                          name="license_expiry"
                          value={formData.license_expiry}
                          onChange={handleChange}
                          className="cyber-form-control cyberpunk-neon-input"
                          required
                        />
                        <Form.Control.Feedback type="invalid" className="cyber-error-text">
                          License expiry required.
                        </Form.Control.Feedback>
                      </Form.Group>
                    </div>
                  </div>

                  <div className="row g-3">
                    <div className="col-md-6">
                      <Form.Group className="mb-4 cyber-form-group" controlId="vehicle_type">
                        <Form.Label className="cyber-label neon-label mb-2">
                          <FontAwesomeIcon icon={faTruck} className="me-2 cyber-icon-primary" />
                          Unit Classification
                        </Form.Label>
                        <Form.Select
                          name="vehicle_type"
                          value={formData.vehicle_type}
                          onChange={handleChange}
                          className="cyber-form-control cyberpunk-neon-input"
                          required
                        >
                          <option value="">SELECT VEHICLE CLASS...</option>
                          <option value="8">8 Seater Unit</option>
                          <option value="14">14 Seater Unit</option>
                          <option value="18">18 Seater Unit</option>
                          <option value="cargo">Cargo Transport</option>
                        </Form.Select>
                        <Form.Control.Feedback type="invalid" className="cyber-error-text">
                          Vehicle type required.
                        </Form.Control.Feedback>
                      </Form.Group>
                    </div>

                    <div className="col-md-6">
                      <Form.Group className="mb-4 cyber-form-group" controlId="vehicle_plate">
                        <Form.Label className="cyber-label neon-label mb-2">
                          <FontAwesomeIcon icon={faTruck} className="me-2 cyber-icon-primary" />
                          Plate Code
                        </Form.Label>
                        <Form.Control
                          type="text"
                          name="vehicle_plate"
                          placeholder="Enter your vehicle registration code..."
                          value={formData.vehicle_plate}
                          onChange={handleChange}
                          className="cyber-form-control cyberpunk-neon-input"
                          required
                        />
                        <Form.Control.Feedback type="invalid" className="cyber-error-text">
                          Vehicle plate required.
                        </Form.Control.Feedback>
                      </Form.Group>
                    </div>
                  </div>
                </div>

                {/* Quantum Divider */}
                <div className="position-relative my-4 cyber-divider cyberpunk-quantum-divider">
                  <hr className="cyber-hr neon-border" />
                  <span className="position-absolute start-50 translate-middle cyberpunk-divider-text bg-dark px-3 neon-glow">
                    || INITIALIZATION VECTOR ||
                  </span>
                </div>

                {/* Submission Section */}
                <div className="cyberpunk-submit-section">
                  <Button
                    variant="primary"
                    type="submit"
                    className="w-100 cyber-btn cyberpunk-submit-btn cyberpunk-glow mega-glow mb-3"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span
                          className="cyber-spinner cyberpunk-loading-spinner me-2"
                          role="status"
                          aria-hidden="true"
                        ></span>
                        Synchronizing Neural Data...
                      </>
                    ) : (
                      <>
                        <FontAwesomeIcon icon={faCheck} className="me-2" />
                        EXECUTE DRIVER REGISTRATION
                      </>
                    )}
                  </Button>

                  <p className="text-center cyber-text-muted mt-4">
                    Already have access credentials? 
                    <Link to="/login" className="cyber-link cyberpunk-login-link ms-2 neon-glow">
                      Return to Matrix
                      <FontAwesomeIcon icon={faArrowRight} className="ms-1" />
                    </Link>
                  </p>
                </div>
              </Form>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
};

export default RegisterDriver;
