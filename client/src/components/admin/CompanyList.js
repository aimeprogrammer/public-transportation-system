import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card, Table, Button, Badge, Modal, Row, Col, Alert, Form, InputGroup, ProgressBar } from 'react-bootstrap';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faSearch, faInfoCircle, faStar, faChartLine, faTruck, faBuilding, 
  faClock, faFileAlt 
} from '@fortawesome/free-solid-svg-icons';
import { useCyberpunkTheme } from '../../context/ThemeContext';

const API_URL = 'http://localhost:5000/api';

const CompanyList = () => {
  const { theme } = useCyberpunkTheme();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showTripsModal, setShowTripsModal] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState(null);
  const [companyStats, setCompanyStats] = useState({ activeTrips: 0, completedTrips: 0, pendingRequests: 0 });
  const [companyTrips, setCompanyTrips] = useState([]);
  const [tripsLoading, setTripsLoading] = useState(false);
  const [tripsFilter, setTripsFilter] = useState('all');
  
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

  // Particle Effect on Button Click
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
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/admin/companies`);
      setCompanies(res.data);
    } catch (err) {
      console.error('Error fetching companies:', err);
      setError('Failed to load companies. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchCompanyStats = async (companyId) => {
    try {
      setDetailsError(null);
      setDetailsLoading(true);
      const res = await axios.get(`${API_URL}/admin/companies/${companyId}/stats`);
      setCompanyStats(res.data);
    } catch (err) {
      console.error('Error fetching company stats:', err);
      setDetailsError('Failed to load company stats.');
      setCompanyStats({ activeTrips: 0, completedTrips: 0, pendingRequests: 0 });
    } finally {
      setDetailsLoading(false);
    }
  };

  const fetchCompanyTrips = async (companyId, filter = 'all') => {
    try {
      setTripsLoading(true);
      const params = filter !== 'all' ? `?filter=${filter}` : '';
      const res = await axios.get(`${API_URL}/admin/companies/${companyId}/trips${params}`);
      setCompanyTrips(res.data.trips);
    } catch (err) {
      console.error('Error fetching company trips:', err);
      setCompanyTrips([]);
    } finally {
      setTripsLoading(false);
    }
  };

  const openDetailsModal = (company) => {
    setSelectedCompany(company);
    setCompanyStats({ activeTrips: 0, completedTrips: 0, pendingRequests: 0 });
    setShowDetailsModal(true);
    fetchCompanyStats(company.id);
  };

  const openTripsModal = (company) => {
    setSelectedCompany(company);
    setCompanyTrips([]);
    setTripsFilter('all');
    setShowTripsModal(true);
    fetchCompanyTrips(company.id, 'all');
  };

  const handleFilterChange = (filter) => {
    setTripsFilter(filter);
    if (selectedCompany) {
      fetchCompanyTrips(selectedCompany.id, filter);
    }
  };

  const filteredCompanies = companies.filter(company => 
    company.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    company.contact_person.toLowerCase().includes(searchTerm.toLowerCase()) ||
    company.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const renderRatingStars = (rating) => {
    const ratingValue = typeof rating === 'number' ? rating : 
                        (rating ? parseFloat(rating) : 0);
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
          🏢 COMPANY MATRIX
        </h1>
        
        <Alert 
          className="cyber-panel mx-auto mb-0" 
          style={{ maxWidth: '900px', direction: 'rtl', borderLeft: `4px solid ${theme.primary}` }}
        >
          <strong style={{ color: theme.primary }}>Companies in System</strong>
          <p className="mb-0 mt-2" style={{ color: theme.textSecondary }}>
            View company details, ratings, trip statistics and real-time activity status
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
          {/* Cyber Search + Filter */}
          <Form>
            <Row className="g-3 align-items-end">
              <Col md={8}>
                <InputGroup>
                  <InputGroup.Text 
                    className="cyber-form-control" 
                    style={{ borderColor: `${theme.primary}40` }}
                  >
                    <FontAwesomeIcon icon={faSearch} style={{ color: theme.primary }} />
                  </InputGroup.Text>
                  <Form.Control
                    className="cyber-form-control"
                    placeholder="Search by company name, contact person or email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </InputGroup>
              </Col>
              <Col md={4}>
                <Button className="cyber-btn w-100" onClick={fetchCompanies}>
                  🔄 System Scan
                </Button>
              </Col>
            </Row>
          </Form>

          {/* Loading / Empty States */}
          {loading ? (
            <div className="text-center py-5">
              <div className="cyber-spinner mb-4" style={{ color: theme.primary }} role="status" />
              <p style={{ color: theme.textSecondary }}>Searching company matrix...</p>
            </div>
          ) : filteredCompanies.length === 0 ? (
            <Alert className="cyber-panel text-center">
              <FontAwesomeIcon icon={faBuilding} size="3x" style={{ color: theme.textSecondary, opacity: 0.5 }} className="mb-3" />
              <p style={{ color: theme.textSecondary }}>No matching companies</p>
            </Alert>
          ) : (
            <div className="mt-4">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h5 style={{ color: theme.textPrimary, margin: 0 }}>
                  <FontAwesomeIcon icon={faBuilding} className="me-2" style={{ color: theme.primary }} />
                  {filteredCompanies.length} Active Companies
                </h5>
              </div>
              
              <div className="table-responsive">
                <Table className="cyber-table" responsive hover>
                  <thead>
                    <tr>
                      <th><FontAwesomeIcon icon={faBuilding} className="me-2" /></th>
                      <th>Contact Person</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Rating</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCompanies.map((company, index) => (
                      <tr key={company.id} className="tilt-card">
                        <td>
                          <strong style={{ color: theme.textPrimary }}>{company.company_name}</strong>
                        </td>
                        <td>{company.contact_person}</td>
                        <td style={{ fontSize: '0.9rem', color: theme.textSecondary }}>
                          {company.email}
                        </td>
                        <td style={{ fontSize: '0.9rem' }}>{company.phone}</td>
                        <td>
                          {renderRatingStars(company.rating)}
                        </td>
                        <td>
                          <Button 
                            className="cyber-btn cyber-btn-primary me-2 tilt-card" 
                            size="sm"
                            ref={el => tiltRefs.current[index * 2] = el}
                            onMouseMove={(e) => handleMouseMove(e, index * 2)}
                            onMouseLeave={() => handleMouseLeave(index * 2)}
                            onClick={(e) => {
                              createParticles(e.clientX, e.clientY, theme.primary);
                              openDetailsModal(company);
                            }}
                          >
                            <FontAwesomeIcon icon={faInfoCircle} className="me-1" />
                            Details
                          </Button>
                          <Button 
                            className="cyber-btn cyber-btn-success" 
                            size="sm"
                            ref={el => tiltRefs.current[index * 2 + 1] = el}
                            onMouseMove={(e) => handleMouseMove(e, index * 2 + 1)}
                            onMouseLeave={() => handleMouseLeave(index * 2 + 1)}
                            onClick={(e) => {
                              createParticles(e.clientX, e.clientY, theme.success);
                              openTripsModal(company);
                            }}
                          >
                            <FontAwesomeIcon icon={faFileAlt} className="me-1" />
                            Trips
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

      {/* Cyber Details Modal */}
      <Modal 
        show={showDetailsModal} 
        onHide={() => setShowDetailsModal(false)} 
        size="lg" 
        className="cyber-modal"
        centered
      >
        <Modal.Header closeButton className="border-0 pb-3">
          <Modal.Title className="glitch">
            <FontAwesomeIcon icon={faBuilding} className="me-2" style={{ color: theme.primary }} />
            Company Details - {selectedCompany?.company_name}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-4">
          {selectedCompany && (
            <div>
              <Row className="g-4">
                <Col md={6}>
                  <Card className="cyber-card border-start" style={{ borderLeftColor: theme.primary }}>
                    <Card.Body>
                      <h6 style={{ color: theme.primary, fontWeight: 700 }}>Contact Details</h6>
                      <p className="mb-2"><strong>Company Name:</strong><br/><span style={{ color: theme.textPrimary }}>{selectedCompany.company_name}</span></p>
                      <p className="mb-2"><strong>Contact Person:</strong><br/>{selectedCompany.contact_person}</p>
                      <p className="mb-2"><strong>Phone:</strong><br/>{selectedCompany.phone}</p>
                      <p className="mb-0"><strong>Email:</strong><br/><span style={{ color: theme.primary, fontSize: '0.9rem' }}>{selectedCompany.email}</span></p>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={6}>
                  <Card className="cyber-card border-start" style={{ borderLeftColor: theme.success }}>
                    <Card.Body>
                      <h6 style={{ color: theme.success, fontWeight: 700 }}>Additional Info</h6>
                      <p className="mb-2"><strong>Address:</strong><br/>{selectedCompany.address || 'Not specified'}</p>
                      <p className="mb-2">
                        <strong>Rating:</strong>
                        <span style={{ color: theme.warning }}>
                          {renderRatingStars(selectedCompany.rating)}
                        </span>
                        <small style={{ color: theme.textSecondary }}> ({selectedCompany.rating_count || 0} Reviews)</small>
                      </p>
                      <p className="mb-0"><strong>User:</strong><br/>{selectedCompany.username}</p>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
              
              {selectedCompany.description && (
                <Card className="cyber-panel mt-4">
                  <Card.Body>
                    <h6 style={{ color: theme.info, fontWeight: 700 }}>Company Description</h6>
                    <p style={{ color: theme.textPrimary, lineHeight: 1.7 }}>{selectedCompany.description}</p>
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
                            {companyStats.activeTrips}
                          </h3>
                          <p style={{ color: theme.textSecondary, fontSize: '0.95rem' }}>Active Trips</p>
                          <ProgressBar 
                            now={Math.min((companyStats.activeTrips / 100) * 100, 100)}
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
                            {companyStats.completedTrips}
                          </h3>
                          <p style={{ color: theme.textSecondary, fontSize: '0.95rem' }}>Completed Trips</p>
                          <ProgressBar 
                            now={Math.min((companyStats.completedTrips / 100) * 100, 100)}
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
                            <FontAwesomeIcon icon={faFileAlt} size="2x" style={{ color: theme.warning }} />
                          </div>
                          <h3 style={{ color: theme.warning, fontWeight: 900, fontSize: '2.5rem' }}>
                            {companyStats.pendingRequests}
                          </h3>
                          <p style={{ color: theme.textSecondary, fontSize: '0.95rem' }}>Pending Requests</p>
                          <ProgressBar 
                            now={Math.min((companyStats.pendingRequests / 50) * 100, 100)}
                            className="cyber-progress mt-3"
                          />
                        </Card.Body>
                      </Card>
                    </Col>
                  </Row>
                )}
              </div>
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

      {/* Cyber Trips Modal */}
      <Modal 
        show={showTripsModal} 
        onHide={() => setShowTripsModal(false)} 
        size="xl" 
        className="cyber-modal"
        scrollable
      >
        <Modal.Header closeButton className="border-0 pb-3">
          <Modal.Title className="glitch">
            <FontAwesomeIcon icon={faTruck} className="me-2" style={{ color: theme.success }} />
            Trips - {selectedCompany?.company_name}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-0">
          {selectedCompany && (
            <div>
              {/* Cyber Filter Buttons */}
              <div className="p-4 border-bottom" style={{ borderColor: `${theme.border}` }}>
                <div className="d-flex flex-wrap gap-2 justify-content-center">
                  {[
{ filter: 'all', label: 'All Trips', color: 'primary', icon: 'faChartLine' },
                    { filter: 'active', label: 'Active', color: 'success', icon: 'faClock' },
{ filter: 'completed', label: 'Completed', color: 'info', icon: 'faCheck' },
{ filter: 'requested', label: 'Pending', color: 'warning', icon: 'faFileAlt' }
                  ].map(({ filter, label, color, icon }) => (
                    <Button
                      key={filter}
                      className={`cyber-btn cyber-btn-${color}`}
                      size="sm"
                      variant="outline-primary"
                      onClick={() => handleFilterChange(filter)}
                      style={{ 
                        ...(tripsFilter === filter && {
                          background: theme[`${color}`],
                          color: theme.background,
                          boxShadow: `0 0 20px ${theme[`${color}`]}`
                        })
                      }}
                    >
                      <FontAwesomeIcon icon={window[icon]} className="me-1" />
                      {label}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="p-4">
                {tripsLoading ? (
                  <div className="text-center py-5">
                    <div className="cyber-spinner mb-4" style={{ color: theme.primary }} />
                    <p style={{ color: theme.textSecondary }}>Loading trips...</p>
                  </div>
                ) : companyTrips.length === 0 ? (
                  <Alert className="cyber-panel text-center">
                    <FontAwesomeIcon icon={faTruck} size="3x" style={{ color: theme.textSecondary, opacity: 0.5 }} className="mb-3" />
                    <p style={{ color: theme.textSecondary }}>No matching trips for this filter</p>
                  </Alert>
                ) : (
                  <>
                    <div className="mb-4">
                      <h6 style={{ color: theme.textPrimary }}>
                        <FontAwesomeIcon icon={faTruck} className="me-2" style={{ color: theme.success }} />
                        {companyTrips.length} Trips Found
                      </h6>
                    </div>
                    
                    <div className="table-responsive">
                      <Table className="cyber-table">
                        <thead>
                          <tr>
                            <th>ID</th>
                            <th>Route</th>
                            <th>Date</th>
                            <th>Time</th>
                            <th>Passengers</th>
                            <th>Driver</th>
                            <th>Status</th>
                            <th>Price</th>
                          </tr>
                        </thead>
                        <tbody>
                          {companyTrips.map(trip => (
                            <tr key={trip.id}>
                              <td style={{ fontFamily: 'monospace', color: theme.primary }}># {trip.id}</td>
                              <td>
                                <strong>{trip.pickup_location}</strong> → {trip.destination}
                              </td>
                              <td>{new Date(trip.trip_date).toLocaleDateString('en-US')}</td>
                              <td>{trip.departure_time?.substring(0, 5) || 'Not Specified'}</td>
                              <td>
                                <Badge className={`cyber-badge cyber-badge-${trip.passenger_count > 10 ? 'success' : 'warning'}`}>
                                  {trip.passenger_count}
                                </Badge>
                              </td>
                              <td>
                                {trip.driver_name ? (
                                  <Badge className="cyber-badge cyber-badge-success">
                                    {trip.driver_name}
                                  </Badge>
                                ) : (
                                  <Badge className="cyber-badge" style={{ background: theme.cardBg, color: theme.textSecondary }}>
                                    No Driver
                                  </Badge>
                                )}
                              </td>
                              <td>
                                <Badge 
                                  className={`cyber-badge fw-bold ${
                                    trip.status === 'completed' ? 'cyber-badge-success' :
                                    trip.status === 'in_progress' ? 'cyber-badge-primary' :
                                    trip.status === 'assigned' ? 'cyber-badge-info' : 'cyber-badge-warning'
                                  }`}
                                >
                                  {trip.status === 'completed' ? '✓ Completed' :
                                   trip.status === 'in_progress' ? '→ In Progress' :
                                   trip.status === 'assigned' ? '✓ Assigned' : '⏳ Pending'}
                                </Badge>
                              </td>
                              <td style={{ fontWeight: 700, color: theme.success, fontSize: '1.1rem' }}>
                                ₪{trip.price?.toLocaleString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer className="border-0 pt-0">
          <Button 
            className="cyber-btn"
            onClick={() => setShowTripsModal(false)}
          >
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Inline Styles for CompanyList */}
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

export default CompanyList;
