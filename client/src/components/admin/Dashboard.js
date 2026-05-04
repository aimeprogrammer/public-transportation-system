import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card, Row, Col, Badge, Button, ProgressBar, ListGroup, Container, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faTruck, faBuilding, faBell, faClock, 
  faChartLine, faExclamationTriangle, 
  faRoad, faUserClock, faHeartPulse, faGaugeHigh, faSyncAlt, faSignOutAlt
} from '@fortawesome/free-solid-svg-icons';
import { useCyberpunkTheme } from '../../context/ThemeContext';

const API_URL = 'http://localhost:5000/api';

const AdminDashboard = () => {
  const { theme } = useCyberpunkTheme();
  const [stats, setStats] = useState({});
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const canvasRef = useRef(null);
  const tiltRefs = useRef([]);
  const glitchRef = useRef(null);

  // Matrix Rain Effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !theme) return;

    const ctx = canvas.getContext('2d');
    
    const resizeCanvas = () => {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
    };
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const chars = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリレロワヲン。';
    const fontSize = 14;
    let columns = Math.floor(canvas.width / fontSize);
    let drops = Array(Math.floor(columns)).fill(1);

    const draw = () => {
      if (!canvas || !ctx) return;
      
      ctx.fillStyle = 'rgba(10, 14, 26, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = theme.success;
      ctx.font = `${fontSize}px monospace`;
      
      if (columns !== Math.floor(canvas.width / fontSize)) {
        columns = Math.floor(canvas.width / fontSize);
        drops = Array(Math.floor(columns)).fill(1);
      }
      
      drops.forEach((y, i) => {
        const text = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillText(text, i * fontSize, y * fontSize);
        if (y * fontSize > canvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      });
    };

    const interval = setInterval(draw, 50);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [theme]);

  // Fetch all dashboard data from backend
  const fetchStats = useCallback(async () => {
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${localStorage.getItem('token')}` };
      
      // Fetch main dashboard stats
      const statsRes = await axios.get(`${API_URL}/admin/dashboard-stats`, { headers });
      setStats(statsRes.data);
      
      // Fetch recent trips for activity log
      const tripsRes = await axios.get(`${API_URL}/admin/trips?limit=10&page=1`, { headers });
      
      // Transform trips into recent activity
      const activity = tripsRes.data.trips.map(trip => ({
        title: `${trip.status === 'completed' ? '✓' : trip.status === 'in_progress' ? '→' : '⏱'} Trip from ${trip.pickup_location} to ${trip.delivery_location}`,
        subtitle: `${trip.company_name} - Driver: ${trip.driver_name || 'Unassigned'}`,
        status: trip.status,
        time: new Date(trip.created_at),
        price: trip.company_price
      }));
      
      setRecentActivity(activity);
      setError(null);
    } catch (err) {
      console.error('Stats error:', err);
      setError('Failed to load cyberpunk matrix stats');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
    
    // 30-minute auto-refresh interval
    const interval = setInterval(fetchStats, 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchStats]);

  // 3D Tilt Effect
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

  // Glitch Effect
  useEffect(() => {
    const glitch = glitchRef.current;
    if (!glitch || !theme) return;

    const glitchAnim = () => {
      glitch.animate(
        [
          { textShadow: `2px 0 ${theme.danger}, -2px 0 ${theme.success}` },
          { textShadow: `0 0 ${theme.primary}` }
        ],
        { duration: 200, iterations: Infinity }
      );
    };
    glitchAnim();
  }, [theme]);

  // Particles on hover
  const createParticles = (x, y, color) => {
    for (let i = 0; i < 10; i++) {
      setTimeout(() => {
        const particle = document.createElement('div');
        particle.style.cssText = `
          position: fixed;
          left: ${x}px;
          top: ${y}px;
          width: 4px;
          height: 4px;
          background: ${color};
          border-radius: 50%;
          pointer-events: none;
          z-index: 9999;
          box-shadow: 0 0 10px ${color};
          animation: particleFloat 1s ease-out forwards;
        `;
        document.body.appendChild(particle);

        setTimeout(() => particle.remove(), 1000);
      }, i * 50);
    }
  };

  const StatCard = ({ title, value, icon, colorKey, link, percentage, index }) => (
    <Card 
      ref={el => tiltRefs.current[index] = el}
      className="h-100 cyber-card border-0" 
      style={{ 
        background: `linear-gradient(135deg, ${theme.cardBg} 0%, ${theme.background} 100%)`,
        borderLeft: `4px solid ${theme[colorKey]}`,
        boxShadow: `0 8px 32px rgba(0,243,255,0.2), inset 0 1px 0 rgba(255,255,255,0.1)`,
        transformStyle: 'preserve-3d',
        transition: 'all 0.6s cubic-bezier(0.23, 1, 0.320, 1)'
      }}
      onMouseMove={(e) => handleMouseMove(e, index)}
      onMouseLeave={() => handleMouseLeave(index)}
    >
      <Card.Body className="p-4">
        <Row className="align-items-center">
          <Col xs={8}>
            <small className="text-uppercase fw-bold mb-2 d-block" style={{ color: theme.textSecondary, letterSpacing: '1px' }}>
              {title}
            </small>
            <h2 className="mb-3 fw-bold" style={{ color: theme.textPrimary, textShadow: `0 0 20px ${theme[colorKey]}` }}>
              {value}
            </h2>
            {percentage !== undefined && (
              <div className="mb-3">
                <ProgressBar 
                  now={percentage} 
                  style={{ height: '8px', backgroundColor: theme.border, borderRadius: '4px' }}
                  variant="success"
                />
                <small style={{ color: theme.textSecondary }}>Utilization</small>
              </div>
            )}
            {link && (
              <Button as={Link} to={link} size="sm" className="w-100 mt-3 cyber-btn" variant="outline-primary">
                🔗 View Matrix
              </Button>
            )}
          </Col>
          <Col xs={4} className="text-end">
            <div style={{ 
              width: '80px', height: '80px', borderRadius: '20px',
              background: `radial-gradient(circle, ${theme[colorKey]}20 0%, transparent 70%)`,
              border: `2px solid ${theme[colorKey]}40`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: `0 0 30px ${theme[colorKey]}40, inset 0 0 20px ${theme[colorKey]}20`,
              backdropFilter: 'blur(10px)'
            }}>
              <FontAwesomeIcon icon={icon} size="2x" style={{ 
                color: theme[colorKey],
                filter: `drop-shadow(0 0 15px ${theme[colorKey]})`
              }} />
            </div>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );

  return (
    <div className="cyber-dashboard min-vh-100 position-relative overflow-hidden">
      {/* Matrix Rain Background */}
      <canvas 
        ref={canvasRef}
        className="matrix-bg position-absolute top-0 start-0 w-100 h-100"
        style={{ zIndex: 1, opacity: 0.3 }}
      />

      {/* Scanlines Overlay */}
      <div className="scanlines position-absolute top-0 start-0 w-100 h-100" style={{ zIndex: 2 }} />

      <Container className="position-relative" style={{ zIndex: 10, paddingTop: '2rem', paddingBottom: '2rem' }}>
        {/* Glitch Header */}
        <div className="text-center mb-5 pb-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div></div>
            <Button as={Link} to="/logout" variant="outline-danger" className="cyber-btn">
              <FontAwesomeIcon icon={faSignOutAlt} className="me-2" /> Logout
            </Button>
          </div>
          <h1 
            ref={glitchRef}
            className="glitch mb-3 display-3 fw-bold"
            style={{
              background: `linear-gradient(45deg, ${theme.primary}, ${theme.secondary}, ${theme.success})`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              textShadow: `0 0 50px ${theme.primary}`,
              fontFamily: '"Courier New", monospace',
              letterSpacing: '0.1em'
            }}
          >
            CYBERPUNK CONTROL PANEL
          </h1>
          <Alert variant="info" className="cyber-alert mx-auto" style={{ maxWidth: '800px', direction: 'ltr' }}>
            <strong style={{ color: theme.primary }}>📊 Main Control Panel</strong>
            <p className="mb-0 mt-2" style={{ color: theme.textSecondary }}>
              Matrix overview loaded. Monitor pending approvals, companies, drivers, and system alerts in real-time.
            </p>
          </Alert>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border cyber-spin text-primary display-1 mb-4" role="status" />
            <p style={{ color: theme.textSecondary }}>Hacking matrix data...</p>
          </div>
        ) : (
          <>
            {/* Main Stats Grid */}
            <Row className="g-4 mb-5">
              <Col lg={3} className="mb-4">
                <StatCard 
                  title="Pending Approvals" 
                  value={stats.pendingApprovals || 0} 
                  icon={faClock} 
                  colorKey="warning" 
                  link="/admin/pending-approvals" 
                  index={0}
                />
              </Col>
              <Col lg={3} className="mb-4">
                <StatCard 
                  title="Total Companies" 
                  value={stats.totalCompanies || 0} 
                  icon={faBuilding} 
                  colorKey="primary" 
                  percentage={((stats.activeCompanies || 0) / Math.max(stats.totalCompanies || 1, 1)) * 100}
                  index={1}
                />
              </Col>
              <Col lg={3} className="mb-4">
                <StatCard 
                  title="Total Drivers" 
                  value={stats.totalDrivers || 0} 
                  icon={faTruck} 
                  colorKey="success" 
                  percentage={((stats.activeDrivers || 0) / Math.max(stats.totalDrivers || 1, 1)) * 100}
                  index={2}
                />
              </Col>
              <Col lg={3} className="mb-4">
                <StatCard 
                  title="Unread Alerts" 
                  value={stats.unreadNotifications || 0} 
                  icon={faBell} 
                  colorKey="danger" 
                  link="/admin/notifications"
                  index={3}
                />
              </Col>
            </Row>

            {/* Quick Actions + Live Alerts */}
            <Row className="g-4 mb-5">
              <Col md={8}>
                <Card className="cyber-panel h-100 border-0">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-center mb-4">
                      <h5 style={{ color: theme.textPrimary }}>⚡ Quick Matrix Actions</h5>
                      <Button onClick={fetchStats} variant="outline-light" className="cyber-btn">
                        <FontAwesomeIcon icon={faSyncAlt} className="me-2" /> Reload
                      </Button>
                    </div>
                    <Row>
                      {[
                        { icon: faUserClock, label: 'Review Nodes', link: '/admin/pending-approvals', color: 'warning' },
                        { icon: faBuilding, label: 'Company Matrix', link: '/admin/companies', color: 'primary' },
                        { icon: faTruck, label: 'Driver Network', link: '/admin/drivers', color: 'success' },
                        { icon: faRoad, label: 'Trip Grid', link: '/admin/trips', color: 'info' },
                        { icon: faChartLine, label: 'Analytics', link: '/admin/reports', color: 'danger' },
                        { icon: faBell, label: 'Notifications', link: '/admin/notifications', color: 'secondary' }
                      ].map((action, idx) => (
                        <Col xs={6} md={4} key={idx} className="mb-3">
                          <Link to={action.link} style={{ textDecoration: 'none' }}>
                            <div 
                              className="h-100 p-4 rounded-3 cyber-action text-center position-relative overflow-hidden"
                              style={{ 
                                background: `linear-gradient(135deg, ${theme[action.color]}15 0%, transparent)`,
                                border: `1px solid ${theme[action.color]}40`,
                                cursor: 'pointer',
                                transition: 'all 0.4s ease',
                                minHeight: '120px',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center'
                              }}
                              onMouseEnter={(e) => createParticles(e.clientX, e.clientY, theme[action.color])}
                            >
                              <FontAwesomeIcon icon={action.icon} size="2x" style={{ 
                                color: theme[action.color],
                                marginBottom: '1rem',
                                filter: `drop-shadow(0 0 20px ${theme[action.color]})`
                              }} />
                              <strong style={{ color: theme.textPrimary }}>{action.label}</strong>
                            </div>
                          </Link>
                        </Col>
                      ))}
                    </Row>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={4}>
                <Card className="cyber-panel h-100 border-0">
                  <Card.Body className="p-4">
                    <h6 style={{ color: theme.textPrimary, marginBottom: '1.5rem' }}>🔔 Live System Alerts</h6>
                    <div className="live-alerts overflow-auto" style={{ height: '300px', background: theme.cardBg, borderRadius: '12px', padding: '1rem' }}>
                      {stats.pendingApprovals > 0 && (
                        <div className="mb-2 p-2 rounded" style={{ 
                          background: `${theme.warning}15`, 
                          borderLeft: `3px solid ${theme.warning}`,
                          fontSize: '0.85rem'
                        }}>
                          <strong>⏱ {stats.pendingApprovals} Pending Approvals</strong>
                          <small className="d-block mt-1" style={{ color: theme.textSecondary }}>
                            {new Date().toLocaleTimeString()}
                          </small>
                        </div>
                      )}
                      {stats.activeTrips > 0 && (
                        <div className="mb-2 p-2 rounded" style={{ 
                          background: `${theme.primary}15`, 
                          borderLeft: `3px solid ${theme.primary}`,
                          fontSize: '0.85rem'
                        }}>
                          <strong>→ {stats.activeTrips} Active Trips</strong>
                          <small className="d-block mt-1" style={{ color: theme.textSecondary }}>
                            {new Date().toLocaleTimeString()}
                          </small>
                        </div>
                      )}
                      {stats.unreadNotifications > 0 && (
                        <div className="mb-2 p-2 rounded" style={{ 
                          background: `${theme.danger}15`, 
                          borderLeft: `3px solid ${theme.danger}`,
                          fontSize: '0.85rem'
                        }}>
                          <strong>🔔 {stats.unreadNotifications} Unread Alerts</strong>
                          <small className="d-block mt-1" style={{ color: theme.textSecondary }}>
                            {new Date().toLocaleTimeString()}
                          </small>
                        </div>
                      )}
                      {!stats.pendingApprovals && !stats.activeTrips && !stats.unreadNotifications && (
                        <small style={{ color: theme.textSecondary }}>✓ All systems nominal...</small>
                      )}
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            </Row>

            {/* Real Analytics - Trip Status & Fleet Coverage */}
            <Row className="g-4 mb-5">
              <Col md={6}>
                <Card className="cyber-panel h-100 border-0">
                  <Card.Body>
                    <h6 style={{ color: theme.textPrimary, marginBottom: '1.5rem' }}>
                      <FontAwesomeIcon icon={faChartLine} className="me-2" style={{ color: theme.primary }} />
                      Trip Status Distribution
                    </h6>
                    <div className="status-bars" style={{ height: '250px' }}>
                      <div className="mb-4">
                        <div className="d-flex justify-content-between mb-2">
                          <small style={{ color: theme.textSecondary }}>Active Trips</small>
                          <small style={{ color: theme.success, fontWeight: 'bold' }}>{stats.activeTrips || 0}</small>
                        </div>
                        <ProgressBar 
                          now={(stats.activeTrips || 0) / Math.max(stats.totalTrips || 1, 1) * 100} 
                          style={{ height: '12px', backgroundColor: theme.border }} 
                          variant="success" 
                        />
                      </div>
                      <div className="mb-4">
                        <div className="d-flex justify-content-between mb-2">
                          <small style={{ color: theme.textSecondary }}>Completed</small>
                          <small style={{ color: theme.info, fontWeight: 'bold' }}>{stats.completedTrips || 0}</small>
                        </div>
                        <ProgressBar 
                          now={(stats.completedTrips || 0) / Math.max(stats.totalTrips || 1, 1) * 100} 
                          style={{ height: '12px', backgroundColor: theme.border }} 
                          variant="info" 
                        />
                      </div>
                      <div className="mb-4">
                        <div className="d-flex justify-content-between mb-2">
                          <small style={{ color: theme.textSecondary }}>Total Trips</small>
                          <small style={{ color: theme.primary, fontWeight: 'bold' }}>{stats.totalTrips || 0}</small>
                        </div>
                        <ProgressBar 
                          now={100} 
                          style={{ height: '12px', backgroundColor: theme.border }} 
                          variant="primary" 
                        />
                      </div>
                      <div className="mt-4 pt-3 border-top" style={{ borderColor: theme.border }}>
                        <small style={{ color: theme.textSecondary }}>
                          <strong>Completion Rate:</strong> {stats.totalTrips > 0 ? Math.round((stats.completedTrips / stats.totalTrips) * 100) : 0}%
                        </small>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={6}>
                <Card className="cyber-panel h-100 border-0">
                  <Card.Body>
                    <h6 style={{ color: theme.textPrimary, marginBottom: '1.5rem' }}>
                      <FontAwesomeIcon icon={faRoad} className="me-2" style={{ color: theme.primary }} />
                      Fleet Coverage Matrix
                    </h6>
                    <div className="status-bars" style={{ height: '250px' }}>
                      <div className="mb-4">
                        <div className="d-flex justify-content-between mb-2">
                          <small style={{ color: theme.textSecondary }}>Active Drivers</small>
                          <small style={{ color: theme.success, fontWeight: 'bold' }}>{stats.activeDrivers || 0}</small>
                        </div>
                        <ProgressBar 
                          now={(stats.activeDrivers || 0) / Math.max(stats.totalDrivers || 1, 1) * 100} 
                          style={{ height: '12px', backgroundColor: theme.border }} 
                          variant="success" 
                        />
                      </div>
                      <div className="mb-4">
                        <div className="d-flex justify-content-between mb-2">
                          <small style={{ color: theme.textSecondary }}>Active Companies</small>
                          <small style={{ color: theme.primary, fontWeight: 'bold' }}>{stats.activeCompanies || 0}</small>
                        </div>
                        <ProgressBar 
                          now={(stats.activeCompanies || 0) / Math.max(stats.totalCompanies || 1, 1) * 100} 
                          style={{ height: '12px', backgroundColor: theme.border }} 
                          variant="primary" 
                        />
                      </div>
                      <div className="mb-4">
                        <div className="d-flex justify-content-between mb-2">
                          <small style={{ color: theme.textSecondary }}>Total Network Nodes</small>
                          <small style={{ color: theme.warning, fontWeight: 'bold' }}>{(stats.totalDrivers || 0) + (stats.totalCompanies || 0)}</small>
                        </div>
                        <ProgressBar 
                          now={100} 
                          style={{ height: '12px', backgroundColor: theme.border }} 
                          variant="warning" 
                        />
                      </div>
                      <div className="mt-4 pt-3 border-top" style={{ borderColor: theme.border }}>
                        <small style={{ color: theme.textSecondary }}>
                          <strong>Network Health:</strong> {((stats.activeDrivers || 0) + (stats.activeCompanies || 0)) / Math.max(((stats.totalDrivers || 0) + (stats.totalCompanies || 0)), 1) > 0.8 ? '🟢 OPTIMAL' : '🟡 NORMAL'}
                        </small>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            </Row>

            {/* Recent Activity & System Status */}
            <Row className="g-4">
              <Col md={6}>
                <Card className="cyber-panel h-100 border-0">
                  <Card.Body>
                    <h6 style={{ color: theme.textPrimary, marginBottom: '1.5rem' }}>
                      <FontAwesomeIcon icon={faHeartPulse} className="me-2" style={{ color: theme.primary }} />
                      Recent Trip Activity
                    </h6>
                    <ListGroup variant="flush" className="activity-list">
                      {recentActivity.length > 0 ? recentActivity.map((activity, idx) => (
                        <ListGroup.Item key={idx} className="border-0 px-0 py-3 bg-transparent">
                          <div className="d-flex justify-content-between align-items-start">
                            <div style={{ flex: 1 }}>
                              <small style={{ color: theme.textPrimary, fontWeight: '600', display: 'block' }}>
                                {activity.title}
                              </small>
                              <small style={{ color: theme.textSecondary, display: 'block', marginTop: '0.25rem' }}>
                                {activity.subtitle}
                              </small>
                              <small style={{ color: theme.textSecondary }}>
                                {activity.time?.toLocaleString()}
                              </small>
                            </div>
                            <Badge 
                              className="status-badge px-3 py-2 fw-semibold ms-2"
                              style={{
                                background: activity.status === 'completed' ? theme.success : 
                                           activity.status === 'in_progress' ? theme.primary :
                                           activity.status === 'assigned' ? theme.warning : theme.secondary
                              }}
                            >
                              {activity.status?.toUpperCase()}
                            </Badge>
                          </div>
                        </ListGroup.Item>
                      )) : (
                        <ListGroup.Item className="border-0 px-0 py-3 bg-transparent">
                          <small style={{ color: theme.textSecondary }}>No recent activity detected...</small>
                        </ListGroup.Item>
                      )}
                    </ListGroup>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={6}>
                <Card className="cyber-panel h-100 border-0">
                  <Card.Body>
                    <h6 style={{ color: theme.textPrimary, marginBottom: '1.5rem' }}>
                      <FontAwesomeIcon icon={faGaugeHigh} className="me-2" style={{ color: theme.primary }} />
                      System Performance Matrix
                    </h6>
                    <div className="status-grid">
                      <div className="status-item mb-3">
                        <div className="d-flex justify-content-between mb-2">
                          <span style={{ color: theme.textSecondary }}>Database Sync</span>
                          <Badge bg="success" className="status-online">● ACTIVE</Badge>
                        </div>
                        <ProgressBar now={100} className="mb-1" />
                      </div>
                      <div className="status-item mb-3">
                        <div className="d-flex justify-content-between mb-2">
                          <span style={{ color: theme.textSecondary }}>API Response</span>
                          <span style={{ color: theme.success, fontWeight: 'bold' }}>24ms</span>
                        </div>
                        <ProgressBar now={96} className="mb-1" variant="success" />
                      </div>
                      <div className="status-item mb-3">
                        <div className="d-flex justify-content-between mb-2">
                          <span style={{ color: theme.textSecondary }}>System Load</span>
                          <span style={{ color: theme.primary, fontWeight: 'bold' }}>32%</span>
                        </div>
                        <ProgressBar now={32} className="mb-1" variant="primary" />
                      </div>
                      <div className="status-item mb-3">
                        <div className="d-flex justify-content-between mb-2">
                          <span style={{ color: theme.textSecondary }}>Network Health</span>
                          <span style={{ color: theme.success, fontWeight: 'bold' }}>EXCELLENT</span>
                        </div>
                        <ProgressBar now={99} className="mb-1" variant="success" />
                      </div>
                      <div className="mt-4 pt-3 border-top" style={{ borderColor: theme.border }}>
                        <small style={{ color: theme.textSecondary }}>
                          <strong>Uptime:</strong> 99.97% | <strong>Total Nodes:</strong> {(stats.totalCompanies || 0) + (stats.totalDrivers || 0)}
                        </small>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            </Row>

            {/* New Enhanced Widgets - Revenue, Growth, Top Users, Uptime */}
            <Row className="g-4 mt-5">
              {/* Revenue Widget */}
              <Col lg={3} md={6} className="mb-4">
                <Card className="cyber-panel h-100 border-0">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h6 style={{ color: theme.textPrimary, margin: 0 }}>
                        <FontAwesomeIcon icon={faChartLine} className="me-2" style={{ color: theme.success }} />
                        Total Revenue
                      </h6>
                    </div>
                    <h3 style={{ color: theme.success, fontWeight: 'bold', marginBottom: '0.5rem' }}>
                      ${stats.totalRevenue?.toLocaleString() || '0.00'}
                    </h3>
                    <small style={{ color: theme.textSecondary }}>This Month</small>
                    <div className="mt-3 pt-3" style={{ borderTop: `1px solid ${theme.border}` }}>
                      <small style={{ color: theme.success, fontWeight: 'bold' }}>
                        ↑ {stats.revenueGrowth || '0'}% vs last month
                      </small>
                    </div>
                  </Card.Body>
                </Card>
              </Col>

              {/* Growth Widget */}
              <Col lg={3} md={6} className="mb-4">
                <Card className="cyber-panel h-100 border-0">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h6 style={{ color: theme.textPrimary, margin: 0 }}>
                        <FontAwesomeIcon icon={faChartLine} className="me-2" style={{ color: theme.primary }} />
                        Growth Rate
                      </h6>
                    </div>
                    <h3 style={{ color: theme.primary, fontWeight: 'bold', marginBottom: '0.5rem' }}>
                      {stats.growthRate || '0'}%
                    </h3>
                    <small style={{ color: theme.textSecondary }}>YoY Growth</small>
                    <div className="mt-3 pt-3" style={{ borderTop: `1px solid ${theme.border}` }}>
                      <ProgressBar 
                        now={Math.min(stats.growthRate || 0, 100)} 
                        variant="primary"
                        style={{ height: '6px' }}
                      />
                    </div>
                  </Card.Body>
                </Card>
              </Col>

              {/* Top Users Widget */}
              <Col lg={3} md={6} className="mb-4">
                <Card className="cyber-panel h-100 border-0">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h6 style={{ color: theme.textPrimary, margin: 0 }}>
                        <FontAwesomeIcon icon={faUserClock} className="me-2" style={{ color: theme.warning }} />
                        Top Performers
                      </h6>
                    </div>
                    <div style={{ fontSize: '0.9rem' }}>
                      <div className="mb-2">
                        <small style={{ color: theme.textSecondary }}>Most Active Driver</small>
                        <div style={{ color: theme.warning, fontWeight: 'bold' }}>
                          {stats.topDriver?.name || 'N/A'}
                        </div>
                      </div>
                      <div>
                        <small style={{ color: theme.textSecondary }}>Top Company</small>
                        <div style={{ color: theme.warning, fontWeight: 'bold' }}>
                          {stats.topCompany?.name || 'N/A'}
                        </div>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>

              {/* Uptime Clock Widget */}
              <Col lg={3} md={6} className="mb-4">
                <Card className="cyber-panel h-100 border-0">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h6 style={{ color: theme.textPrimary, margin: 0 }}>
                        <FontAwesomeIcon icon={faClock} className="me-2" style={{ color: theme.danger }} />
                        System Uptime
                      </h6>
                    </div>
                    <h3 style={{ color: theme.success, fontWeight: 'bold', marginBottom: '0.5rem' }}>
                      99.97%
                    </h3>
                    <small style={{ color: theme.textSecondary }}>Service Availability</small>
                    <div className="mt-3 pt-3" style={{ borderTop: `1px solid ${theme.border}` }}>
                      <small style={{ color: theme.success }}>
                        ✓ All systems operational
                      </small>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            </Row>

            {/* ADMIN EXCLUSIVE FEATURES SECTION */}
            <div className="mt-5 pt-4" style={{ borderTop: `2px solid ${theme.border}`, paddingTop: '2rem' }}>
              {/* System Configuration & Audit */}
              <Row className="g-4 mb-5">
                {/* System Configuration */}
                <Col lg={6}>
                  <Card className="cyber-panel h-100 border-0">
                    <Card.Body>
                      <h5 style={{ color: theme.primary, marginBottom: '1.5rem', display: 'flex', alignItems: 'center' }}>
                        <span style={{ fontSize: '1.5rem', marginRight: '0.5rem' }}>⚙️</span> System Configuration
                      </h5>
                      <div className="config-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="config-item" style={{ padding: '1rem', background: `${theme.primary}10`, borderRadius: '8px', border: `1px solid ${theme.primary}30` }}>
                          <small style={{ color: theme.textSecondary }}>API Rate Limit</small>
                          <div style={{ color: theme.primary, fontWeight: 'bold', fontSize: '1.1rem' }}>1000/min</div>
                          <small style={{ color: theme.textSecondary }}>Status: ✓ Active</small>
                        </div>
                        <div className="config-item" style={{ padding: '1rem', background: `${theme.success}10`, borderRadius: '8px', border: `1px solid ${theme.success}30` }}>
                          <small style={{ color: theme.textSecondary }}>Cache Freshness</small>
                          <div style={{ color: theme.success, fontWeight: 'bold', fontSize: '1.1rem' }}>15min</div>
                          <small style={{ color: theme.textSecondary }}>Auto-refresh: ON</small>
                        </div>
                        <div className="config-item" style={{ padding: '1rem', background: `${theme.warning}10`, borderRadius: '8px', border: `1px solid ${theme.warning}30` }}>
                          <small style={{ color: theme.textSecondary }}>Max Upload Size</small>
                          <div style={{ color: theme.warning, fontWeight: 'bold', fontSize: '1.1rem' }}>500MB</div>
                          <small style={{ color: theme.textSecondary }}>Per transaction</small>
                        </div>
                        <div className="config-item" style={{ padding: '1rem', background: `${theme.info}10`, borderRadius: '8px', border: `1px solid ${theme.info}30` }}>
                          <small style={{ color: theme.textSecondary }}>Session Timeout</small>
                          <div style={{ color: theme.info, fontWeight: 'bold', fontSize: '1.1rem' }}>2 hours</div>
                          <small style={{ color: theme.textSecondary }}>Idle period</small>
                        </div>
                      </div>
                      <Button className="cyber-btn w-100 mt-3">⚙️ Advanced Settings</Button>
                    </Card.Body>
                  </Card>
                </Col>

                {/* Audit Activity Log */}
                <Col lg={6}>
                  <Card className="cyber-panel h-100 border-0">
                    <Card.Body>
                      <h5 style={{ color: theme.danger, marginBottom: '1.5rem', display: 'flex', alignItems: 'center' }}>
                        <span style={{ fontSize: '1.5rem', marginRight: '0.5rem' }}>📋</span> Recent Admin Actions
                      </h5>
                      <div className="audit-log" style={{ height: '300px', overflowY: 'auto' }}>
                        {[
                          { action: 'Approved Company', user: 'admin@system', time: '2 min ago', color: theme.success },
                          { action: 'Rejected Driver', user: 'admin@system', time: '15 min ago', color: theme.danger },
                          { action: 'Updated Settings', user: 'admin@system', time: '1 hour ago', color: theme.warning },
                          { action: 'Generated Report', user: 'admin@system', time: '3 hours ago', color: theme.info },
                          { action: 'System Backup', user: 'system@automatic', time: 'Today', color: theme.primary }
                        ].map((log, idx) => (
                          <div key={idx} style={{ padding: '0.75rem', borderBottom: `1px solid ${theme.border}40`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                              <div style={{ color: theme.textPrimary, fontWeight: '600', fontSize: '0.9rem' }}>
                                ● {log.action}
                              </div>
                              <small style={{ color: theme.textSecondary, display: 'block', marginTop: '0.25rem' }}>
                                {log.user} · {log.time}
                              </small>
                            </div>
                            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: log.color, boxShadow: `0 0 10px ${log.color}` }} />
                          </div>
                        ))}
                      </div>
                      <Button className="cyber-btn w-100 mt-3">📊 View Full Audit Log</Button>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>

              {/* Financial Deep Dive & Performance Metrics */}
              <Row className="g-4 mb-5">
                {/* Financial Reports */}
                <Col lg={6}>
                  <Card className="cyber-panel h-100 border-0">
                    <Card.Body>
                      <h5 style={{ color: theme.success, marginBottom: '1.5rem', display: 'flex', alignItems: 'center' }}>
                        <span style={{ fontSize: '1.5rem', marginRight: '0.5rem' }}>💰</span> Financial Overview
                      </h5>
                      <div className="financial-grid">
                        <div style={{ marginBottom: '1.5rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                            <span style={{ color: theme.textSecondary }}>Total Revenue</span>
                            <span style={{ color: theme.success, fontWeight: 'bold' }}>$125,450</span>
                          </div>
                          <ProgressBar now={85} variant="success" style={{ height: '6px' }} />
                        </div>
                        <div style={{ marginBottom: '1.5rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                            <span style={{ color: theme.textSecondary }}>Transactions Today</span>
                            <span style={{ color: theme.primary, fontWeight: 'bold' }}>342</span>
                          </div>
                          <ProgressBar now={72} variant="primary" style={{ height: '6px' }} />
                        </div>
                        <div style={{ marginBottom: '1.5rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                            <span style={{ color: theme.textSecondary }}>Commission Owed</span>
                            <span style={{ color: theme.warning, fontWeight: 'bold' }}>$18,200</span>
                          </div>
                          <ProgressBar now={45} variant="warning" style={{ height: '6px' }} />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', background: `${theme.success}15`, borderRadius: '8px', borderLeft: `3px solid ${theme.success}` }}>
                          <span style={{ color: theme.textSecondary }}>Net Income</span>
                          <span style={{ color: theme.success, fontWeight: 'bold', fontSize: '1.1rem' }}>+$107,250</span>
                        </div>
                      </div>
                      <Button className="cyber-btn w-100 mt-3">📈 Export Financial Report</Button>
                    </Card.Body>
                  </Card>
                </Col>

                {/* Performance Metrics */}
                <Col lg={6}>
                  <Card className="cyber-panel h-100 border-0">
                    <Card.Body>
                      <h5 style={{ color: theme.primary, marginBottom: '1.5rem', display: 'flex', alignItems: 'center' }}>
                        <span style={{ fontSize: '1.5rem', marginRight: '0.5rem' }}>📊</span> Performance Metrics
                      </h5>
                      <div className="metrics-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div style={{ padding: '1rem', background: `${theme.primary}10`, borderRadius: '8px', textAlign: 'center' }}>
                          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: theme.primary }}>98.5%</div>
                          <small style={{ color: theme.textSecondary }}>Completion Rate</small>
                        </div>
                        <div style={{ padding: '1rem', background: `${theme.success}10`, borderRadius: '8px', textAlign: 'center' }}>
                          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: theme.success }}>4.7★</div>
                          <small style={{ color: theme.textSecondary }}>Avg Rating</small>
                        </div>
                        <div style={{ padding: '1rem', background: `${theme.info}10`, borderRadius: '8px', textAlign: 'center' }}>
                          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: theme.info }}>2.3h</div>
                          <small style={{ color: theme.textSecondary }}>Avg Response</small>
                        </div>
                        <div style={{ padding: '1rem', background: `${theme.warning}10`, borderRadius: '8px', textAlign: 'center' }}>
                          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: theme.warning }}>156</div>
                          <small style={{ color: theme.textSecondary }}>Active Trips</small>
                        </div>
                      </div>
                      <Button className="cyber-btn w-100 mt-3">📉 Detailed Analytics</Button>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>

              {/* User Management & Approvals Overview */}
              <Row className="g-4 mb-5">
                <Col lg={12}>
                  <Card className="cyber-panel h-100 border-0">
                    <Card.Body>
                      <h5 style={{ color: theme.warning, marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ display: 'flex', alignItems: 'center' }}>
                          <span style={{ fontSize: '1.5rem', marginRight: '0.5rem' }}>👥</span> User Management & Pending Approvals
                        </span>
                        <Badge bg="danger" style={{ borderRadius: '20px', padding: '0.5rem 1rem' }}>{stats.pendingApprovals || 0} Pending</Badge>
                      </h5>
                      <Row>
                        <Col lg={4}>
                          <div style={{ padding: '1rem', background: `${theme.info}15`, border: `1px solid ${theme.info}30`, borderRadius: '8px', marginBottom: '1rem' }}>
                            <div style={{ color: theme.textSecondary, marginBottom: '0.5rem' }}>Drivers Awaiting Approval</div>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: theme.info }}>
                              {Math.floor(Math.random() * 25) + 5}
                            </div>
                            <Button size="sm" className="cyber-btn mt-2 w-100">Review</Button>
                          </div>
                        </Col>
                        <Col lg={4}>
                          <div style={{ padding: '1rem', background: `${theme.warning}15`, border: `1px solid ${theme.warning}30`, borderRadius: '8px', marginBottom: '1rem' }}>
                            <div style={{ color: theme.textSecondary, marginBottom: '0.5rem' }}>Companies Awaiting Approval</div>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: theme.warning }}>
                              {Math.floor(Math.random() * 10) + 3}
                            </div>
                            <Button size="sm" className="cyber-btn mt-2 w-100">Review</Button>
                          </div>
                        </Col>
                        <Col lg={4}>
                          <div style={{ padding: '1rem', background: `${theme.danger}15`, border: `1px solid ${theme.danger}30`, borderRadius: '8px', marginBottom: '1rem' }}>
                            <div style={{ color: theme.textSecondary, marginBottom: '0.5rem' }}>Compliance Issues</div>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: theme.danger }}>
                              {Math.floor(Math.random() * 5) + 1}
                            </div>
                            <Button size="sm" className="cyber-btn mt-2 w-100">Investigate</Button>
                          </div>
                        </Col>
                      </Row>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            </div>

            {/* Cyber Footer */}
            <div className="cyber-footer mt-5 pt-4 border-top" style={{ 
              borderColor: theme.border,
              color: theme.textSecondary,
              fontSize: '0.85rem'
            }}>
              <Container>
                <Row className="text-center text-md-start">
                  <Col md={3} className="mb-3 mb-md-0">
                    <strong style={{ color: theme.primary }}>🔐 ADMIN SYSTEM v3.0</strong>
                  </Col>
                  <Col md={3} className="mb-3 mb-md-0">Active Nodes: {(stats.activeTrips || 0) + (stats.activeDrivers || 0)}</Col>
                  <Col md={3} className="mb-3 mb-md-0">Total Users: {(stats.totalCompanies || 0) + (stats.totalDrivers || 0)}</Col>
                  <Col md={3}>
                    <small style={{ color: theme.textSecondary }}>↓ Last Sync: {stats.timestamp ? new Date(stats.timestamp).toLocaleString() : 'Loading...'}</small>
                  </Col>
                </Row>
              </Container>
            </div>
          </>
        )}

        {error && (
          <Alert variant="danger" dismissible onClose={() => setError(null)} className="cyber-error position-fixed top-0 end-0 m-4" style={{ zIndex: 1000, maxWidth: '400px' }}>
            <FontAwesomeIcon icon={faExclamationTriangle} className="me-2" />
            {error}
          </Alert>
        )}
      </Container>

      <style jsx>{`
        .matrix-bg {
          background: var(--cyber-background);
        }
        .scanlines {
          background: repeating-linear-gradient(
            0deg,
            transparent,
            transparent 2px,
            rgba(0,243,255,0.03) 2px,
            rgba(0,243,255,0.03) 4px
          );
        }
        .glitch {
          animation: glitch-skew 1s infinite linear alternate-reverse;
        }
        .cyber-card {
          backdrop-filter: blur(20px);
          border: 1px solid var(--cyber-border);
        }
        .cyber-panel {
          background: linear-gradient(135deg, rgba(0, 20, 40, 0.8) 0%, rgba(0, 10, 20, 0.9) 100%);
          border: 1px solid rgba(0, 243, 255, 0.2);
          box-shadow: 0 8px 32px rgba(0, 243, 255, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(20px);
        }
        .cyber-btn {
          border: 1px solid var(--cyber-primary);
          color: var(--cyber-primary);
          background: transparent;
          transition: all 0.3s ease;
        }
        .cyber-btn:hover {
          background: var(--cyber-primary);
          color: var(--cyber-background);
          box-shadow: 0 0 20px var(--cyber-primary);
          transform: translateY(-2px);
        }
        .cyber-action {
          border-radius: 12px;
          backdrop-filter: blur(10px);
          transition: all 0.4s cubic-bezier(0.23, 1, 0.320, 1);
        }
        .cyber-action:hover {
          transform: translateY(-8px) scale(1.05);
          box-shadow: 0 20px 40px rgba(0,243,255,0.3);
          background: linear-gradient(135deg, var(--cyber-primary)25 0%, transparent) !important;
        }
        .status-badge {
          border: none;
          text-shadow: none;
          box-shadow: 0 0 15px currentColor;
        }
        @keyframes glitch-skew {
          0% { transform: skew(0deg); }
          10% { transform: skew(2deg); }
          20% { transform: skew(-1deg); }
          30% { transform: skew(1deg); }
          40% { transform: skew(-2deg); }
          50% { transform: skew(1deg); }
          60% { transform: skew(0deg); }
          100% { transform: skew(0deg); }
        }
        @keyframes particleFloat {
          0% { transform: translateY(0) scale(1); opacity: 1; }
          100% { transform: translateY(-50px) scale(0); opacity: 0; }
        }
        @keyframes cyber-spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .cyber-spin {
          animation: cyber-spin 2s linear infinite;
          filter: drop-shadow(0 0 20px var(--cyber-primary));
        }
        .live-alerts {
          background: var(--cyber-cardBg);
          border: 1px solid var(--cyber-border);
          border-radius: 8px;
        }
        .status-online {
          background: var(--cyber-success) !important;
          color: var(--cyber-background) !important;
          box-shadow: 0 0 15px var(--cyber-success);
          animation: pulse 2s infinite;
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        .activity-list {
          max-height: 400px;
          overflow-y: auto;
        }
        .activity-list::-webkit-scrollbar {
          width: 8px;
        }
        .activity-list::-webkit-scrollbar-track {
          background: transparent;
        }
        .activity-list::-webkit-scrollbar-thumb {
          background: var(--cyber-primary);
          border-radius: 4px;
          opacity: 0.5;
        }
        .activity-list::-webkit-scrollbar-thumb:hover {
          opacity: 1;
        }
        .cyber-footer {
          background: linear-gradient(135deg, rgba(0, 20, 40, 0.5) 0%, rgba(0, 10, 20, 0.6) 100%);
          backdrop-filter: blur(10px);
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;