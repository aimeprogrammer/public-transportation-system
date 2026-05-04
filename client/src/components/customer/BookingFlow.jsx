import React, { useState, useEffect, useCallback } from 'react';
import { Card, Form, Button, Alert, Row, Col, ProgressBar } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMapMarkerAlt, faCalendarAlt, faUsers, faShekelSign, faCheckCircle, faCreditCard, faMoneyBill } from '@fortawesome/free-solid-svg-icons';

const API_URL = 'http://localhost:5000/api';

const BookingFlow = () => {
  const { tripId } = useParams();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [bookingData, setBookingData] = useState({
    passenger_count: 1,
    special_instructions: '',
    payment_method: 'cash'
  });
  const [bookingId, setBookingId] = useState(null);

  const fetchTrip = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/customer/trips/${tripId}`);
      setTrip(res.data);
    } catch (err) {
      setError('Failed to load trip details');
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  useEffect(() => {
    fetchTrip();
  }, [tripId, fetchTrip]);

  const handleChange = (e) => {
    setBookingData({ ...bookingData, [e.target.name]: e.target.value });
  };

  const handleBooking = async () => {
    try {
      setLoading(true);
      const res = await axios.post(`${API_URL}/customer/bookings`, {
        trip_id: parseInt(tripId),
        passenger_count: parseInt(bookingData.passenger_count),
        special_instructions: bookingData.special_instructions,
        total_price: trip.company_price
      });
      setBookingId(res.data.bookingId);
      setStep(4);
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  const getVehicleLabel = (type) => {
    const labels = { '8': '8 Seater', '14': '14 Seater', '19': '19 Seater' };
    return labels[type] || `${type} Seater`;
  };

  if (loading && !trip) return <div className="text-center my-5"><div className="spinner-border text-primary" /></div>;
  if (error) return <Alert variant="danger">{error}</Alert>;
  if (!trip) return <Alert variant="warning">Trip not found</Alert>;

  return (
    <div>
      <h2 className="mb-4">Book Your Trip</h2>
      <ProgressBar now={step * 25} className="mb-4" />

      {step === 1 && (
        <Card className="shadow-sm">
          <Card.Body>
            <Card.Title>Step 1: Review Trip Details</Card.Title>
            <Row className="mt-3">
              <Col md={6}>
                <p><FontAwesomeIcon icon={faMapMarkerAlt} className="me-2 text-primary" /><strong>From:</strong> {trip.pickup_location}</p>
                <p><FontAwesomeIcon icon={faMapMarkerAlt} className="me-2 text-success" /><strong>To:</strong> {trip.destination}</p>
                <p><FontAwesomeIcon icon={faCalendarAlt} className="me-2 text-info" /><strong>Date:</strong> {trip.trip_date} at {trip.departure_time?.substring(0, 5)}</p>
              </Col>
              <Col md={6}>
                <p><FontAwesomeIcon icon={faUsers} className="me-2 text-warning" /><strong>Vehicle:</strong> {getVehicleLabel(trip.vehicle_type)}</p>
                <p><FontAwesomeIcon icon={faShekelSign} className="me-2 text-success" /><strong>Price:</strong> ₪{trip.company_price}</p>
                <p><strong>Company:</strong> {trip.company_name}</p>
              </Col>
            </Row>
            <div className="d-flex justify-content-end mt-3">
              <Button onClick={() => setStep(2)} variant="primary">Continue</Button>
            </div>
          </Card.Body>
        </Card>
      )}

      {step === 2 && (
        <Card className="shadow-sm">
          <Card.Body>
            <Card.Title>Step 2: Passenger Details</Card.Title>
            <Form className="mt-3">
              <Form.Group className="mb-3">
                <Form.Label>Number of Passengers</Form.Label>
                <Form.Control type="number" name="passenger_count" min="1" max={trip.passenger_count} value={bookingData.passenger_count} onChange={handleChange} />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Special Instructions</Form.Label>
                <Form.Control as="textarea" rows={3} name="special_instructions" placeholder="Any special requests..." value={bookingData.special_instructions} onChange={handleChange} />
              </Form.Group>
            </Form>
            <div className="d-flex justify-content-between mt-3">
              <Button onClick={() => setStep(1)} variant="outline-secondary">Back</Button>
              <Button onClick={() => setStep(3)} variant="primary">Continue</Button>
            </div>
          </Card.Body>
        </Card>
      )}

      {step === 3 && (
        <Card className="shadow-sm">
          <Card.Body>
            <Card.Title>Step 3: Payment</Card.Title>
            <Form className="mt-3">
              <Form.Group className="mb-3">
                <Form.Label>Select Payment Method</Form.Label>
                <div className="d-flex gap-3">
                  <Button variant={bookingData.payment_method === 'cash' ? 'primary' : 'outline-primary'} onClick={() => setBookingData({...bookingData, payment_method: 'cash'})}>
                    <FontAwesomeIcon icon={faMoneyBill} className="me-2" /> Cash
                  </Button>
                  <Button variant={bookingData.payment_method === 'card' ? 'primary' : 'outline-primary'} onClick={() => setBookingData({...bookingData, payment_method: 'card'})}>
                    <FontAwesomeIcon icon={faCreditCard} className="me-2" /> Card
                  </Button>
                </div>
              </Form.Group>
              <Alert variant="info">
                <strong>Total: ₪{trip.company_price}</strong>
              </Alert>
            </Form>
            <div className="d-flex justify-content-between mt-3">
              <Button onClick={() => setStep(2)} variant="outline-secondary">Back</Button>
              <Button onClick={handleBooking} variant="success" disabled={loading}>
                {loading ? 'Processing...' : 'Confirm Booking'}
              </Button>
            </div>
          </Card.Body>
        </Card>
      )}

      {step === 4 && (
        <Card className="shadow-sm text-center py-5">
          <Card.Body>
            <FontAwesomeIcon icon={faCheckCircle} size="4x" className="text-success mb-3" />
            <h3>Booking Confirmed!</h3>
            <p className="text-muted">Your booking has been successfully created.</p>
            <p>Booking ID: <strong>#{bookingId}</strong></p>
            <div className="d-flex justify-content-center gap-3 mt-4">
              <Button as="button" onClick={() => navigate(`/customer/tracking/${bookingId}`)} variant="primary">
                Track Order
              </Button>
              <Button as="button" onClick={() => navigate('/customer/bookings')} variant="outline-primary">
                My Bookings
              </Button>
            </div>
          </Card.Body>
        </Card>
      )}
    </div>
  );
};

export default BookingFlow;
