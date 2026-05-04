import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card, Row, Col, Badge, Button, Container, Alert, ProgressBar } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faRoute, faCar, faBell, faUsers, faCheckCircle, faExclamationCircle,
  faSyncAlt, faSignOutAlt, faChartLine, faRoad, faHeartPulse, faGaugeHigh
} from '@fortawesome/free-solid-svg-icons';
import { useCyberpunkTheme } from '../../context/ThemeContext';

const API_URL = 'http://localhost:5000/api';

const formatDateTime = (dateStr, timeStr) => {
  if (!dateStr || !timeStr) return 'Not scheduled';
  try {
    const dateObj = new Date(`${dateStr}T${timeStr}`);
    if (isNaN(dateObj.getTime())) return 'Invalid Date';
    return dateObj.toLocaleString();
  } catch (error) {
    return `${dateStr} ${timeStr}`;
  }
};

const CompanyDashboard = () => {
  const { theme } = useCyberpunkTheme();
  const [stats, setStats] = useState({
    activeTrips: 0, pendingTrips: 0, completedTrips: 0,
    tripRequests: 0, totalRevenue: 0, unreadNotifications: 0, availableDrivers: 0,
    averageRating: 0
  });
  const [recentTrips, setRecentTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const canvasRef = useRef(null);
  const tiltRefs = useRef([]);
  const glitchRef = useRef(null);

  // Matrix Rain
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !theme) return;
    const ctx = canvas.getContext('2d');
    const resize = () => { canvas.width = canvas.clientWidth; canvas.height = canvas.clientHeight; };
    resize();
    window.addEventListener('resize', resize);
    const chars = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリレロワヲン';
    const fontSize = 14;
    let columns = Math.floor(canvas.width / fontSize);
    let drops = Array(columns).fill(1);
    const draw = () => {
      if (!canvas || !ctx) return;
      ctx.fillStyle = 'rgba(10, 14, 26, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = theme.success;
      ctx.font = `${fontSize}px monospace`;
      if (columns !== Math.floor(canvas.width / fontSize)) {
        columns = Math.floor(canvas.width / fontSize);
        drops = Array(columns).fill(1);
      }
      drops.forEach((y, i) => {
        ctx.fillText(chars[Math.floor(Math.random() * chars.length)], i * fontSize, y * fontSize);
        if (y * fontSize > canvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      });
    };
    const interval = setInterval(draw, 50);
    return () => { clearInterval(interval); window.removeEventListener('resize', resize); };
  }, [theme]);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, tripsRes, driversRes] = await Promise.all([
        axios.get(`${API_URL}/company/dashboard-stats`),
        axios.get(`${API_URL}/company/trips?status=active`),
        axios.get(`${API_URL}/company/drivers`)
      ]);
      setStats({ ...statsRes.data, availableDrivers: driversRes.data.length });
      setRecentTrips(tripsRes.data.map(t => ({ ...t, driver_name: t.driver_name || 'Unassigned' })).slice(0, 5));
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchDashboardData]);

  // 3D Tilt
  const handleMouseMove = useCallback((e, index) => {
    const card = tiltRefs.current[index];
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const rotateX = (e.clientY - rect.top - rect.height / 2) / 10;
    const rotateY = (rect.width / 2 - (e.clientX - rect.left)) / 10;
    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.05,1.05,1.05)`;
  }, []);
  const handleMouseLeave = useCallback((index) => {
    const card = tiltRefs.current[index];
    if (card) card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1,1,1)';
  }, []);

  // Glitch
  useEffect(() => {
    const g = glitchRef.current;
    if (!g || !theme) return;
    g.animate([
      { textShadow: `2px 0 ${theme.danger}, -2px 0 ${theme.success}` },
      { textShadow: `0 0 ${theme.primary}` }
    ], { duration: 200, iterations: Infinity });
  }, [theme]);

  // Particles
  const createParticles = (x, y, color) => {
    for (let i = 0; i < 10; i++) {
      setTimeout(() => {
        const p = document.createElement('div');
        p.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:4px;height:4px;background:${color};border-radius:50%;pointer-events:none;z-index:9999;box-shadow:0 0 10px ${color};animation:particleFloat 1s ease-out forwards;`;
        document.body.appendChild(p);
        setTimeout(() => p.remove(), 1000);
      }, i * 50);
    }
  };

  const getStatusBadge = (status) => {
    const map = {
      pending: 'cyber-badge-warning', assigned: 'cyber-badge-info',
      in_progress: 'cyber-badge', completed: 'cyber-badge-success',
      cancelled: 'cyber-badge-danger'
    };
    return <Badge className={map[status] || 'cyber-badge'}>{status?.toUpperCase() || 'UNKNOWN'}</Badge>;
  };

  const StatCard = ({ title, value, icon, colorKey, link, linkText, index }) => (
    <Card
      ref={el => tiltRefs.current[index] = el}
      className="h-100 cyber-card border-0"
      style={{
        background: `linear-gradient(135deg, ${theme.cardBg} 0%, ${theme.background} 100%)`,
        borderLeft: `4px solid ${theme[colorKey]}`,
        boxShadow: `0 8px 32px rgba(0,243,255,0.2), inset 0 1px 0 rgba(255,255,255,0.1)`,
        transformStyle: 'preserve-3d', transition: 'all 0.6s cubic-bezier(0.23, 1, 0.320, 1)'
      }}
      onMouseMove={(e) => handleMouseMove(e, index)}
      onMouseLeave={() => handleMouseLeave(index)}
    >
      <Card.Body className="p-4">
        <Row className="align-items-center">
          <Col xs={8}>
            <small className="text-uppercase fw-bold mb-2 d-block" style={{ color: theme.textSecondary, letterSpacing: '1px' }}>{title}</small>
            <h2 className="mb-3 fw-bold" style={{ color: theme.textPrimary, textShadow: `0 0 20px ${theme[colorKey]}` }}>{value}</h2>
            {link && <Button as={Link} to={link} size="sm" className="w-100 mt-3 cyber-btn">🔗 {linkText}</Button>}
          </Col>
          <Col xs={4} className="text-end">
            <div style={{
              width: '70px', height: '70px', borderRadius: '16px',
              background: `radial-gradient(circle, ${theme[colorKey]}20 0%, transparent 70%)`,
              border: `2px solid ${theme[colorKey]}40`, display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: `0 0 25px ${theme[colorKey]}40, inset 0 0 15px ${theme[colorKey]}20`, backdropFilter: 'blur(10px)'
            }}>
              <FontAwesomeIcon icon={icon} size="2x" style={{ color: theme[colorKey], filter: `drop-shadow(0 0 10px ${theme[colorKey]})` }} />
            </div>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );

  return (
    <div className="cyber-dashboard min-vh-100 position-relative overflow-hidden">
      <canvas 
        ref={canvasRef}
        className="matrix-bg position-absolute top-0 start-0 w-100 h-100"
        style={{ zIndex: 1, opacity: 0.25 }}
      />
      <div className="scanlines position-absolute top-0 start-0 w-100 h-100" style={{ zIndex: 2 }} />

      <Container className="position-relative" style={{ zIndex: 10, paddingTop: '2rem', paddingBottom: '2rem' }}>
        {/* Header */}
        <div className="text-center mb-5 pb-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div></div>
            <div className="d-flex gap-2">
              <Button as={Link} to="/company/trips/create" className="cyber-btn cyber-btn-success">⚡ Create Trip</Button>
              <Button as={Link} to="/logout" className="cyber-btn cyber-btn-danger"><FontAwesomeIcon icon={faSignOutAlt} className="me-2" /> Logout</Button>
            </div>
          </div>
          <h1 
            ref={glitchRef} 
            className="glitch mb-3 display-4 fw-bold" 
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
            COMPANY COMMAND CENTER
          </h1>
          <Alert variant="info" className="mx-auto" style={{ maxWidth: '800px', direction: 'ltr', background: 'rgba(0,243,255,0.1)', border: `1px solid ${theme.primary}40`, color: theme.textPrimary }}>
            <strong style={{ color: theme.primary }}>📊 Company Dashboard</strong>
            <p className="mb-0 mt-2" style={{ color: theme.textSecondary }}>Here you can see a summary of your trips, driver requests, revenue, and notifications.</p>
          </Alert>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <div className="cyber-spinner mx-auto mb-4" />
            <p style={{ color: theme.textSecondary }}>Syncing with corporate matrix...</p>
          </div>
        ) : (
          <>
            <Row className="g-4 mb-5">
              <Col lg={3} className="mb-4"><StatCard title="Active Trips" value={stats.activeTrips} icon={faRoute} colorKey="primary" link="/company/trips?status=active" linkText="View" index={0} /></Col>
              <Col lg={3} className="mb-4"><StatCard title="Pending Trips" value={stats.pendingTrips} icon={faExclamationCircle} colorKey="warning" link="/company/trips?status=pending" linkText="View" index={1} /></Col>
              <Col lg={3} className="mb-4"><StatCard title="Driver Requests" value={<span>{stats.tripRequests} {stats.tripRequests > 0 && <Badge className="cyber-badge-danger">NEW</Badge>}</span>} icon={faUsers} colorKey="secondary" link="/company/trip-requests" linkText="Review" index={2} /></Col>
              <Col lg={3} className="mb-4"><StatCard title="Completed Trips" value={stats.completedTrips} icon={faCheckCircle} colorKey="success" link="/company/trips?status=completed" linkText="View" index={3} /></Col>
            </Row>

            <Row className="g-4 mb-5">
              <Col lg={3} md={6} className="mb-4"><StatCard title="Notifications" value={<span>{stats.unreadNotifications} {stats.unreadNotifications > 0 && <Badge className="cyber-badge-danger">NEW</Badge>}</span>} icon={faBell} colorKey="info" link="/company/notifications" linkText="Check" index={4} /></Col>
              <Col lg={3} md={6} className="mb-4"><StatCard title="Available Drivers" value={stats.availableDrivers || 0} icon={faCar} colorKey="danger" link="/company/drivers" linkText="Fleet" index={5} /></Col>
            </Row>

            {/* Quick Actions + Pulse */}
            <Row className="g-4 mb-5">
              <Col md={8}>
                <Card className="cyber-panel h-100 border-0">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-center mb-4">
                      <h5 style={{ color: theme.textPrimary }}><FontAwesomeIcon icon={faChartLine} className="me-2" style={{ color: theme.primary }} />⚡ Quick Matrix Actions</h5>
                      <Button onClick={fetchDashboardData} className="cyber-btn"><FontAwesomeIcon icon={faSyncAlt} className="me-2" /> Reload</Button>
                    </div>
                    <Row>
                      {[
                        { icon: faRoad, label: 'Trip Grid', link: '/company/trips', color: 'primary' },
                        { icon: faUsers, label: 'Driver Nodes', link: '/company/drivers', color: 'success' },
                        { icon: faCar, label: 'Fleet', link: '/company/available-drivers', color: 'info' },
                        { icon: faBell, label: 'Notifications', link: '/company/notifications', color: 'secondary' },
                        { icon: faChartLine, label: 'Analytics', link: '/company/reports', color: 'danger' },
                        { icon: faCheckCircle, label: 'Trip Requests', link: '/company/trip-requests', color: 'warning' }
                      ].map((action, idx) => (
                        <Col xs={6} md={4} key={idx} className="mb-3">
                          <Link to={action.link} style={{ textDecoration: 'none' }}>
                            <div className="h-100 p-4 rounded-3 text-center position-relative overflow-hidden"
                              style={{
                                background: `linear-gradient(135deg, ${theme[action.color]}15 0%, transparent)`,
                                border: `1px solid ${theme[action.color]}40`, cursor: 'pointer', transition: 'all 0.4s ease',
                                minHeight: '120px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
                              }}
                              onMouseEnter={(e) => createParticles(e.clientX, e.clientY, theme[action.color])}
                            >
                              <FontAwesomeIcon icon={action.icon} size="2x" style={{ color: theme[action.color], marginBottom: '1rem', filter: `drop-shadow(0 0 15px ${theme[action.color]})` }} />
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
                    <h6 style={{ color: theme.textPrimary, marginBottom: '1.5rem' }}><FontAwesomeIcon icon={faGaugeHigh} className="me-2" style={{ color: theme.primary }} />Business Pulse</h6>
                    <div className="overflow-auto" style={{ height: '250px', background: theme.cardBg, borderRadius: '12px', padding: '1rem' }}>
                      <div className="mb-3 p-2 rounded" style={{ background: `${theme.primary}15`, borderLeft: `3px solid ${theme.primary}`, fontSize: '0.85rem' }}>
                        <strong style={{ color: theme.primary }}>Revenue</strong>
                        <small className="d-block mt-1" style={{ color: theme.textSecondary }}>${(stats.totalRevenue || 0).toLocaleString()}</small>
                      </div>
                      <div className="mb-3 p-2 rounded" style={{ background: `${theme.success}15`, borderLeft: `3px solid ${theme.success}`, fontSize: '0.85rem' }}>
                        <strong style={{ color: theme.success }}>Fleet Online</strong>
                        <small className="d-block mt-1" style={{ color: theme.textSecondary }}>{stats.availableDrivers || 0} drivers available</small>
                      </div>
                      <div className="mb-3 p-2 rounded" style={{ background: `${theme.warning}15`, borderLeft: `3px solid ${theme.warning}`, fontSize: '0.85rem' }}>
                        <strong style={{ color: theme.warning }}>Pending</strong>
                        <small className="d-block mt-1" style={{ color: theme.textSecondary }}>{stats.pendingTrips || 0} trips awaiting assignment</small>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            </Row>

            {/* Recent Trips & Business Summary */}
            <Row className="g-4 mb-5">
              <Col md={6}>
                <Card className="cyber-panel h-100 border-0">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h6 style={{ color: theme.textPrimary }}>
                        <FontAwesomeIcon icon={faHeartPulse} className="me-2" style={{ color: theme.primary }} />Recent Trips
                      </h6>
                      <Button as={Link} to="/company/trips" className="cyber-btn" size="sm">View All</Button>
                    </div>
                    <div className="table-responsive">
                      <table className="table cyber-table">
                        <thead>
                          <tr>
                            <th>From</th>
                            <th>To</th>
                            <th>Date</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {recentTrips.map(trip => (
                            <tr key={trip.id}>
                              <td style={{ color: theme.textPrimary }}>{trip.pickup_location}</td>
                              <td style={{ color: theme.textPrimary }}>{trip.destination}</td>
                              <td style={{ color: theme.textSecondary }}>{formatDateTime(trip.trip_date, trip.departure_time)}</td>
                              <td>{getStatusBadge(trip.status)}</td>
                            </tr>
                          ))}
                          {recentTrips.length === 0 && (
                            <tr>
                              <td colSpan="4" className="text-center py-4" style={{ color: theme.textSecondary }}>No trips in the system...</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={6}>
                <Card className="cyber-panel h-100 border-0">
                  <Card.Body>
                    <h6 style={{ color: theme.textPrimary, marginBottom: '1.5rem' }}><FontAwesomeIcon icon={faChartLine} className="me-2" style={{ color: theme.primary }} />Business Summary</h6>
                    <div className="my-4">
                      <Row className="mb-4">
                        <Col md={6} className="text-center">
                          <h3 style={{ color: theme.primary, fontWeight: 'bold' }}>${(stats.totalRevenue || 0).toLocaleString()}</h3>
                          <p style={{ color: theme.textSecondary }}>Total Revenue</p>
                        </Col>
                        <Col md={6} className="text-center">
                          <h3 style={{ color: theme.success, fontWeight: 'bold' }}>{stats.completedTrips + stats.activeTrips + stats.pendingTrips}</h3>
                          <p style={{ color: theme.textSecondary }}>Total Trips</p>
                        </Col>
                      </Row>
                      <Row>
                        <Col md={6} className="text-center">
                          <h3 style={{ color: theme.warning, fontWeight: 'bold' }}>{stats.averageRating ? parseFloat(stats.averageRating).toFixed(1) : '0.0'}</h3>
                          <p style={{ color: theme.textSecondary }}>Average Rating</p>
                        </Col>
                      </Row>
                    </div>
                    <div className="d-grid">
                      <Button as={Link} to="/company/reports" className="cyber-btn">Generate Reports</Button>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            </Row>

            {/* COMPANY EXCLUSIVE FEATURES - Fleet, Billing, Analytics */}
            <Row className="g-4 mt-5 mb-5">
              {/* Fleet Management */}
              <Col lg={6}>
                <Card className="cyber-panel h-100 border-0">
                  <Card.Body>
                    <h5 style={{ color: theme.success, marginBottom: '1.5rem', display: 'flex', alignItems: 'center' }}>
                      <span style={{ fontSize: '1.5rem', marginRight: '0.5rem' }}>🚙</span> Fleet Status
                    </h5>
                    <div style={{ marginBottom: '1rem' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div style={{ padding: '1rem', background: `${theme.success}15`, borderRadius: '8px', textAlign: 'center' }}>
                          <small style={{ color: theme.textSecondary }}>Active Vehicles</small>
                          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: theme.success }}>{stats.availableDrivers}</div>
                        </div>
                        <div style={{ padding: '1rem', background: `${theme.info}15`, borderRadius: '8px', textAlign: 'center' }}>
                          <small style={{ color: theme.textSecondary }}>On Trip</small>
                          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: theme.info }}>{stats.activeTrips}</div>
                        </div>
                        <div style={{ padding: '1rem', background: `${theme.warning}15`, borderRadius: '8px', textAlign: 'center' }}>
                          <small style={{ color: theme.textSecondary }}>Idle</small>
                          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: theme.warning }}>{Math.max(0, stats.availableDrivers - stats.activeTrips)}</div>
                        </div>
                        <div style={{ padding: '1rem', background: `${theme.danger}15`, borderRadius: '8px', textAlign: 'center' }}>
                          <small style={{ color: theme.textSecondary }}>Maintenance</small>
                          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: theme.danger }}>2</div>
                        </div>
                      </div>
                    </div>
                    <Button as={Link} to="/company/drivers" className="cyber-btn w-100">Manage Fleet</Button>
                  </Card.Body>
                </Card>
              </Col>

              {/* Billing & Revenue */}
              <Col lg={6}>
                <Card className="cyber-panel h-100 border-0">
                  <Card.Body>
                    <h5 style={{ color: theme.success, marginBottom: '1.5rem', display: 'flex', alignItems: 'center' }}>
                      <span style={{ fontSize: '1.5rem', marginRight: '0.5rem' }}>💳</span> Billing & Revenue
                    </h5>
                    <div style={{ marginBottom: '1rem' }}>
                      <div style={{ marginBottom: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                          <span style={{ color: theme.textSecondary }}>Monthly Revenue</span>
                          <span style={{ color: theme.success, fontWeight: 'bold' }}>${(stats.totalRevenue || 0).toLocaleString()}</span>
                        </div>
                        <ProgressBar now={80} variant="success" style={{ height: '8px' }} />
                      </div>
                      <div style={{ marginBottom: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                          <span style={{ color: theme.textSecondary }}>Pending Invoices</span>
                          <span style={{ color: theme.warning, fontWeight: 'bold' }}>$5,250</span>
                        </div>
                        <ProgressBar now={40} variant="warning" style={{ height: '8px' }} />
                      </div>
                      <div style={{ padding: '1rem', background: `${theme.primary}15`, borderRadius: '8px', borderLeft: `3px solid ${theme.primary}` }}>
                        <small style={{ color: theme.textSecondary }}>Outstanding Balance</small>
                        <div style={{ fontSize: '1.3rem', fontWeight: 'bold', color: theme.primary }}>$0</div>
                      </div>
                    </div>
                    <Button as={Link} to="/company/billing" className="cyber-btn w-100">View Invoices</Button>
                  </Card.Body>
                </Card>
              </Col>
            </Row>

            {/* Customer Requests & Driver Assignment */}
            <Row className="g-4 mb-5">
              <Col lg={6}>
                <Card className="cyber-panel h-100 border-0">
                  <Card.Body>
                    <h5 style={{ color: theme.warning, marginBottom: '1.5rem', display: 'flex', alignItems: 'center' }}>
                      <span style={{ fontSize: '1.5rem', marginRight: '0.5rem' }}>📋</span> Customer Requests
                    </h5>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                      <div style={{ padding: '1rem', background: `${theme.warning}15`, borderRadius: '8px', border: `1px solid ${theme.warning}30` }}>
                        <small style={{ color: theme.textSecondary }}>New Requests</small>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: theme.warning }}>
                          {stats.tripRequests}
                        </div>
                        <Button size="sm" className="cyber-btn mt-2 w-100">Review</Button>
                      </div>
                      <div style={{ padding: '1rem', background: `${theme.info}15`, borderRadius: '8px', border: `1px solid ${theme.info}30` }}>
                        <small style={{ color: theme.textSecondary }}>Pending Assignment</small>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: theme.info }}>
                          {stats.pendingTrips}
                        </div>
                        <Button size="sm" className="cyber-btn mt-2 w-100">Assign</Button>
                      </div>
                    </div>
                    <Button as={Link} to="/company/trip-requests" className="cyber-btn w-100">View All Requests</Button>
                  </Card.Body>
                </Card>
              </Col>

              {/* Performance Analytics */}
              <Col lg={6}>
                <Card className="cyber-panel h-100 border-0">
                  <Card.Body>
                    <h5 style={{ color: theme.primary, marginBottom: '1.5rem', display: 'flex', alignItems: 'center' }}>
                      <span style={{ fontSize: '1.5rem', marginRight: '0.5rem' }}>📊</span> Performance Analytics
                    </h5>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                      <div style={{ padding: '1rem', background: `${theme.primary}15`, borderRadius: '8px', textAlign: 'center' }}>
                        <small style={{ color: theme.textSecondary }}>Trip Completion Rate</small>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: theme.primary }}>97.2%</div>
                      </div>
                      <div style={{ padding: '1rem', background: `${theme.success}15`, borderRadius: '8px', textAlign: 'center' }}>
                        <small style={{ color: theme.textSecondary }}>Avg Rating</small>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: theme.success }}>4.6★</div>
                      </div>
                      <div style={{ padding: '1rem', background: `${theme.info}15`, borderRadius: '8px', textAlign: 'center' }}>
                        <small style={{ color: theme.textSecondary }}>Customer Satisfaction</small>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: theme.info }}>94%</div>
                      </div>
                      <div style={{ padding: '1rem', background: `${theme.danger}15`, borderRadius: '8px', textAlign: 'center' }}>
                        <small style={{ color: theme.textSecondary }}>Response Time</small>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: theme.danger }}>2.1m</div>
                      </div>
                    </div>
                    <Button as={Link} to="/company/analytics" className="cyber-btn w-100">Detailed Report</Button>
                  </Card.Body>
                </Card>
              </Col>
            </Row>

            {/* Driver Coordination & Support */}
            <Row className="g-4 mb-5">
              <Col lg={12}>
                <Card className="cyber-panel h-100 border-0">
                  <Card.Body>
                    <h5 style={{ color: theme.info, marginBottom: '1.5rem', display: 'flex', alignItems: 'center' }}>
                      <span style={{ fontSize: '1.5rem', marginRight: '0.5rem' }}>👥</span> Driver Coordination
                    </h5>
                    <Row>
                      <Col lg={3}>
                        <div style={{ padding: '1rem', background: `${theme.success}15`, borderRadius: '8px', border: `1px solid ${theme.success}30`, marginBottom: '1rem' }}>
                          <small style={{ color: theme.textSecondary }}>Total Drivers</small>
                          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: theme.success }}>
                            {stats.availableDrivers}
                          </div>
                          <small style={{ color: theme.textSecondary }}>Verified & Active</small>
                        </div>
                      </Col>
                      <Col lg={3}>
                        <div style={{ padding: '1rem', background: `${theme.primary}15`, borderRadius: '8px', border: `1px solid ${theme.primary}30`, marginBottom: '1rem' }}>
                          <small style={{ color: theme.textSecondary }}>Top Performer</small>
                          <div style={{ fontSize: '1.3rem', fontWeight: 'bold', color: theme.primary }}>Ahmed M.</div>
                          <small style={{ color: theme.textSecondary }}>342 trips | 4.8★</small>
                        </div>
                      </Col>
                      <Col lg={3}>
                        <div style={{ padding: '1rem', background: `${theme.warning}15`, borderRadius: '8px', border: `1px solid ${theme.warning}30`, marginBottom: '1rem' }}>
                          <small style={{ color: theme.textSecondary }}>Pending Training</small>
                          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: theme.warning }}>3</div>
                          <small style={{ color: theme.textSecondary }}>New drivers</small>
                        </div>
                      </Col>
                      <Col lg={3}>
                        <div style={{ padding: '1rem', background: `${theme.info}15`, borderRadius: '8px', border: `1px solid ${theme.info}30`, marginBottom: '1rem' }}>
                          <small style={{ color: theme.textSecondary }}>Support Tickets</small>
                          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: theme.info }}>2</div>
                          <small style={{ color: theme.textSecondary }}>Pending response</small>
                        </div>
                      </Col>
                    </Row>
                    <Button as={Link} to="/company/drivers" className="cyber-btn w-100 mt-3">Manage Drivers</Button>
                  </Card.Body>
                </Card>
              </Col>
            </Row>

            {/* Quick Tips */}
            <Row>
              <Col md={12}>
                <Card className="cyber-panel border-0">
                  <Card.Body>
                    <h6 style={{ color: theme.textPrimary, marginBottom: '1rem' }}>💡 Quick Tips</h6>
                    <ul className="list-group list-group-flush" style={{ background: 'transparent' }}>
                      <li className="list-group-item" style={{ background: 'transparent', borderColor: `${theme.border}80`, color: theme.textSecondary }}>
                        <FontAwesomeIcon icon={faExclamationCircle} className="me-2" style={{ color: theme.warning }} />
                        Create trips in advance to find more available drivers
                      </li>
                      <li className="list-group-item" style={{ background: 'transparent', borderColor: `${theme.border}80`, color: theme.textSecondary }}>
                        <FontAwesomeIcon icon={faUsers} className="me-2" style={{ color: theme.primary }} />
                        Check the available drivers section to find drivers for your trips
                      </li>
                      <li className="list-group-item" style={{ background: 'transparent', borderColor: `${theme.border}80`, color: theme.textSecondary }}>
                        <FontAwesomeIcon icon={faCar} className="me-2" style={{ color: theme.success }} />
                        Rate your drivers to help improve the community
                      </li>
                    </ul>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </>
        )}
      </Container>

      {error && (
        <Alert variant="danger" dismissible onClose={() => setError(null)} className="position-fixed top-0 end-0 m-4" style={{ zIndex: 1000, maxWidth: '400px', background: 'rgba(255,58,58,0.15)', border: '1px solid rgba(255,58,58,0.3)', color: theme.danger }}>
          <FontAwesomeIcon icon={faExclamationCircle} className="me-2" />{error}
        </Alert>
      )}

      <style jsx>{`
        @keyframes particleFloat { 0% { transform: translateY(0) scale(1); opacity: 1; } 100% { transform: translateY(-50px) scale(0); opacity: 0; } }
      `}</style>
    </div>
  );
};

export default CompanyDashboard;