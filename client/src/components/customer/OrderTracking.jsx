import React, { useState, useEffect, useCallback } from 'react';
import { Card, Badge, Button, Alert, Row, Col } from 'react-bootstrap';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMapMarkerAlt, faCalendarAlt, faUser, faPhone, faCar, faComment, faSpinner } from '@fortawesome/free-solid-svg-icons';

const API_URL = 'http://localhost:5000/api';

const OrderTracking = () => {
  const { bookingId } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchBooking = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/customer/bookings/${bookingId}`);
      setBooking(res.data);
    } catch (err) {
      setError('Failed to load booking details');
    } finally {
      setLoading(false);
    }
  }, [bookingId]);

  useEffect(() => {
    fetchBooking();
    const interval = setInterval(fetchBooking, 30000);
    return () => clearInterval(interval);
  }, [bookingId, fetchBooking]);

  const getStatusStep = (status) => {
    const steps = ['pending', 'confirmed', 'assigned', 'in_progress', 'completed'];
    return steps.indexOf(status) + 1;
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

  if (loading) return <div className="text-center my-5"><FontAwesomeIcon icon={faSpinner} spin size="2x" /></div>;
  if (error) return <Alert variant="danger">{error}</Alert>;
  if (!booking) return <Alert variant="warning">Booking not found</Alert>;

  const currentStep = getStatusStep(booking.booking_status);

  return (
    <div>
      <h2 className="mb-4">Order Tracking</h2>
      
      <Card className="shadow-sm mb-4">
        <Card.Body>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="mb-0">Booking #{booking.id}</h5>
            {getStatusBadge(booking.booking_status)}
          </div>
          
          <div className="tracking-timeline mb-4">
            <div className="d-flex justify-content-between position-relative">
              {['Pending', 'Confirmed', 'Assigned', 'In Progress', 'Completed'].map((label, idx) => (
                <div key={label} className="text-center" style={{ flex: 1 }}>
                  <div className={`rounded-circle mx-auto mb-2 d-flex align-items-center justify-content-center ${idx < currentStep ? 'bg-success text-white' : idx === currentStep - 1 ? 'bg-primary text-white' : 'bg-light text-muted'}`} 
                       style={{ width: 40, height: 40, border: '2px solid', borderColor: idx < currentStep ? '#198754' : idx === currentStep - 1 ? '#0d6efd' : '#dee2e6' }}>
                    {idx + 1}
                  </div>
                  <small className={idx < currentStep ? 'text-success' : idx === currentStep - 1 ? 'text-primary fw-bold' : 'text-muted'}>{label}</small>
                </div>
              ))}
            </div>
          </div>

          <Row>
            <Col md={6}>
              <h6><FontAwesomeIcon icon={faMapMarkerAlt} className="me-2" /> Trip Details</h6>
              <p className="mb-1"><strong>From:</strong> {booking.pickup_location}</p>
              <p className="mb-1"><strong>To:</strong> {booking.destination}</p>
              <p className="mb-1"><FontAwesomeIcon icon={faCalendarAlt} className="me-1" /> {booking.trip_date} at {booking.departure_time?.substring(0, 5)}</p>
              <p className="mb-1"><strong>Passengers:</strong> {booking.passenger_count}</p>
            </Col>
            <Col md={6}>
              <h6><FontAwesomeIcon icon={faUser} className="me-2" /> Driver Info</h6>
              {booking.driver_name ? (
                <>
                  <p className="mb-1"><strong>Name:</strong> {booking.driver_name}</p>
                  <p className="mb-1"><FontAwesomeIcon icon={faPhone} className="me-1" /> {booking.driver_phone}</p>
                  <p className="mb-1"><FontAwesomeIcon icon={faCar} className="me-1" /> {booking.vehicle_plate}</p>
                </>
              ) : (
                <p className="text-muted">Driver not assigned yet</p>
              )}
            </Col>
          </Row>

          {booking.special_instructions && (
            <Alert variant="light" className="mt-3">
              <strong>Special Instructions:</strong> {booking.special_instructions}
            </Alert>
          )}

          <div className="d-flex gap-2 mt-3">
            <Button as={Link} to={`/customer/chat/${booking.id}`} variant="outline-primary">
              <FontAwesomeIcon icon={faComment} className="me-2" /> Chat
            </Button>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
};

export default OrderTracking;
