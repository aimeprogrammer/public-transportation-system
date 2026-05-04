import React, { useState, useEffect, useContext } from 'react';
import { Card, Row, Col, Button, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faShoppingBag, faCheckCircle, faTimesCircle, faMapMarkedAlt, faCreditCard } from '@fortawesome/free-solid-svg-icons';
import { AuthContext } from '../../context/AuthContext';

const API_URL = 'http://localhost:5000/api';

const CustomerDashboard = () => {
  useContext(AuthContext);
  const [stats, setStats] = useState({
    activeBookings: 0,
    completedBookings: 0,
    cancelledBookings: 0,
    totalBookings: 0,
    unreadNotifications: 0
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, bookingsRes] = await Promise.all([
        axios.get(`${API_URL}/customer/dashboard-stats`),
        axios.get(`${API_URL}/customer/bookings?status=active`)
      ]);
      setStats(statsRes.data);
      setRecentBookings(bookingsRes.data.slice(0, 5));
    } catch (err) {
      console.error('Error fetching dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'pending': return <Badge bg="warning">Pending</Badge>;
      case 'confirmed': return <Badge bg="info">Confirmed</Badge>;
      case 'assigned': return <Badge bg="primary">Assigned</Badge>;
      case 'in_progress': return <Badge bg="success">In Progress</Badge>;
      case 'completed': return <Badge bg="secondary">Completed</Badge>;
      case 'cancelled': return <Badge bg="danger">Cancelled</Badge>;
      default: return <Badge bg="secondary">{status}</Badge>;
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Customer Dashboard</h2>
        <Button as={Link} to="/customer/browse" variant="primary">
          <FontAwesomeIcon icon={faMapMarkedAlt} className="me-2" /> Browse Trips
        </Button>
      </div>

      {loading ? (
        <div className="text-center my-5"><div className="spinner-border text-primary" /></div>
      ) : (
        <>
          <Row className="mb-4">
            <Col md={3}>
              <Card className="h-100 shadow-sm text-center p-3">
                <FontAwesomeIcon icon={faShoppingBag} size="2x" className="text-primary mb-2" />
                <h4>{stats.activeBookings}</h4>
                <p className="text-muted mb-0">Active Bookings</p>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="h-100 shadow-sm text-center p-3">
                <FontAwesomeIcon icon={faCheckCircle} size="2x" className="text-success mb-2" />
                <h4>{stats.completedBookings}</h4>
                <p className="text-muted mb-0">Completed</p>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="h-100 shadow-sm text-center p-3">
                <FontAwesomeIcon icon={faTimesCircle} size="2x" className="text-danger mb-2" />
                <h4>{stats.cancelledBookings}</h4>
                <p className="text-muted mb-0">Cancelled</p>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="h-100 shadow-sm text-center p-3">
                <FontAwesomeIcon icon={faCreditCard} size="2x" className="text-info mb-2" />
                <h4>{stats.totalBookings}</h4>
                <p className="text-muted mb-0">Total Bookings</p>
              </Card>
            </Col>
          </Row>

          <Row>
            <Col md={8}>
              <Card className="shadow-sm">
                <Card.Body>
                  <Card.Title className="d-flex justify-content-between">
                    <span>Recent Bookings</span>
                    <Button as={Link} to="/customer/bookings" variant="outline-primary" size="sm">View All</Button>
                  </Card.Title>
                  {recentBookings.length === 0 ? (
                    <p className="text-muted text-center py-4">No bookings yet. Start by browsing available trips!</p>
                  ) : (
                    <div className="table-responsive">
                      <table className="table table-hover">
                        <thead><tr><th>From</th><th>To</th><th>Date</th><th>Status</th></tr></thead>
                        <tbody>
                          {recentBookings.map(b => (
                            <tr key={b.id}>
                              <td>{b.pickup_location}</td>
                              <td>{b.destination}</td>
                              <td>{b.trip_date}</td>
                              <td>{getStatusBadge(b.booking_status)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="shadow-sm mb-3">
                <Card.Body>
                  <Card.Title>Quick Actions</Card.Title>
                  <div className="d-grid gap-2">
                    <Button as={Link} to="/customer/browse" variant="outline-primary" size="sm">
                      <FontAwesomeIcon icon={faMapMarkedAlt} className="me-2" /> Browse Trips
                    </Button>
                    <Button as={Link} to="/customer/bookings" variant="outline-success" size="sm">
                      <FontAwesomeIcon icon={faShoppingBag} className="me-2" /> My Bookings
                    </Button>
                    <Button as={Link} to="/customer/payments" variant="outline-info" size="sm">
                      <FontAwesomeIcon icon={faCreditCard} className="me-2" /> Payment Methods
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </>
      )}
    </div>
  );
};

export default CustomerDashboard;
