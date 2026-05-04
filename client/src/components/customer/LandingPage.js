import React, { useState, useCallback } from 'react';
import { Container, Row, Col, Button, Card, Form, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faTaxi, faBox, faMapMarkerAlt, faClock, faStar, faShieldAlt,
  faHeadset, faCreditCard, faArrowRight, faSearch, faUser,
  faHistory
} from '@fortawesome/free-solid-svg-icons';
import { useCyberpunkTheme } from '../../context/ThemeContext';

const LandingPage = () => {
  const { theme } = useCyberpunkTheme();
  const [pickupLocation, setPickupLocation] = useState('');
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [serviceType, setServiceType] = useState('ride');
  const [isAuthenticated] = useState(localStorage.getItem('token') ? true : false);

  const handleBooking = useCallback(() => {
    if (!pickupLocation || !deliveryLocation) {
      alert('Please enter both locations');
      return;
    }
    // Navigate to booking page
    window.location.href = `/customer/booking?from=${pickupLocation}&to=${deliveryLocation}&type=${serviceType}`;
  }, [pickupLocation, deliveryLocation, serviceType]);

  const services = [
    { icon: faTaxi, title: 'Quick Ride', desc: 'Fast & affordable rides', price: 'Starts at ₪25', color: theme.primary },
    { icon: faBox, title: 'Same-Day Delivery', desc: 'Quick deliveries within city', price: 'Starts at ₪15', color: theme.success },
    { icon: faClock, title: 'Scheduled Booking', desc: 'Book in advance', price: 'No surge pricing', color: theme.info },
  ];

  const features = [
    { icon: faShieldAlt, title: 'Safe & Secure', desc: 'Verified drivers & real-time tracking' },
    { icon: faCreditCard, title: 'Multiple Payments', desc: 'Cash, card, wallet, crypto' },
    { icon: faHeadset, title: '24/7 Support', desc: 'Always here to help' },
    { icon: faStar, title: 'Top Rated', desc: '4.8★ from 50K+ users' },
  ];

  const stats = [
    { num: '50K+', label: 'Happy Customers' },
    { num: '15K+', label: 'Active Drivers' },
    { num: '200+', label: 'Cities' },
    { num: '99.8%', label: 'Uptime' },
  ];

  return (
    <div className="customer-landing min-vh-100" style={{ background: theme.background, color: theme.textPrimary }}>
      {/* Navigation Bar */}
      <nav style={{ background: `linear-gradient(135deg, ${theme.cardBg} 0%, ${theme.background} 100%)`, borderBottom: `1px solid ${theme.border}`, padding: '1rem 0', position: 'sticky', top: 0, zIndex: 100 }}>
        <Container>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ color: theme.primary }}>🚀</span> TransportHub
            </div>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              {isAuthenticated ? (
                <>
                  <Button as={Link} to="/customer/bookings" variant="outline-primary" size="sm" className="cyber-btn">
                    <FontAwesomeIcon icon={faHistory} className="me-2" /> My Bookings
                  </Button>
                  <Button as={Link} to="/customer/profile" variant="outline-primary" size="sm" className="cyber-btn">
                    <FontAwesomeIcon icon={faUser} className="me-2" /> Profile
                  </Button>
                </>
              ) : (
                <>
                  <Button as={Link} to="/login" variant="outline-primary" size="sm" className="cyber-btn">
                    Login
                  </Button>
                  <Button as={Link} to="/signup" className="cyber-btn" size="sm" style={{ background: theme.primary, color: theme.background }}>
                    Sign Up
                  </Button>
                </>
              )}
            </div>
          </div>
        </Container>
      </nav>

      {/* Hero Section */}
      <div style={{ 
        background: `linear-gradient(135deg, rgba(0, 243, 255, 0.1) 0%, rgba(176, 38, 255, 0.1) 100%), linear-gradient(135deg, ${theme.cardBg} 0%, ${theme.background} 100%)`,
        borderBottom: `2px solid ${theme.primary}40`,
        padding: '3rem 0',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'radial-gradient(circle at 20% 50%, rgba(0, 243, 255, 0.05) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(176, 38, 255, 0.05) 0%, transparent 50%)', pointerEvents: 'none' }} />
        
        <Container className="position-relative" style={{ zIndex: 2 }}>
          <Row className="align-items-center">
            <Col lg={6} className="mb-4 mb-lg-0">
              <h1 style={{ fontSize: '3rem', fontWeight: 'bold', marginBottom: '1rem', background: `linear-gradient(45deg, ${theme.primary}, ${theme.secondary})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                Your Journey,<br />Our Priority
              </h1>
              <p style={{ fontSize: '1.1rem', color: theme.textSecondary, marginBottom: '2rem' }}>
                Fast, safe, and affordable transportation at your fingertips. Book instantly, ride instantly.
              </p>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <Button as={Link} to="/customer/browse" className="cyber-btn" size="lg" style={{ background: theme.primary, color: theme.background, fontWeight: 'bold' }}>
                  <FontAwesomeIcon icon={faSearch} className="me-2" /> Browse Services
                </Button>
                <Button variant="outline-primary" size="lg" className="cyber-btn">
                  Learn More →
                </Button>
              </div>
            </Col>
            <Col lg={6}>
              <Card style={{ background: `linear-gradient(135deg, rgba(0, 243, 255, 0.15) 0%, rgba(19, 24, 41, 0.9) 100%)`, border: `2px solid ${theme.primary}40`, borderRadius: '16px', padding: '2rem', boxShadow: `0 20px 60px rgba(0, 243, 255, 0.2)` }}>
                <h5 style={{ color: theme.textPrimary, marginBottom: '1.5rem', fontWeight: 'bold' }}>
                  📍 Book Your Trip
                </h5>
                
                {/* Service Type Selection */}
                <Form.Group className="mb-3">
                  <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                    <Button 
                      variant={serviceType === 'ride' ? 'primary' : 'outline-primary'} 
                      size="sm"
                      onClick={() => setServiceType('ride')}
                      className="cyber-btn flex-grow-1"
                      style={{ background: serviceType === 'ride' ? theme.primary : 'transparent', color: serviceType === 'ride' ? theme.background : theme.primary }}
                    >
                      🚗 Ride
                    </Button>
                    <Button 
                      variant={serviceType === 'delivery' ? 'primary' : 'outline-primary'} 
                      size="sm"
                      onClick={() => setServiceType('delivery')}
                      className="cyber-btn flex-grow-1"
                      style={{ background: serviceType === 'delivery' ? theme.primary : 'transparent', color: serviceType === 'delivery' ? theme.background : theme.primary }}
                    >
                      📦 Delivery
                    </Button>
                  </div>
                </Form.Group>

                {/* Location Inputs */}
                <Form.Group className="mb-3">
                  <Form.Label style={{ color: theme.textSecondary }}>From</Form.Label>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <FontAwesomeIcon icon={faMapMarkerAlt} style={{ position: 'absolute', left: '12px', color: theme.primary, zIndex: 5 }} />
                    <Form.Control
                      type="text"
                      placeholder="Enter pickup location"
                      value={pickupLocation}
                      onChange={(e) => setPickupLocation(e.target.value)}
                      style={{ paddingLeft: '40px', background: theme.cardBg, border: `1px solid ${theme.border}`, color: theme.textPrimary }}
                      onFocus={(e) => e.target.style.borderColor = theme.primary}
                    />
                  </div>
                </Form.Group>

                <Form.Group className="mb-4">
                  <Form.Label style={{ color: theme.textSecondary }}>To</Form.Label>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <FontAwesomeIcon icon={faMapMarkerAlt} style={{ position: 'absolute', left: '12px', color: theme.success, zIndex: 5 }} />
                    <Form.Control
                      type="text"
                      placeholder="Enter delivery location"
                      value={deliveryLocation}
                      onChange={(e) => setDeliveryLocation(e.target.value)}
                      style={{ paddingLeft: '40px', background: theme.cardBg, border: `1px solid ${theme.border}`, color: theme.textPrimary }}
                      onFocus={(e) => e.target.style.borderColor = theme.success}
                    />
                  </div>
                </Form.Group>

                <Button 
                  onClick={handleBooking}
                  className="cyber-btn w-100"
                  size="lg"
                  style={{ background: `linear-gradient(135deg, ${theme.primary}, ${theme.success})`, color: theme.background, fontWeight: 'bold', padding: '0.75rem' }}
                >
                  <FontAwesomeIcon icon={faArrowRight} className="me-2" /> Continue to Booking
                </Button>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>

      {/* Services Section */}
      <Container style={{ paddingY: '4rem' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '3rem', fontSize: '2.5rem', fontWeight: 'bold', color: theme.primary }}>
          Our Services
        </h2>
        <Row className="g-4 mb-5">
          {services.map((service, idx) => (
            <Col lg={4} key={idx}>
              <Card style={{ background: `linear-gradient(135deg, rgba(0, 243, 255, 0.1) 0%, ${theme.cardBg} 100%)`, border: `1px solid ${service.color}40`, borderRadius: '12px', padding: '2rem', cursor: 'pointer', transition: 'all 0.3s ease', textAlign: 'center' }} className="h-100 service-card"
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-8px)';
                  e.currentTarget.style.boxShadow = `0 20px 40px ${service.color}40`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                <div style={{ fontSize: '3rem', marginBottom: '1rem', color: service.color }}>
                  <FontAwesomeIcon icon={service.icon} />
                </div>
                <h5 style={{ color: theme.textPrimary, fontWeight: 'bold', marginBottom: '0.5rem' }}>
                  {service.title}
                </h5>
                <p style={{ color: theme.textSecondary, fontSize: '0.9rem', marginBottom: '1rem' }}>
                  {service.desc}
                </p>
                <Badge style={{ background: service.color, color: theme.background, padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
                  {service.price}
                </Badge>
              </Card>
            </Col>
          ))}
        </Row>
      </Container>

      {/* Features Section */}
      <div style={{ background: `linear-gradient(135deg, rgba(0, 243, 255, 0.05) 0%, rgba(176, 38, 255, 0.05) 100%)`, borderTop: `1px solid ${theme.border}`, borderBottom: `1px solid ${theme.border}`, padding: '4rem 0' }}>
        <Container>
          <h2 style={{ textAlign: 'center', marginBottom: '3rem', fontSize: '2.5rem', fontWeight: 'bold', color: theme.primary }}>
            Why Choose TransportHub?
          </h2>
          <Row className="g-4">
            {features.map((feature, idx) => (
              <Col lg={3} md={6} key={idx}>
                <div style={{ textAlign: 'center', padding: '2rem', background: `${feature.icon === faShieldAlt ? theme.primary : feature.icon === faCreditCard ? theme.success : feature.icon === faHeadset ? theme.warning : theme.info}15`, borderRadius: '12px', border: `1px solid ${feature.icon === faShieldAlt ? theme.primary : feature.icon === faCreditCard ? theme.success : feature.icon === faHeadset ? theme.warning : theme.info}40` }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: '1rem', color: feature.icon === faShieldAlt ? theme.primary : feature.icon === faCreditCard ? theme.success : feature.icon === faHeadset ? theme.warning : theme.info }}>
                    <FontAwesomeIcon icon={feature.icon} />
                  </div>
                  <h5 style={{ color: theme.textPrimary, fontWeight: 'bold', marginBottom: '0.5rem' }}>
                    {feature.title}
                  </h5>
                  <p style={{ color: theme.textSecondary, fontSize: '0.9rem', margin: 0 }}>
                    {feature.desc}
                  </p>
                </div>
              </Col>
            ))}
          </Row>
        </Container>
      </div>

      {/* Stats Section */}
      <Container style={{ paddingY: '4rem' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '3rem', fontSize: '2.5rem', fontWeight: 'bold', color: theme.primary }}>
          Trusted by Millions
        </h2>
        <Row className="g-4">
          {stats.map((stat, idx) => (
            <Col lg={3} md={6} key={idx}>
              <div style={{ textAlign: 'center', padding: '2rem', background: `linear-gradient(135deg, ${theme.primary}15 0%, ${theme.secondary}15 100%)`, borderRadius: '12px', border: `1px solid ${theme.primary}40` }}>
                <h3 style={{ fontSize: '2.5rem', fontWeight: 'bold', color: theme.primary, marginBottom: '0.5rem' }}>
                  {stat.num}
                </h3>
                <p style={{ color: theme.textSecondary, margin: 0 }}>
                  {stat.label}
                </p>
              </div>
            </Col>
          ))}
        </Row>
      </Container>

      {/* CTA Section */}
      <div style={{ background: `linear-gradient(135deg, ${theme.primary} 0%, ${theme.secondary} 100%)`, padding: '4rem 0', textAlign: 'center' }}>
        <Container>
          <h2 style={{ color: theme.background, fontWeight: 'bold', marginBottom: '1rem', fontSize: '2rem' }}>
            Ready to Get Started?
          </h2>
          <p style={{ color: `${theme.background}DD`, marginBottom: '2rem', fontSize: '1.1rem' }}>
            Join thousands of satisfied customers using TransportHub daily
          </p>
          <Button 
            as={Link}
            to="/customer/browse"
            size="lg"
            style={{ background: theme.background, color: theme.primary, fontWeight: 'bold', padding: '0.75rem 2rem' }}
          >
            <FontAwesomeIcon icon={faArrowRight} className="me-2" /> Book Your First Trip
          </Button>
        </Container>
      </div>

      {/* Footer */}
      <footer style={{ background: theme.cardBg, borderTop: `1px solid ${theme.border}`, padding: '2rem 0', color: theme.textSecondary, fontSize: '0.9rem' }}>
        <Container>
          <Row className="mb-3">
            <Col md={3} className="mb-3 mb-md-0">
              <h6 style={{ color: theme.primary, fontWeight: 'bold', marginBottom: '1rem' }}>Company</h6>
              <ul style={{ listStyle: 'none', padding: 0 }}>
                <li><a href="#!" style={{ color: theme.textSecondary, textDecoration: 'none' }}>About Us</a></li>
                <li><a href="#!" style={{ color: theme.textSecondary, textDecoration: 'none' }}>Careers</a></li>
                <li><a href="#!" style={{ color: theme.textSecondary, textDecoration: 'none' }}>Blog</a></li>
              </ul>
            </Col>
            <Col md={3} className="mb-3 mb-md-0">
              <h6 style={{ color: theme.primary, fontWeight: 'bold', marginBottom: '1rem' }}>Service</h6>
              <ul style={{ listStyle: 'none', padding: 0 }}>
                <li><a href="#!" style={{ color: theme.textSecondary, textDecoration: 'none' }}>Rides</a></li>
                <li><a href="#!" style={{ color: theme.textSecondary, textDecoration: 'none' }}>Delivery</a></li>
                <li><a href="#!" style={{ color: theme.textSecondary, textDecoration: 'none' }}>Safety</a></li>
              </ul>
            </Col>
            <Col md={3} className="mb-3 mb-md-0">
              <h6 style={{ color: theme.primary, fontWeight: 'bold', marginBottom: '1rem' }}>Legal</h6>
              <ul style={{ listStyle: 'none', padding: 0 }}>
                <li><a href="#!" style={{ color: theme.textSecondary, textDecoration: 'none' }}>Terms</a></li>
                <li><a href="#!" style={{ color: theme.textSecondary, textDecoration: 'none' }}>Privacy</a></li>
                <li><a href="#!" style={{ color: theme.textSecondary, textDecoration: 'none' }}>Cookies</a></li>
              </ul>
            </Col>
            <Col md={3}>
              <h6 style={{ color: theme.primary, fontWeight: 'bold', marginBottom: '1rem' }}>Connect</h6>
              <ul style={{ listStyle: 'none', padding: 0 }}>
                <li><a href="#!" style={{ color: theme.textSecondary, textDecoration: 'none' }}>Facebook</a></li>
                <li><a href="#!" style={{ color: theme.textSecondary, textDecoration: 'none' }}>Twitter</a></li>
                <li><a href="#!" style={{ color: theme.textSecondary, textDecoration: 'none' }}>Instagram</a></li>
              </ul>
            </Col>
          </Row>
          <div style={{ borderTop: `1px solid ${theme.border}`, paddingTop: '2rem', textAlign: 'center' }}>
            <p style={{ margin: 0 }}>© 2026 TransportHub. All rights reserved. | 🚀 Powered by Innovation</p>
          </div>
        </Container>
      </footer>

      <style jsx>{`
        .customer-landing {
          background: linear-gradient(135deg, ${theme.background} 0%, #0f162a 100%);
        }
        .service-card {
          transition: all 0.3s ease;
        }
        .service-card:hover {
          border-color: currentColor !important;
        }
      `}</style>
    </div>
  );
};

export default LandingPage;
