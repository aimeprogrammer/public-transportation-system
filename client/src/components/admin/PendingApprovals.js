import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card, Table, Button, Badge, Modal, Row, Col, Alert } from 'react-bootstrap';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faCheck, faTimes, faInfoCircle, faClock, faBuilding, faUser, 
  faChartLine, faExclamationTriangle, faIdCard 
} from '@fortawesome/free-solid-svg-icons';
import { useCyberpunkTheme } from '../../context/ThemeContext';

const API_URL = 'http://127.0.0.1:5000/api';

const PendingApprovals = () => {
  const { theme } = useCyberpunkTheme();
  const [pendingUsers, setPendingUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [actionInProgress, setActionInProgress] = useState(false);
  
  const tiltRefs = useRef([]);
  const glitchRef = useRef(null);

  // Critical Action Particles (Approve = Green, Reject = Red)
  const createActionParticles = (x, y, isApprove) => {
    const color = isApprove ? theme.success : theme.danger;
    for (let i = 0; i < 20; i++) {
      setTimeout(() => {
        const particle = document.createElement('div');
        particle.style.cssText = `
          position: fixed;
          left: ${x}px;
          top: ${y}px;
          width: 8px;
          height: 8px;
          background: ${color};
          border-radius: 50%;
          pointer-events: none;
          z-index: 9999;
          box-shadow: 0 0 15px ${color};
          animation: particleFloat 1.2s ease-out forwards;
        `;
        document.body.appendChild(particle);
        setTimeout(() => particle.remove(), 1200);
      }, i * 30);
    }
  };

  // 3D Tilt for Action Buttons
  const handleMouseMove = useCallback((e, index) => {
    const card = tiltRefs.current[index];
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = (y - centerY) / 8;
    const rotateY = (centerX - x) / 8;

    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.08, 1.08, 1.08)`;
  }, []);

  const handleMouseLeave = useCallback((index) => {
    const card = tiltRefs.current[index];
    if (card) card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
  }, []);

  useEffect(() => {
    fetchPendingUsers();
  }, []);

  const fetchPendingUsers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/admin/pending-users`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      setPendingUsers(res.data);
    } catch (err) {
      console.error('Error fetching pending users:', err);
      setError('Failed to load pending approval requests. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (userId) => {
    try {
      setActionInProgress(true);
      const token = localStorage.getItem('token');
      await axios.put(`${API_URL}/admin/approve-user/${userId}`, {}, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      setPendingUsers(pendingUsers.filter(user => user.id !== userId));
      setShowDetailsModal(false);
      
      // Update the badge count directly
      try {
        const pendingCountResponse = await axios.get(`${API_URL}/admin/pending-users/count`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        // Dispatch custom event with count data
        const customEvent = new CustomEvent('pending-count-updated', {
          detail: { count: pendingCountResponse.data.count }
        });
        window.dispatchEvent(customEvent);
        console.log('Dispatched pending-count-updated with count:', pendingCountResponse.data.count);
      } catch (error) {
        console.error('Error updating pending count:', error);
      }
    } catch (err) {
      console.error('Error approving user:', err);
      setError('Failed to approve user. Please try again.');
    } finally {
      setActionInProgress(false);
    }
  };

  const handleReject = async (userId) => {
    try {
      setActionInProgress(true);
      const token = localStorage.getItem('token');
      await axios.put(`${API_URL}/admin/reject-user/${userId}`, {}, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      setPendingUsers(pendingUsers.filter(user => user.id !== userId));
      setShowDetailsModal(false);
      
      // Update the badge count directly
      try {
        const pendingCountResponse = await axios.get(`${API_URL}/admin/pending-users/count`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        // Dispatch custom event with count data
        const customEvent = new CustomEvent('pending-count-updated', {
          detail: { count: pendingCountResponse.data.count }
        });
        window.dispatchEvent(customEvent);
        console.log('Dispatched pending-count-updated with count:', pendingCountResponse.data.count);
      } catch (error) {
        console.error('Error updating pending count:', error);
      }
    } catch (err) {
      console.error('Error rejecting user:', err);
      setError('Failed to reject user. Please try again.');
    } finally {
      setActionInProgress(false);
    }
  };

  const openDetailsModal = (user) => {
    setSelectedUser(user);
    setShowDetailsModal(true);
  };

  const renderUserDetails = () => {
    if (!selectedUser) return null;

    const { role, details } = selectedUser;

    if (role === 'company') {
      return (
        <Row className="g-4">
          <Col md={12}>
            <Card className="cyber-card border-start" style={{ borderLeftColor: theme.primary }}>
              <Card.Body>
                <h6 style={{ color: theme.primary, fontWeight: 700 }}>
                  <FontAwesomeIcon icon={faBuilding} className="me-2" />
                  Company Details
                </h6>
                <Row>
                  <Col md={6}>
                    <p className="mb-2">
                      <strong>Company Name:</strong><br/>
                      <span style={{ color: theme.textPrimary }}>{details.company_name}</span>
                    </p>
                    <p className="mb-2"><strong>Contact Person:</strong> {details.contact_person}</p>
                    <p className="mb-0"><strong>Phone:</strong> {details.phone}</p>
                  </Col>
                  <Col md={6}>
                    <p className="mb-2"><strong>Address:</strong> {details.address || 'Not specified'}</p>
                    <p className="mb-2">
                      <strong>Email:</strong><br/>
                      <span style={{ color: theme.primary }}>{selectedUser.email}</span>
                    </p>
                    <p className="mb-0" style={{ color: theme.textSecondary }}>
                      <strong>Date:</strong> {new Date(selectedUser.created_at).toLocaleDateString()}
                    </p>
                  </Col>
                </Row>
                {details.description && (
                  <div className="mt-3 pt-3" style={{ borderTop: `1px solid ${theme.border}` }}>
                    <h6 style={{ color: theme.info }}>Description</h6>
                    <p style={{ color: theme.textPrimary }}>{details.description}</p>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      );
    } else if (role === 'driver') {
      return (
        <Row className="g-4">
          <Col md={6}>
            <Card className="cyber-card border-start h-100" style={{ borderLeftColor: theme.success }}>
              <Card.Body>
                <h6 style={{ color: theme.success, fontWeight: 700 }}>
                  <FontAwesomeIcon icon={faUser} className="me-2" />
                  Driver Details
                </h6>
                <p className="mb-2">
                  <strong>Name:</strong><br/>
                  <span style={{ color: theme.textPrimary }}>{details.first_name} {details.last_name}</span>
                </p>
                <p className="mb-2"><strong>Phone:</strong> {details.phone}</p>
                <p className="mb-2">
                  <strong>Email:</strong><br/>
                  <span style={{ color: theme.primary }}>{selectedUser.email}</span>
                </p>
                <p className="mb-0" style={{ color: theme.textSecondary }}>
                  <strong>Date:</strong> {new Date(selectedUser.created_at).toLocaleDateString()}
                </p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={6}>
            <Card className="cyber-card border-start h-100" style={{ borderLeftColor: theme.primary }}>
              <Card.Body>
                <h6 style={{ color: theme.primary, fontWeight: 700 }}>
                  <FontAwesomeIcon icon={faIdCard} className="me-2" />
                  License + Vehicle
                </h6>
                <p className="mb-2">
                  <strong>License:</strong><br/>
                  <span style={{ fontFamily: 'monospace', color: theme.primary }}>{details.license_number}</span>
                </p>
                <p className="mb-2">
                  <strong>Expiry:</strong> {new Date(details.license_expiry).toLocaleDateString()}
                </p>
                <Row className="mt-3">
                  <Col xs={6}>
                    <p><strong>Vehicle:</strong> {details.vehicle_type || '?'} seats</p>
                  </Col>
                  <Col xs={6}>
                    <p><strong>Registration:</strong> {details.vehicle_plate || 'Not specified'}</p>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      );
    }

    return null;
  };

  return (
    <div className="cyber-container position-relative">
      {/* CRITICAL Glitch Header */}
      <div className="text-center mb-5 pb-4 position-relative">
        <h1 
          ref={glitchRef}
          className="glitch mb-4 display-3 fw-bold"
          style={{
            background: `linear-gradient(45deg, ${theme.warning}, ${theme.danger}, ${theme.primary})`,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            textShadow: `0 0 50px ${theme.warning}`,
            fontFamily: '"Orbitron", monospace',
            letterSpacing: '0.2em',
            animation: 'glitch-skew 0.5s infinite'
          }}
        >
          ⏳ PENDING MATRIX
        </h1>
        
        <Alert 
          className="cyber-panel mx-auto mb-0" 
          style={{ 
            maxWidth: '1000px', 
            direction: 'rtl', 
            borderLeft: `4px solid ${theme.warning}`,
            background: `linear-gradient(135deg, rgba(255, 179, 0, 0.1) 0%, rgba(255, 58, 58, 0.05) 100%)`
          }}
        >
          <strong style={{ color: theme.warning }}>Pending Approval Requests</strong>
          <p className="mb-0 mt-2" style={{ color: theme.textSecondary }}>
            Approve or reject new registration requests. Critical actions with visual effects.
          </p>
        </Alert>
      </div>

      {error && (
        <Alert variant="danger" className="cyber-error mb-4">
          <FontAwesomeIcon icon={faExclamationTriangle} className="me-2" />
          {error}
        </Alert>
      )}
      
      <Card className="cyber-panel">
        <Card.Body className="p-4">
          {loading ? (
            <div className="text-center py-5">
              <div className="cyber-spinner mb-4" style={{ color: theme.warning }} role="status" />
              <p style={{ color: theme.textSecondary, fontSize: '1.1rem' }}>Scanning pending requests...</p>
            </div>
          ) : pendingUsers.length === 0 ? (
            <Alert className="cyber-panel text-center">
              <FontAwesomeIcon icon={faCheck} size="4x" style={{ color: theme.success, opacity: 0.3 }} className="mb-4" />
              <h5 style={{ color: theme.textSecondary }}>✓ All Systems Operational</h5>
              <p style={{ color: theme.textSecondary }}>No pending approval requests at the moment</p>
            </Alert>
          ) : (
            <div>
              {/* Live Pending Count */}
              <div className="text-center mb-4">
                <Badge className="cyber-badge cyber-badge-warning display-6 px-4 py-3 glitch" style={{ 
                  animation: 'pulse 2s infinite', 
                  fontSize: '2rem',
                  boxShadow: `0 0 30px ${theme.warning}`
                }}>
                  {pendingUsers.length} ⏳ Pending
                </Badge>
              </div>
              
              <div className="table-responsive">
                <Table className="cyber-table">
                  <thead>
                    <tr>
                      <th><FontAwesomeIcon icon={faClock} className="me-2" /></th>
                      <th>Username</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Date</th>
                      <th>Critical Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingUsers.map((user, index) => {
                      const timeDiff = (new Date() - new Date(user.created_at)) / (1000 * 60 * 60); // hours
                      const isCritical = timeDiff > 24;
                      
                      return (
                        <tr key={user.id} className={`tilt-card ${isCritical ? 'table-danger' : ''}`} style={{ 
                          ...(isCritical && { 
                            background: `rgba(255, 58, 58, 0.1)`,
                            borderLeft: `4px solid ${theme.danger}`
                          })
                        }}>
                          <td>
                            <Badge className={`cyber-badge ${isCritical ? 'cyber-badge-danger' : 'cyber-badge-warning'}`}>
                              {Math.round(timeDiff)} Hours
                            </Badge>
                          </td>
                          <td>
                            <strong style={{ color: theme.textPrimary }}>{user.username}</strong>
                          </td>
                          <td style={{ color: theme.textSecondary, fontSize: '0.9rem' }}>
                            {user.email}
                          </td>
                          <td>
                            <Badge className={`cyber-badge fw-bold ${
                              user.role === 'company' ? 'cyber-badge-primary' : 'cyber-badge-success'
                            }`}>
                              {user.role === 'company' ? '🏢 Company' : '🚗 Driver'}
                            </Badge>
                          </td>
                          <td style={{ color: theme.textSecondary }}>
                            {new Date(user.created_at).toLocaleDateString('en-US')}
                          </td>
                          <td>
                            <Button 
                              className="cyber-btn me-2 tilt-card" 
                              size="sm"
                              ref={el => tiltRefs.current[index * 3] = el}
                              onMouseMove={(e) => handleMouseMove(e, index * 3)}
                              onMouseLeave={() => handleMouseLeave(index * 3)}
                              onClick={(e) => {
                                openDetailsModal(user);
                              }}
                            >
                              <FontAwesomeIcon icon={faInfoCircle} className="me-1" />
                              Details
                            </Button>
                            <Button 
                              className="cyber-btn cyber-btn-success tilt-card me-2" 
                              size="sm"
                              ref={el => tiltRefs.current[index * 3 + 1] = el}
                              onMouseMove={(e) => handleMouseMove(e, index * 3 + 1)}
                              onMouseLeave={() => handleMouseLeave(index * 3 + 1)}
                              onClick={(e) => {
                                createActionParticles(e.clientX, e.clientY, true);
                                handleApprove(user.id);
                              }}
                              disabled={actionInProgress}
                            >
                              <FontAwesomeIcon icon={faCheck} className="me-1" />
                              Approve ✓
                            </Button>
                            <Button 
                              className="cyber-btn cyber-btn-danger tilt-card" 
                              size="sm"
                              ref={el => tiltRefs.current[index * 3 + 2] = el}
                              onMouseMove={(e) => handleMouseMove(e, index * 3 + 2)}
                              onMouseLeave={() => handleMouseLeave(index * 3 + 2)}
                              onClick={(e) => {
                                createActionParticles(e.clientX, e.clientY, false);
                                handleReject(user.id);
                              }}
                              disabled={actionInProgress}
                            >
                              <FontAwesomeIcon icon={faTimes} className="me-1" />
                              Reject ✗
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </Table>
              </div>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Cyber Confirmation Modal */}
      <Modal 
        show={showDetailsModal} 
        onHide={() => setShowDetailsModal(false)} 
        size="lg" 
        className="cyber-modal"
        centered
      >
        <Modal.Header closeButton className="border-0 pb-3">
          <Modal.Title className="glitch">
            <FontAwesomeIcon 
              icon={selectedUser?.role === 'company' ? faBuilding : faUser} 
              className="me-2" 
              style={{ 
                color: selectedUser?.role === 'company' ? theme.primary : theme.success 
              }} 
            />
            Approval Request - {selectedUser?.username}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-4">
          {renderUserDetails()}
          
          {/* Pending Time Warning */}
          <div className="mt-4 p-3 rounded cyber-panel" style={{ 
            background: `rgba(255, 179, 0, 0.1)`,
            borderLeft: `4px solid ${theme.warning}`
          }}>
            <h6 style={{ color: theme.warning, fontWeight: 700 }}>
              <FontAwesomeIcon icon={faClock} className="me-2" />
              Wait Time: {Math.round((new Date() - new Date(selectedUser?.created_at)) / (1000 * 60 * 60))} Hours
            </h6>
          </div>
        </Modal.Body>
        <Modal.Footer className="border-0 pt-0">
          <Button 
            className="cyber-btn"
            onClick={() => setShowDetailsModal(false)}
          >
            Close
          </Button>
          <Button 
            className="cyber-btn cyber-btn-danger pulse-danger" 
            onClick={() => handleReject(selectedUser?.id)}
            disabled={actionInProgress}
            style={{ animation: 'shake 0.5s infinite' }}
          >
            {actionInProgress ? (
              <>
                <FontAwesomeIcon icon={faExclamationTriangle} className="me-1" spin />
                Processing...
              </>
            ) : (
              <>
                <FontAwesomeIcon icon={faTimes} className="me-1" />
                Reject ✗
              </>
            )}
          </Button>
          <Button 
            className="cyber-btn cyber-btn-success pulse-success" 
            onClick={() => handleApprove(selectedUser?.id)}
            disabled={actionInProgress}
            style={{ animation: 'pulse 1.5s infinite' }}
          >
            {actionInProgress ? (
              <>
                <FontAwesomeIcon icon={faChartLine} className="me-1" spin />
                Approving...
              </>
            ) : (
              <>
                <FontAwesomeIcon icon={faCheck} className="me-1" />
                Approve ✓
              </>
            )}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Inline Critical Styles */}
      <style jsx>{`
        .cyber-container {
          --cyber-warning: ${theme.warning};
          --cyber-danger: ${theme.danger};
          --cyber-success: ${theme.success};
          --cyber-primary: ${theme.primary};
        }
        
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-3px); }
          75% { transform: translateX(3px); }
        }
        
        @keyframes pulse-success {
          0%, 100% { box-shadow: 0 0 20px var(--cyber-success); }
          50% { box-shadow: 0 0 30px var(--cyber-success), 0 0 40px var(--cyber-success); }
        }
        
        @keyframes pulse-danger {
          0%, 100% { box-shadow: 0 0 20px var(--cyber-danger); }
          50% { box-shadow: 0 0 30px var(--cyber-danger), 0 0 40px var(--cyber-danger); }
        }
        
        .pulse-danger, .pulse-success {
          animation: none;
        }
        
        .pulse-danger:hover, .pulse-success:hover {
          animation-play-state: running;
        }
        
        .table-danger {
          animation: warningPulse 2s infinite;
        }
        
        @keyframes warningPulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.8; box-shadow: inset 0 0 20px rgba(255, 58, 58, 0.3); }
        }
        
        @media (prefers-reduced-motion: reduce) {
          *, .glitch, .tilt-card { animation: none !important; transform: none !important; }
        }
      `}</style>
    </div>
  );
};

export default PendingApprovals;
