import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card, Table, Button, Badge, Modal, Row, Col, Alert, Form, InputGroup, ProgressBar } from 'react-bootstrap';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faSearch, faInfoCircle, faStar, faCar, faChartLine, faTruck, 
  faClock, faKey, faMapPin, faUser 
} from '@fortawesome/free-solid-svg-icons';
import { useCyberpunkTheme } from '../../context/ThemeContext';

const API_URL = 'http://localhost:5000/api';

const DriverList = () => {
  const { theme } = useCyberpunkTheme();
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterVehicleType, setFilterVehicleType] = useState('');
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState(null);
  const [driverStats, setDriverStats] = useState({ activeTrips: 0, completedTrips: 0, pendingRequests: 0 });

  const tiltRefs = useRef([]);
  const glitchRef = useRef(null);

  // 3D Tilt Effect (from Dashboard.js)
  const handleMouseMove = useCallback((e, index) => {
    const card = tiltRefs.current[index];
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = (y - centerY) / 10;
    const rotateY = (centerX - x) / 10;

    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.05, 1.05, 1.05)`;
  }, []);

  const handleMouseLeave = useCallback((index) => {
    const card = tiltRefs.current[index];
    if (card) card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
  }, []);

  // Particle Effect
  const createParticles = (x, y, color) => {
    for (let i = 0; i < 12; i++) {
      setTimeout(() => {
        const particle = document.createElement('div');
        particle.style.cssText = `
          position: fixed;
          left: ${x}px;
          top: ${y}px;
          width: 6px;
          height: 6px;
          background: ${color};
          border-radius: 50%;
          pointer-events: none;
          z-index: 9999;
          box-shadow: 0 0 12px ${color};
          animation: particleFloat 1s ease-out forwards;
        `;
        document.body.appendChild(particle);
        setTimeout(() => particle.remove(), 1000);
      }, i * 40);
    }
  };

  useEffect(() => {
    fetchDrivers();
  }, []);

  const fetchDrivers = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/admin/drivers`);
      setDrivers(res.data);
    } catch (err) {
      console.error('Error fetching drivers:', err);
      setError('Failed to load drivers. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchDriverStats = async (driverId) => {
    try {
      setDetailsError(null);
      setDetailsLoading(true);
      const res = await axios.get(`${API_URL}/admin/drivers/${driverId}/stats`);
      setDriverStats(res.data);
    } catch (err) {
      console.error('Error fetching driver stats:', err);
      setDetailsError('Failed to load driver stats.');
      setDriverStats({ activeTrips: 0, completedTrips: 0, pendingRequests: 0 });
    } finally {
      setDetailsLoading(false);
    }
  };

  const openDetailsModal = (driver) => {
    console.log('Opening details for driver:', driver);
    setSelectedDriver(driver);
    setDriverStats({ activeTrips: 0, completedTrips: 0, pendingRequests: 0 });
    setShowDetailsModal(true);
    fetchDriverStats(driver.id);
  };

  const filteredDrivers = drivers.filter(driver => {
    const matchesSearch = 
      `${driver.first_name} ${driver.last_name}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      driver.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      driver.phone.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesVehicleType = filterVehicleType ? driver.vehicle_type === filterVehicleType : true;
    
    return matchesSearch && matchesVehicleType;
  });

  const renderRatingStars = (rating) => {
    const ratingValue = typeof rating === 'number' ? rating : (rating ? parseFloat(rating) : 0);
    const safeRating = isNaN(ratingValue) ? 0 : ratingValue;
    
    const stars = [];
    const fullStars = Math.floor(safeRating);
    const hasHalfStar = safeRating % 1 >= 0.5;
    
    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(
          <FontAwesomeIcon 
            key={i} 
            icon={faStar} 
            className="text-warning" 
          />
        );
      } else if (i === fullStars && hasHalfStar) {
        stars.push(
          <span key={i} className="text-warning">
            <FontAwesomeIcon icon={faStar} style={{ opacity: '0.5' }} />
          </span>
        );
      } else {
        stars.push(
          <FontAwesomeIcon 
            key={i} 
            icon={faStar} 
            className="text-secondary" 
            style={{ opacity: '0.3' }}
          />
        );
      }
    }
    
    return (
      <span>
        {stars} <small>({safeRating.toFixed(1)})</small>
      </span>
    );
  };

  return (
    <div className="cyber-container position-relative">
      {/* Glitch Header */}
      <div className="text-center mb-5 pb-4 position-relative">
        <h1 
          ref={glitchRef}
          className="glitch mb-4 display-4 fw-bold"
          style={{
            background: `linear-gradient(45deg, ${theme.primary}, ${theme.secondary}, ${theme.success})`,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            textShadow: `0 0 40px ${theme.primary}`,
            fontFamily: '"Orbitron", monospace',
            letterSpacing: '0.15em'
          }}
        >
          🚗 DRIVER NETWORK
        </h1>
        
        <Alert 
          className="cyber-panel mx-auto mb-0" 
          style={{ maxWidth: '900px', direction: 'rtl', borderLeft: `4px solid ${theme.success}` }}
        >
          <strong style={{ color: theme.success }}>Drivers in System</strong>
          <p className="mb-0 mt-2" style={{ color: theme.textSecondary }}>
            View driver details, licenses, vehicles, ratings and real-time availability
          </p>
        </Alert>
      </div>

      {error && (
        <Alert variant="danger" className="cyber-error mb-4">
          <FontAwesomeIcon icon={faInfoCircle} className="me-2" />
          {error}
        </Alert>
      )}
      
      <Card className="cyber-panel mb-5">
        <Card.Body className="p-4">
          {/* Cyber Search + Vehicle Filter */}
          <Form>
            <Row className="g-3 align-items-end">
              <Col md={6}>
                <InputGroup>
                  <InputGroup.Text className="cyber-form-control" style={{ borderColor: `${theme.primary}40` }}>
                    <FontAwesomeIcon icon={faSearch} style={{ color: theme.primary }} />
                  </InputGroup.Text>
                  <Form.Control
                    className="cyber-form-control"
                    placeholder="Search by name, email or phone..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </InputGroup>
              </Col>
              <Col md={4}>
                <Form.Select
                  className="cyber-form-control"
                  value={filterVehicleType}
                  onChange={(e) => setFilterVehicleType(e.target.value)}
                  style={{ borderColor: `${theme.warning}40` }}
                >
                  <option value="">All Vehicle Types</option>
                  <option value="8">8 Seater Vehicle</option>
                  <option value="14">14 Seater Vehicle</option>
                  <option value="19">19 Seater Bus</option>
                </Form.Select>
              </Col>
              <Col md={2}>
                <Button className="cyber-btn w-100" onClick={fetchDrivers}>
                  🔄 Refresh
                </Button>
              </Col>
            </Row>
          </Form>

          {/* Loading / Empty States */}
          {loading ? (
            <div className="text-center py-5">
              <div className="cyber-spinner mb-4" style={{ color: theme.primary }} role="status" />
              <p style={{ color: theme.textSecondary }}>Scanning driver network...</p>
            </div>
          ) : filteredDrivers.length === 0 ? (
            <Alert className="cyber-panel text-center">
              <FontAwesomeIcon icon={faCar} size="3x" style={{ color: theme.textSecondary, opacity: 0.5 }} className="mb-3" />
              <p style={{ color: theme.textSecondary }}>No matching drivers</p>
            </Alert>
          ) : (
            <div className="mt-4">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h5 style={{ color: theme.textPrimary, margin: 0 }}>
                  <FontAwesomeIcon icon={faUser} className="me-2" style={{ color: theme.success }} />
                  {filteredDrivers.length} Active Drivers
                </h5>
              </div>
              
              <div className="table-responsive">
                <Table className="cyber-table" responsive hover>
                  <thead>
                    <tr>
                      <th><FontAwesomeIcon icon={faUser} className="me-2" /></th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Vehicle Type</th>
                      <th>License Expiry</th>
                      <th>Rating</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDrivers.map((driver, index) => (
                      <tr key={driver.id} className="tilt-card">
                        <td>
                          <strong style={{ color: theme.textPrimary }}>
                            {driver.first_name} {driver.last_name}
                          </strong>
                        </td>
                        <td style={{ fontSize: '0.9rem', color: theme.textSecondary }}>
                          {driver.email}
                        </td>
                        <td style={{ fontSize: '0.9rem' }}>{driver.phone}</td>
                        <td>
                          <Badge className="cyber-badge" style={{ background: `linear-gradient(135deg, ${theme.primary}, ${theme.info})` }}>
                            {driver.vehicle_type} Seats
                          </Badge>
                        </td>
                        <td style={{ 
                          color: new Date(driver.license_expiry) < new Date() ? theme.danger : theme.success,
                          fontWeight: new Date(driver.license_expiry) < new Date() ? 700 : 500
                        }}>
                          {new Date(driver.license_expiry).toLocaleDateString('en-US')}
                          {new Date(driver.license_expiry) < new Date() && (
                            <Badge className="cyber-badge cyber-badge-danger ms-2">
                              Expired ⚠️
                            </Badge>
                          )}
                        </td>
                        <td>
                          {renderRatingStars(driver.rating)}
                        </td>
                        <td>
                          <Button 
                            className="cyber-btn cyber-btn-success tilt-card" 
                            size="sm"
                            ref={el => tiltRefs.current[index] = el}
                            onMouseMove={(e) => handleMouseMove(e, index)}
                            onMouseLeave={() => handleMouseLeave(index)}
                            onClick={(e) => {
                              createParticles(e.clientX, e.clientY, theme.success);
                              openDetailsModal(driver);
                            }}
                          >
                            <FontAwesomeIcon icon={faInfoCircle} className="me-1" />
                            Full Details
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Cyber Driver Details Modal */}
      <Modal 
        show={showDetailsModal} 
        onHide={() => setShowDetailsModal(false)} 
        size="lg" 
        className="cyber-modal"
        centered
      >
        <Modal.Header closeButton className="border-0 pb-3">
          <Modal.Title className="glitch">
            <FontAwesomeIcon icon={faUser} className="me-2" style={{ color: theme.success }} />
            Driver Details - {selectedDriver?.first_name} {selectedDriver?.last_name}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-4">
          {selectedDriver && (
            <div>
              <Row className="g-4">
                <Col md={6}>
                  <Card className="cyber-card border-start h-100" style={{ borderLeftColor: theme.success }}>
                    <Card.Body>
                      <h6 style={{ color: theme.success, fontWeight: 700 }}>Identity Details</h6>
                      <p className="mb-2">
                        <strong>Full Name:</strong><br/>
                        <span style={{ color: theme.textPrimary, fontSize: '1.1rem' }}>
                          {selectedDriver.first_name} {selectedDriver.last_name}
                        </span>
                      </p>
                      <p className="mb-2"><strong>Phone:</strong> {selectedDriver.phone}</p>
                      <p className="mb-2">
                        <strong>Email:</strong><br/>
                        <span style={{ color: theme.primary, fontSize: '0.9rem' }}>{selectedDriver.email}</span>
                      </p>
                      <p className="mb-0"><strong>Username:</strong> {selectedDriver.username}</p>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={6}>
                  <Card className="cyber-card border-start h-100" style={{ borderLeftColor: theme.primary }}>
                    <Card.Body>
                      <h6 style={{ color: theme.primary, fontWeight: 700 }}>Driver's License</h6>
                      <p className="mb-2">
                        <strong>License Number:</strong><br/>
                        <span style={{ fontFamily: 'monospace', color: theme.primary }}>
                          {selectedDriver.license_number}
                        </span>
                      </p>
                      <p className="mb-3" style={{ 
                        color: new Date(selectedDriver.license_expiry) < new Date() ? theme.danger : theme.success,
                        fontWeight: 700
                      }}>
                        <strong>Expiry:</strong> {new Date(selectedDriver.license_expiry).toLocaleDateString('en-US')}
                        {new Date(selectedDriver.license_expiry) < new Date() && (
                          <Badge className="cyber-badge cyber-badge-danger ms-2">
                            ⚠️ Expired
                          </Badge>
                        )}
                      </p>
                      <p>
                        <strong>Rating:</strong>
                        <span style={{ color: theme.warning }}>
                          {renderRatingStars(selectedDriver.rating)}
                        </span>
                        <small style={{ color: theme.textSecondary }}> ({selectedDriver.rating_count || 0} Reviews)</small>
                      </p>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>

              {/* Vehicle Info */}
              {(selectedDriver.vehicle_type || selectedDriver.vehicle_plate) && (
                <Card className="cyber-panel mt-4">
                  <Card.Body>
                    <h6 style={{ color: theme.info, fontWeight: 700 }}>
                      <FontAwesomeIcon icon={faCar} className="me-2" />
                      Vehicle Details
                    </h6>
                    <Row>
                      <Col md={6}>
                        <p style={{ color: theme.textPrimary }}>
                          <strong>Vehicle Type:</strong> {selectedDriver.vehicle_type || 'Not Specified'} Seats
                        </p>
                      </Col>
                      <Col md={6}>
                        <p style={{ color: theme.textPrimary }}>
                          <strong>Registration Number:</strong> {selectedDriver.vehicle_plate || 'Not Specified'}
                        </p>
                      </Col>
                    </Row>
                  </Card.Body>
                </Card>
              )}

              {/* Cyber Stats Cards */}
              <div className="mt-5">
                <h6 style={{ color: theme.primary, fontWeight: 700, textAlign: 'center', marginBottom: '2rem' }}>
                  <FontAwesomeIcon icon={faChartLine} className="me-2" />
                  Activity Statistics
                </h6>
                {detailsError && (
                  <Alert variant="danger" className="cyber-error mb-4 text-center">{detailsError}</Alert>
                )}
                {detailsLoading ? (
                  <div className="text-center py-4">
                    <div className="cyber-spinner mb-3" style={{ color: theme.primary }} />
                    <p style={{ color: theme.textSecondary }}>Loading data...</p>
                  </div>
                ) : (
                  <Row className="g-4">
                    <Col md={4}>
                      <Card className="cyber-card h-100 text-center tilt-card" style={{ borderLeftColor: theme.primary }}>
                        <Card.Body className="p-4">
                          <div className="mb-3" style={{ 
                            width: '80px', height: '80px', margin: '0 auto',
                            background: `radial-gradient(circle, ${theme.primary}20 0%, transparent)`,
                            border: `2px solid ${theme.primary}40`,
                            borderRadius: '50%',
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                          }}>
                            <FontAwesomeIcon icon={faClock} size="2x" style={{ color: theme.primary }} />
                          </div>
                          <h3 style={{ color: theme.primary, fontWeight: 900, fontSize: '2.5rem' }}>
                            {driverStats.activeTrips}
                          </h3>
                          <p style={{ color: theme.textSecondary, fontSize: '0.95rem' }}>Active Trips</p>
                          <ProgressBar 
                            now={Math.min((driverStats.activeTrips / 100) * 100, 100)}
                            className="cyber-progress mt-3"
                          />
                        </Card.Body>
                      </Card>
                    </Col>
                    <Col md={4}>
                      <Card className="cyber-card h-100 text-center tilt-card" style={{ borderLeftColor: theme.success }}>
                        <Card.Body className="p-4">
                          <div className="mb-3" style={{ 
                            width: '80px', height: '80px', margin: '0 auto',
                            background: `radial-gradient(circle, ${theme.success}20 0%, transparent)`,
                            border: `2px solid ${theme.success}40`,
                            borderRadius: '50%',
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                          }}>
                            <FontAwesomeIcon icon={faTruck} size="2x" style={{ color: theme.success }} />
                          </div>
                          <h3 style={{ color: theme.success, fontWeight: 900, fontSize: '2.5rem' }}>
                            {driverStats.completedTrips}
                          </h3>
                          <p style={{ color: theme.textSecondary, fontSize: '0.95rem' }}>Completed Trips</p>
                          <ProgressBar 
                            now={Math.min((driverStats.completedTrips / 100) * 100, 100)}
                            className="cyber-progress mt-3"
                          />
                        </Card.Body>
                      </Card>
                    </Col>
                    <Col md={4}>
                      <Card className="cyber-card h-100 text-center tilt-card" style={{ borderLeftColor: theme.warning }}>
                        <Card.Body className="p-4">
                          <div className="mb-3" style={{ 
                            width: '80px', height: '80px', margin: '0 auto',
                            background: `radial-gradient(circle, ${theme.warning}20 0%, transparent)`,
                            border: `2px solid ${theme.warning}40`,
                            borderRadius: '50%',
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                          }}>
                            <FontAwesomeIcon icon={faKey} size="2x" style={{ color: theme.warning }} />
                          </div>
                          <h3 style={{ color: theme.warning, fontWeight: 900, fontSize: '2.5rem' }}>
                            {driverStats.pendingRequests}
                          </h3>
                          <p style={{ color: theme.textSecondary, fontSize: '0.95rem' }}>Pending Requests</p>
                          <ProgressBar 
                            now={Math.min((driverStats.pendingRequests / 50) * 100, 100)}
                            className="cyber-progress mt-3"
                          />
                        </Card.Body>
                      </Card>
                    </Col>
                  </Row>
                )}
              </div>

              {selectedDriver.current_location && (
                <Card className="cyber-panel mt-4">
                  <Card.Body>
                    <h6 style={{ color: theme.info, fontWeight: 700 }}>
                      <FontAwesomeIcon icon={faMapPin} className="me-2" />
                      Current Availability
                    </h6>
                    <p style={{ color: theme.textPrimary }}>
                      <strong>Location:</strong> {selectedDriver.current_location}
                    </p>
                    {selectedDriver.available_from && selectedDriver.available_to && (
                      <p style={{ color: theme.textPrimary }}>
                        <strong>Available:</strong> {new Date(selectedDriver.available_from).toLocaleString('en-US')} - {new Date(selectedDriver.available_to).toLocaleString('en-US')}
                      </p>
                    )}
                  </Card.Body>
                </Card>
              )}
            </div>
          )}
        </Modal.Body>
        <Modal.Footer className="border-0 pt-0">
          <Button 
            className="cyber-btn"
            onClick={() => setShowDetailsModal(false)}
          >
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Inline Styles */}
      <style jsx>{`
        .cyber-container {
          --cyber-background: ${theme.background};
          --cyber-cardBg: ${theme.cardBg};
          --cyber-border: ${theme.border};
          --cyber-textPrimary: ${theme.textPrimary};
          --cyber-textSecondary: ${theme.textSecondary};
          --cyber-primary: ${theme.primary};
          --cyber-success: ${theme.success};
          --cyber-warning: ${theme.warning};
          --cyber-info: ${theme.info};
        }
        
        .tilt-card:hover {
          transform: translateY(-2px) !important;
        }
        
        @media (prefers-reduced-motion: reduce) {
          .tilt-card, .glitch { animation: none !important; transform: none !important; }
        }
      `}</style>
    </div>
  );
};

export default DriverList;
