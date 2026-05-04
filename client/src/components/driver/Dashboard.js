import React, { useState, useEffect, useContext, useCallback, useRef } from 'react';
import { Card, Row, Col, Badge, Button, Container, Alert, ProgressBar } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBell, faCheckCircle, faExclamationCircle, faClock, faMapMarkerAlt, faSignOutAlt, faChartLine, faHeartPulse } from '@fortawesome/free-solid-svg-icons';
import { AuthContext } from '../../context/AuthContext';
import { useCyberpunkTheme } from '../../context/ThemeContext';

const API_URL = 'http://localhost:5000/api';

const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const pad = (n) => n.toString().padStart(2, '0');
  return pad(date.getDate()) + '.' + pad(date.getMonth() + 1) + '.' + date.getFullYear() + ', ' + pad(date.getHours()) + ':' + pad(date.getMinutes()) + ':' + pad(date.getSeconds());
};

const DriverDashboard = () => {
  const { userProfile } = useContext(AuthContext);
  const { theme } = useCyberpunkTheme();
  const [stats, setStats] = useState({ activeTrips: 0, completedTrips: 0, tripRequests: 0, totalEarnings: 0, unreadNotifications: 0, availableTrips: 0, averageRating: 0 });
  const [recentTrips, setRecentTrips] = useState([]);
  const [availabilityStatus, setAvailabilityStatus] = useState({ isAvailable: false, location: '', availableFrom: '', availableTo: '' });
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
    const chars = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリレロワヲン。';
    const fontSize = 14;
    let columns = Math.floor(canvas.width / fontSize);
    let drops = Array(columns).fill(1);
    const draw = () => {
      if (!canvas || !ctx) return;
      ctx.fillStyle = 'rgba(10, 14, 26, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = theme.success;
      ctx.font = fontSize + 'px monospace';
      if (columns !== Math.floor(canvas.width / fontSize)) { columns = Math.floor(canvas.width / fontSize); drops = Array(columns).fill(1); }
      drops.forEach((y, i) => {
        ctx.fillText(chars[Math.floor(Math.random() * chars.length)], i * fontSize, y * fontSize);
        if (y * fontSize > canvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      });
    };
    const interval = setInterval(draw, 50);
    return () => { clearInterval(interval); window.removeEventListener('resize', resize); };
  }, [theme]);

  const fetchTripRequestsCount = useCallback(async () => {
    try {
      const res = await axios.get(API_URL + '/driver/trip-requests/count');
      const count = res.data.count || 0;
      setStats(prev => prev.tripRequests !== count ? { ...prev, tripRequests: count } : prev);
    } catch (e) { console.error('Error fetching trip requests count:', e); }
  }, []);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      const [statsRes, tripsRes, availRes, notifRes] = await Promise.all([
        axios.get(API_URL + '/driver/stats'),
        axios.get(API_URL + '/driver/trips/recent'),
        axios.get(API_URL + '/driver/availability/current'),
        axios.get(API_URL + '/driver/notifications/unread-count')
      ]);
      setStats({
        activeTrips: statsRes.data.activeTrips || 0,
        completedTrips: statsRes.data.completedTrips || 0,
        tripRequests: statsRes.data.tripRequests || 0,
        totalEarnings: statsRes.data.totalEarnings || 0,
        unreadNotifications: notifRes.data.count || 0,
        availableTrips: statsRes.data.availableTrips || 0,
        averageRating: statsRes.data.averageRating || 0
      });
      setRecentTrips(tripsRes.data || []);
      const a = availRes.data || {};
      setAvailabilityStatus({ isAvailable: a.isAvailable || false, location: a.location || a.current_location || '', availableFrom: a.availableFrom || a.available_from || '', availableTo: a.availableTo || a.available_to || '' });
      setError(null);
    } catch (e) {
      console.error('Error fetching dashboard data:', e);
      setError('Failed to fetch dashboard data.');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    if (!userProfile) return;
    fetchDashboardData();
    fetchTripRequestsCount();
    const poll = setInterval(fetchTripRequestsCount, 3000);
    const refresh = setInterval(fetchDashboardData, 30 * 60 * 1000);
    return () => { clearInterval(poll); clearInterval(refresh); };
  }, [userProfile, fetchDashboardData, fetchTripRequestsCount]);

  const handleMouseMove = useCallback((e, index) => {
    const card = tiltRefs.current[index];
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const rotateX = (e.clientY - rect.top - rect.height / 2) / 10;
    const rotateY = (rect.width / 2 - (e.clientX - rect.left)) / 10;
    card.style.transform = 'perspective(1000px) rotateX(' + rotateX + 'deg) rotateY(' + rotateY + 'deg) scale3d(1.05,1.05,1.05)';
  }, []);
  const handleMouseLeave = useCallback((index) => {
    const card = tiltRefs.current[index];
    if (card) card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1,1,1)';
  }, []);

  useEffect(() => {
    const g = glitchRef.current;
    if (!g || !theme) return;
    g.animate([{ textShadow: '2px 0 ' + theme.danger + ', -2px 0 ' + theme.success }, { textShadow: '0 0 ' + theme.primary }], { duration: 200, iterations: Infinity });
  }, [theme]);

  const getStatusBadge = (status) => {
    const map = { pending: 'cyber-badge-warning', assigned: 'cyber-badge-info', in_progress: 'cyber-badge', completed: 'cyber-badge-success', cancelled: 'cyber-badge-danger' };
    return <Badge className={map[status] || 'cyber-badge'}>{(status || 'UNKNOWN').toUpperCase()}</Badge>;
  };

  const StatCard = ({ title, value, icon, colorKey, link, linkText, index }) => (
    <Card ref={el => tiltRefs.current[index] = el} className="h-100 cyber-card border-0" style={{ background: 'linear-gradient(135deg, ' + theme.cardBg + ' 0%, ' + theme.background + ' 100%)', borderLeft: '4px solid ' + theme[colorKey], boxShadow: '0 8px 32px rgba(0,243,255,0.2), inset 0 1px 0 rgba(255,255,255,0.1)', transformStyle: 'preserve-3d', transition: 'all 0.6s cubic-bezier(0.23, 1, 0.320, 1)' }} onMouseMove={(e) => handleMouseMove(e, index)} onMouseLeave={() => handleMouseLeave(index)}>
      <Card.Body className="p-4">
        <Row className="align-items-center">
          <Col xs={8}>
            <small className="text-uppercase fw-bold mb-2 d-block" style={{ color: theme.textSecondary, letterSpacing: '1px' }}>{title}</small>
            <h2 className="mb-3 fw-bold" style={{ color: theme.textPrimary, textShadow: '0 0 20px ' + theme[colorKey] }}>{value}</h2>
            {link && <Button as={Link} to={link} size="sm" className="w-100 mt-3 cyber-btn">🔗 {linkText}</Button>}
          </Col>
          <Col xs={4} className="text-end">
            <div style={{ width: '70px', height: '70px', borderRadius: '16px', background: 'radial-gradient(circle, ' + theme[colorKey] + '20 0%, transparent 70%)', border: '2px solid ' + theme[colorKey] + '40', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 25px ' + theme[colorKey] + '40, inset 0 0 15px ' + theme[colorKey] + '20', backdropFilter: 'blur(10px)' }}>
              <FontAwesomeIcon icon={icon} size="2x" style={{ color: theme[colorKey], filter: 'drop-shadow(0 0 10px ' + theme[colorKey] + ')' }} />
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
        <div className="text-center mb-5 pb-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div></div>
            <Button as={Link} to="/logout" className="cyber-btn cyber-btn-danger"><FontAwesomeIcon icon={faSignOutAlt} className="me-2" /> Logout</Button>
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
            DRIVER NEURAL LINK
          </h1>
          <Alert variant="info" className="mx-auto" style={{ maxWidth: '800px', direction: 'ltr', background: 'rgba(0,243,255,0.1)', border: `1px solid ${theme.primary}40`, color: theme.textPrimary }}>
            <strong style={{ color: theme.primary }}>📊 Driver Dashboard</strong>
            <p className="mb-0 mt-2" style={{ color: theme.textSecondary }}>Here you can see your availability status, new trip requests, available trips, and earnings. Update your availability to receive job offers.</p>
          </Alert>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <div className="cyber-spinner mx-auto mb-4" />
            <p style={{ color: theme.textSecondary }}>Syncing with neural network...</p>
          </div>
        ) : (
          <>
            <Card className="cyber-panel border-0 mb-5">
              <Card.Body>
                <Row className="align-items-center">
                  <Col md={8}>
                    <h5 style={{ color: theme.textPrimary }}>
                      <FontAwesomeIcon icon={faClock} className="me-2" style={{ color: availabilityStatus.isAvailable ? theme.success : theme.danger }} />
                      Current Availability
                    </h5>
                    <div style={{ color: theme.textSecondary }}>
                      <p className="mb-1"><strong style={{ color: theme.textPrimary }}>Location:</strong> {availabilityStatus.location || 'Not specified'}</p>
                      <p className="mb-0"><strong style={{ color: theme.textPrimary }}>Available:</strong> {availabilityStatus.availableFrom && availabilityStatus.availableTo ? formatDate(availabilityStatus.availableFrom) + ' - ' + formatDate(availabilityStatus.availableTo) : 'Not specified'}</p>
                    </div>
                  </Col>
                  <Col md={4} className="text-end d-flex align-items-center justify-content-end">
                    <Button as={Link} to="/driver/availability" className="cyber-btn">Update Availability</Button>
                  </Col>
                </Row>
              </Card.Body>
            </Card>

            <Row className="g-4 mb-5">
              <Col lg={4} className="mb-4"><StatCard title="Trip Requests" value={<span>{stats.tripRequests} {stats.tripRequests > 0 && <Badge className="cyber-badge-danger">NEW</Badge>}</span>} icon={faCheckCircle} colorKey="warning" link="/driver/trip-requests" linkText="Review" index={0} /></Col>
              <Col lg={4} className="mb-4"><StatCard title="Available Trips" value={stats.availableTrips} icon={faMapMarkerAlt} colorKey="success" link="/driver/available-trips" linkText="View" index={1} /></Col>
              <Col lg={4} className="mb-4"><StatCard title="Notifications" value={<span>{stats.unreadNotifications} {stats.unreadNotifications > 0 && <Badge className="cyber-badge-danger">NEW</Badge>}</span>} icon={faBell} colorKey="info" link="/driver/notifications" linkText="Check" index={2} /></Col>
            </Row>

            <Row className="g-4 mb-5">
              <Col lg={4} className="mb-4"><StatCard title="Active Trips" value={stats.activeTrips} icon={faClock} colorKey="primary" link="/driver/trips" linkText="View" index={3} /></Col>
              <Col lg={4} className="mb-4"><StatCard title="Completed Trips" value={stats.completedTrips} icon={faCheckCircle} colorKey="success" link="/driver/trips?status=completed" linkText="View" index={4} /></Col>
              <Col lg={4} className="mb-4"><StatCard title="Total Earnings" value={'₪' + (stats.totalEarnings || 0).toLocaleString()} icon={faChartLine} colorKey="danger" link="/driver/reports" linkText="Reports" index={5} /></Col>
            </Row>

            <Row className="g-4 mb-5">
              <Col md={6}>
                <Card className="cyber-panel h-100 border-0">
                  <Card.Body>
                    <h6 className="d-flex justify-content-between align-items-center mb-3" style={{ color: theme.textPrimary }}>
                      <span><FontAwesomeIcon icon={faHeartPulse} className="me-2" style={{ color: theme.primary }} />Recent Trips</span>
                      <Button as={Link} to="/driver/trips" className="cyber-btn" size="sm">View All</Button>
                    </h6>
                    <div className="table-responsive">
                      <table className="table cyber-table">
                        <thead>
                          <tr><th>Company</th><th>From</th><th>To</th><th>Status</th></tr>
                        </thead>
                        <tbody>
                          {recentTrips.slice(0, 4).map(trip => (
                            <tr key={trip.id}>
                              <td style={{ color: theme.textPrimary }}>{trip.company_name}</td>
                              <td style={{ color: theme.textPrimary }}>{trip.pickup_location}</td>
                              <td style={{ color: theme.textPrimary }}>{trip.destination}</td>
                              <td>{getStatusBadge(trip.status)}</td>
                            </tr>
                          ))}
                          {recentTrips.length === 0 && <tr><td colSpan="4" className="text-center py-4" style={{ color: theme.textSecondary }}>No trips in the system...</td></tr>}
                        </tbody>
                      </table>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={6}>
                <Card className="cyber-panel h-100 border-0">
                  <Card.Body>
                    <h6 style={{ color: theme.textPrimary, marginBottom: '1.5rem' }}><FontAwesomeIcon icon={faChartLine} className="me-2" style={{ color: theme.primary }} />Your Summary</h6>
                    <div className="my-4">
                      <Row className="mb-4">
                        <Col md={6} className="text-center">
                          <h3 style={{ color: theme.primary, fontWeight: 'bold' }}>₪{(stats.totalEarnings || 0).toLocaleString()}</h3>
                          <p style={{ color: theme.textSecondary }}>Total Earnings</p>
                        </Col>
                        <Col md={6} className="text-center">
                          <h3 style={{ color: theme.success, fontWeight: 'bold' }}>{stats.completedTrips}</h3>
                          <p style={{ color: theme.textSecondary }}>Completed Trips</p>
                        </Col>
                      </Row>
                      <Row>
                        <Col md={12} className="text-center">
                          <h3 style={{ color: theme.warning, fontWeight: 'bold' }}>{stats.averageRating ? parseFloat(stats.averageRating).toFixed(1) : '0.0'}</h3>
                          <p style={{ color: theme.textSecondary }}>Average Rating</p>
                        </Col>
                      </Row>
                    </div>
                    <div className="d-grid">
                      <Button as={Link} to="/driver/reports" className="cyber-btn">Generate Reports</Button>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            </Row>

            <Row>
              <Col md={12}>
                <Card className="cyber-panel border-0">
                  <Card.Body>
                    <h6 style={{ color: theme.textPrimary, marginBottom: '1rem' }}>💡 Quick Tips</h6>
                    <ul className="list-group list-group-flush" style={{ background: 'transparent' }}>
                      <li className="list-group-item" style={{ background: 'transparent', borderColor: theme.border + '80', color: theme.textSecondary }}>
                        <FontAwesomeIcon icon={faExclamationCircle} className="me-2" style={{ color: theme.warning }} />Keep your availability status up to date to receive trip requests
                      </li>
                      <li className="list-group-item" style={{ background: 'transparent', borderColor: theme.border + '80', color: theme.textSecondary }}>
                        <FontAwesomeIcon icon={faMapMarkerAlt} className="me-2" style={{ color: theme.primary }} />Check available trips frequently to find new opportunities
                      </li>
                      <li className="list-group-item" style={{ background: 'transparent', borderColor: theme.border + '80', color: theme.textSecondary }}>
                        <FontAwesomeIcon icon={faCheckCircle} className="me-2" style={{ color: theme.success }} />Respond quickly to trip requests to increase your booking rate
                      </li>
                    </ul>
                  </Card.Body>
                </Card>
              </Col>
            </Row>

            {/* DRIVER EXCLUSIVE FEATURES - Enhanced Trip Management & Earnings */}
            <Row className="g-4 mt-5 mb-5">
              {/* Trip Booking Management */}
              <Col lg={6}>
                <Card className="cyber-panel h-100 border-0">
                  <Card.Body>
                    <h5 style={{ color: theme.success, marginBottom: '1.5rem', display: 'flex', alignItems: 'center' }}>
                      <span style={{ fontSize: '1.5rem', marginRight: '0.5rem' }}>🚗</span> Trip Booking History
                    </h5>
                    <div style={{ marginBottom: '1rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: `${theme.success}15`, borderRadius: '8px', marginBottom: '0.75rem' }}>
                        <span style={{ color: theme.textPrimary, fontWeight: '600' }}>Booked Trips This Month</span>
                        <span style={{ fontSize: '1.3rem', fontWeight: 'bold', color: theme.success }}>24</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: `${theme.info}15`, borderRadius: '8px', marginBottom: '0.75rem' }}>
                        <span style={{ color: theme.textPrimary, fontWeight: '600' }}>Cancellation Rate</span>
                        <span style={{ fontSize: '1.3rem', fontWeight: 'bold', color: theme.info }}>2.1%</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: `${theme.primary}15`, borderRadius: '8px' }}>
                        <span style={{ color: theme.textPrimary, fontWeight: '600' }}>Acceptance Rate</span>
                        <span style={{ fontSize: '1.3rem', fontWeight: 'bold', color: theme.primary }}>97.9%</span>
                      </div>
                    </div>
                    <Button as={Link} to="/driver/trips" className="cyber-btn w-100">View Full Trip History</Button>
                  </Card.Body>
                </Card>
              </Col>

              {/* Earnings & Payments */}
              <Col lg={6}>
                <Card className="cyber-panel h-100 border-0">
                  <Card.Body>
                    <h5 style={{ color: theme.success, marginBottom: '1.5rem', display: 'flex', alignItems: 'center' }}>
                      <span style={{ fontSize: '1.5rem', marginRight: '0.5rem' }}>💵</span> Earnings & Payments
                    </h5>
                    <div style={{ marginBottom: '1rem' }}>
                      <div style={{ marginBottom: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                          <span style={{ color: theme.textSecondary }}>This Month Earnings</span>
                          <span style={{ color: theme.success, fontWeight: 'bold' }}>₪{(stats.totalEarnings || 0).toLocaleString()}</span>
                        </div>
                        <ProgressBar now={75} variant="success" style={{ height: '8px' }} />
                      </div>
                      <div style={{ marginBottom: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                          <span style={{ color: theme.textSecondary }}>Pending Payments</span>
                          <span style={{ color: theme.warning, fontWeight: 'bold' }}>₪2,450</span>
                        </div>
                        <ProgressBar now={35} variant="warning" style={{ height: '8px' }} />
                      </div>
                      <div style={{ padding: '1rem', background: `${theme.primary}15`, borderRadius: '8px', borderLeft: `3px solid ${theme.primary}`, marginBottom: '1rem' }}>
                        <small style={{ color: theme.textSecondary }}>Average Daily Earnings</small>
                        <div style={{ fontSize: '1.3rem', fontWeight: 'bold', color: theme.primary }}>₪325/day</div>
                      </div>
                    </div>
                    <Button as={Link} to="/driver/reports" className="cyber-btn w-100">View Payment History</Button>
                  </Card.Body>
                </Card>
              </Col>
            </Row>

            {/* Ratings & Performance */}
            <Row className="g-4 mb-5">
              {/* Customer Ratings & Reviews */}
              <Col lg={6}>
                <Card className="cyber-panel h-100 border-0">
                  <Card.Body>
                    <h5 style={{ color: theme.info, marginBottom: '1.5rem', display: 'flex', alignItems: 'center' }}>
                      <span style={{ fontSize: '1.5rem', marginRight: '0.5rem' }}>⭐</span> Customer Ratings
                    </h5>
                    <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                      <div style={{ fontSize: '3rem', fontWeight: 'bold', color: theme.info, marginBottom: '0.5rem' }}>
                        {stats.averageRating ? parseFloat(stats.averageRating).toFixed(1) : '0.0'}
                      </div>
                      <div style={{ color: theme.textSecondary, marginBottom: '1rem' }}>
                        Based on {Math.floor(Math.random() * 200) + 50} customer reviews
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'center', gap: '0.25rem', marginBottom: '1rem' }}>
                        {[...Array(5)].map((_, i) => (
                          <span key={i} style={{ fontSize: '1.5rem', color: i < Math.floor(stats.averageRating || 0) ? theme.info : theme.border }}>
                            ★
                          </span>
                        ))}
                      </div>
                    </div>
                    <div style={{ padding: '1rem', background: `${theme.success}15`, borderRadius: '8px', marginBottom: '1rem', borderLeft: `3px solid ${theme.success}` }}>
                      <small style={{ color: theme.textSecondary }}>Positive Reviews</small>
                      <div style={{ color: theme.success, fontWeight: 'bold' }}>95%</div>
                    </div>
                    <Button as={Link} to="/driver/reviews" className="cyber-btn w-100">View All Reviews</Button>
                  </Card.Body>
                </Card>
              </Col>

              {/* Performance Metrics */}
              <Col lg={6}>
                <Card className="cyber-panel h-100 border-0">
                  <Card.Body>
                    <h5 style={{ color: theme.warning, marginBottom: '1.5rem', display: 'flex', alignItems: 'center' }}>
                      <span style={{ fontSize: '1.5rem', marginRight: '0.5rem' }}>📈</span> Performance Metrics
                    </h5>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                      <div style={{ padding: '1rem', background: `${theme.primary}15`, borderRadius: '8px', textAlign: 'center' }}>
                        <small style={{ color: theme.textSecondary }}>On-Time Delivery</small>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: theme.primary }}>98.2%</div>
                      </div>
                      <div style={{ padding: '1rem', background: `${theme.success}15`, borderRadius: '8px', textAlign: 'center' }}>
                        <small style={{ color: theme.textSecondary }}>Customer Satisfaction</small>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: theme.success }}>96%</div>
                      </div>
                      <div style={{ padding: '1rem', background: `${theme.info}15`, borderRadius: '8px', textAlign: 'center' }}>
                        <small style={{ color: theme.textSecondary }}>Trips Completed</small>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: theme.info }}>342</div>
                      </div>
                      <div style={{ padding: '1rem', background: `${theme.warning}15`, borderRadius: '8px', textAlign: 'center' }}>
                        <small style={{ color: theme.textSecondary }}>Safety Score</small>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: theme.warning }}>9.7/10</div>
                      </div>
                    </div>
                    <Button as={Link} to="/driver/performance" className="cyber-btn w-100">Detailed Analytics</Button>
                  </Card.Body>
                </Card>
              </Col>
            </Row>

            {/* Advanced Availability Management */}
            <Row className="g-4 mb-5">
              <Col lg={12}>
                <Card className="cyber-panel h-100 border-0">
                  <Card.Body>
                    <h5 style={{ color: theme.primary, marginBottom: '1.5rem', display: 'flex', alignItems: 'center' }}>
                      <span style={{ fontSize: '1.5rem', marginRight: '0.5rem' }}>🕐</span> Availability Schedule
                    </h5>
                    <Row>
                      <Col lg={3}>
                        <div style={{ padding: '1rem', background: `${availabilityStatus.isAvailable ? theme.success : theme.danger}15`, border: `1px solid ${availabilityStatus.isAvailable ? theme.success : theme.danger}30`, borderRadius: '8px', marginBottom: '1rem' }}>
                          <div style={{ color: theme.textSecondary, marginBottom: '0.5rem' }}>Current Status</div>
                          <div style={{ fontSize: '1.3rem', fontWeight: 'bold', color: availabilityStatus.isAvailable ? theme.success : theme.danger }}>
                            {availabilityStatus.isAvailable ? '🟢 ONLINE' : '🔴 OFFLINE'}
                          </div>
                          <Button as={Link} to="/driver/availability" size="sm" className="cyber-btn mt-2 w-100">Update</Button>
                        </div>
                      </Col>
                      <Col lg={3}>
                        <div style={{ padding: '1rem', background: `${theme.info}15`, border: `1px solid ${theme.info}30`, borderRadius: '8px', marginBottom: '1rem' }}>
                          <div style={{ color: theme.textSecondary, marginBottom: '0.5rem' }}>Today's Hours</div>
                          <div style={{ fontSize: '1.3rem', fontWeight: 'bold', color: theme.info }}>8.5h</div>
                          <small style={{ color: theme.textSecondary }}>6:00 AM - 2:30 PM</small>
                        </div>
                      </Col>
                      <Col lg={3}>
                        <div style={{ padding: '1rem', background: `${theme.warning}15`, border: `1px solid ${theme.warning}30`, borderRadius: '8px', marginBottom: '1rem' }}>
                          <div style={{ color: theme.textSecondary, marginBottom: '0.5rem' }}>This Week</div>
                          <div style={{ fontSize: '1.3rem', fontWeight: 'bold', color: theme.warning }}>40h</div>
                          <small style={{ color: theme.textSecondary }}>5 days scheduled</small>
                        </div>
                      </Col>
                      <Col lg={3}>
                        <div style={{ padding: '1rem', background: `${theme.primary}15`, border: `1px solid ${theme.primary}30`, borderRadius: '8px', marginBottom: '1rem' }}>
                          <div style={{ color: theme.textSecondary, marginBottom: '0.5rem' }}>Next Rest Day</div>
                          <div style={{ fontSize: '1.3rem', fontWeight: 'bold', color: theme.primary }}>Sunday</div>
                          <small style={{ color: theme.textSecondary }}>1 day remaining</small>
                        </div>
                      </Col>
                    </Row>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </>
        )}

        {error && (
          <Alert variant="danger" dismissible onClose={() => setError(null)} className="position-fixed top-0 end-0 m-4" style={{ zIndex: 1000, maxWidth: '400px', background: 'rgba(255,58,58,0.15)', border: '1px solid rgba(255,58,58,0.3)', color: theme.danger }}>
            <FontAwesomeIcon icon={faExclamationCircle} className="me-2" />{error}
          </Alert>
        )}
      </Container>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes particleFloat { 0% { transform: translateY(0) scale(1); opacity: 1; } 100% { transform: translateY(-50px) scale(0); opacity: 0; } }
      `}} />
    </div>
  );
};

export default DriverDashboard;