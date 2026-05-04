import React, { useContext, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Navbar, Nav, Container, NavDropdown, Badge } from 'react-bootstrap';
import { AuthContext } from '../../context/AuthContext';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const Header = () => {
  const { currentUser } = useContext(AuthContext);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [pendingRequests, setPendingRequests] = useState(0);
  const [tripRequests, setTripRequests] = useState(0);

  const fetchUnreadNotifications = async () => {
    if (!currentUser) return;
    try {
      const role = currentUser.role;
      let endpoint;
      if (role === 'admin') {
        endpoint = `${API_URL}/admin/notifications/unread-count`;
      } else if (role === 'company') {
        endpoint = `${API_URL}/company/notifications/unread-count`;
      } else if (role === 'customer') {
        endpoint = `${API_URL}/customer/notifications/unread-count`;
      } else {
        endpoint = `${API_URL}/driver/notifications/unread-count`;
      }
      const res = await axios.get(endpoint);
      setUnreadNotifications(res.data.count);
    } catch (error) {
      console.error('Error fetching unread notifications:', error);
    }
  };

  const fetchPendingRequests = async () => {
    if (!currentUser || currentUser.role !== 'admin') return;
    try {
      const res = await axios.get(`${API_URL}/admin/pending-users/count`);
      setPendingRequests(res.data.count);
    } catch (error) {
      console.error('Error fetching pending requests:', error);
    }
  };

  const fetchTripRequests = async () => {
    if (!currentUser) return;
    try {
      const role = currentUser.role;
      let endpoint;
      if (role === 'company') {
        endpoint = `${API_URL}/company/trip-requests/count`;
      } else if (role === 'driver') {
        endpoint = `${API_URL}/driver/trip-requests/count`;
      } else {
        return;
      }
      const res = await axios.get(endpoint);
      setTripRequests(res.data.count);
    } catch (error) {
      console.error('Error fetching trip requests count:', error);
    }
  };

  useEffect(() => {
    const handleNotificationUpdate = () => fetchUnreadNotifications();
    const handlePendingCountUpdate = (event) => {
      if (event.detail && typeof event.detail.count !== 'undefined') {
        setPendingRequests(event.detail.count);
      } else {
        fetchPendingRequests();
      }
    };
    const handleTripRequestUpdate = () => fetchTripRequests();

    window.addEventListener('notification-updated', handleNotificationUpdate);
    window.addEventListener('pending-count-updated', handlePendingCountUpdate);
    window.addEventListener('trip-request-updated', handleTripRequestUpdate);

    return () => {
      window.removeEventListener('notification-updated', handleNotificationUpdate);
      window.removeEventListener('pending-count-updated', handlePendingCountUpdate);
      window.removeEventListener('trip-request-updated', handleTripRequestUpdate);
    };
  }, [currentUser]);

  useEffect(() => {
    fetchUnreadNotifications();
    fetchPendingRequests();
    fetchTripRequests();
    const interval = setInterval(() => {
      fetchUnreadNotifications();
      fetchPendingRequests();
    }, 60000);
    return () => clearInterval(interval);
  }, [currentUser]);

  const renderNavLinks = () => {
    if (!currentUser) {
      return (
        <Nav className="ms-auto">
          <Nav.Link as={Link} to="/login">Login</Nav.Link>
          <NavDropdown title="Register" id="register-dropdown">
            <NavDropdown.Item as={Link} to="/register/company">As Company</NavDropdown.Item>
            <NavDropdown.Item as={Link} to="/register/driver">As Driver</NavDropdown.Item>
            <NavDropdown.Item as={Link} to="/register/customer">As Customer</NavDropdown.Item>
          </NavDropdown>
        </Nav>
      );
    }

    const { role } = currentUser;

    if (role === 'admin') {
      return (
        <Nav className="ms-auto">
          <Nav.Link as={Link} to="/admin/dashboard">Dashboard</Nav.Link>
          <Nav.Link as={Link} to="/admin/pending-approvals">
            Pending Approvals
            {pendingRequests > 0 && (
              <Badge bg="danger" pill className="ms-1">{pendingRequests}</Badge>
            )}
          </Nav.Link>
          <Nav.Link as={Link} to="/admin/companies">Companies</Nav.Link>
          <Nav.Link as={Link} to="/admin/drivers">Drivers</Nav.Link>
          <Nav.Link as={Link} to="/logout">Logout</Nav.Link>
        </Nav>
      );
    }

    if (role === 'company') {
      return (
        <Nav className="ms-auto">
          <Nav.Link as={Link} to="/company/dashboard">Dashboard</Nav.Link>
          <Nav.Link as={Link} to="/company/profile">Profile</Nav.Link>
          <NavDropdown title="Trips" id="company-trips-dropdown">
            <NavDropdown.Item as={Link} to="/company/trips">All Trips</NavDropdown.Item>
            <NavDropdown.Item as={Link} to="/company/trips/create">Create Trip</NavDropdown.Item>
          </NavDropdown>
          <Nav.Link as={Link} to="/company/trip-requests">
            Trip Requests
            {tripRequests > 0 && (
              <Badge bg="danger" pill className="ms-1">{tripRequests}</Badge>
            )}
          </Nav.Link>
          <Nav.Link as={Link} to="/company/reports">Reports</Nav.Link>
          <Nav.Link as={Link} to="/company/notifications">
            Notifications
            {unreadNotifications > 0 && (
              <Badge bg="danger" pill className="ms-1">{unreadNotifications}</Badge>
            )}
          </Nav.Link>
          <Nav.Link as={Link} to="/logout">Logout</Nav.Link>
        </Nav>
      );
    }

    if (role === 'driver') {
      return (
        <Nav className="ms-auto">
          <Nav.Link as={Link} to="/driver/dashboard">Dashboard</Nav.Link>
          <Nav.Link as={Link} to="/driver/profile">Profile</Nav.Link>
          <Nav.Link as={Link} to="/driver/availability">Update Availability</Nav.Link>
          <NavDropdown title="Trips" id="driver-trips-dropdown">
            <NavDropdown.Item as={Link} to="/driver/trips">My Trips</NavDropdown.Item>
            <NavDropdown.Item as={Link} to="/driver/available-trips">Available Trips</NavDropdown.Item>
          </NavDropdown>
          <Nav.Link as={Link} to="/driver/trip-requests">
            Trip Requests
            {tripRequests > 0 && (
              <Badge bg="danger" pill className="ms-1">{tripRequests}</Badge>
            )}
          </Nav.Link>
          <Nav.Link as={Link} to="/driver/reports">Reports</Nav.Link>
          <Nav.Link as={Link} to="/driver/notifications">
            Notifications
            {unreadNotifications > 0 && (
              <Badge bg="danger" pill className="ms-1">{unreadNotifications}</Badge>
            )}
          </Nav.Link>
          <Nav.Link as={Link} to="/logout">Logout</Nav.Link>
        </Nav>
      );
    }

    if (role === 'customer') {
      return (
        <Nav className="ms-auto">
          <Nav.Link as={Link} to="/customer/dashboard">Dashboard</Nav.Link>
          <Nav.Link as={Link} to="/customer/browse">Browse</Nav.Link>
          <Nav.Link as={Link} to="/customer/bookings">My Bookings</Nav.Link>
          <Nav.Link as={Link} to="/customer/payments">Payments</Nav.Link>
          <Nav.Link as={Link} to="/customer/profile">Profile</Nav.Link>
          <Nav.Link as={Link} to="/customer/notifications">
            Notifications
            {unreadNotifications > 0 && (
              <Badge bg="danger" pill className="ms-1">{unreadNotifications}</Badge>
            )}
          </Nav.Link>
          <Nav.Link as={Link} to="/logout">Logout</Nav.Link>
        </Nav>
      );
    }

    return null;
  };

  return (
    <Navbar bg="primary" variant="dark" expand="lg" className="mb-3">
      <Container>
        <Navbar.Brand as={Link} to="/">ZERA Transport Ltd</Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          {renderNavLinks()}
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Header;
