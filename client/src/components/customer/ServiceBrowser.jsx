import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Form, Button, Badge, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch, faMapMarkerAlt, faCalendarAlt, faUsers, faShekelSign, faStar, faArrowRight } from '@fortawesome/free-solid-svg-icons';

const API_URL = 'http://localhost:5000/api';

const ServiceBrowser = () => {
  const [trips, setTrips] = useState([]);
  const [filters, setFilters] = useState({
    pickup: '',
    destination: '',
    date: '',
    vehicle_type: '',
    min_price: '',
    max_price: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchTrips = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
      const res = await axios.get(`${API_URL}/customer/trips?${params.toString()}`);
      setTrips(res.data);
    } catch (err) {
      setError('Failed to fetch trips');
    } finally {
      setLoading(false);
    }
  };

  /* eslint-disable react-hooks/exhaustive-deps */
  useEffect(() => {
    fetchTrips();
  }, []);
  /* eslint-enable react-hooks/exhaustive-deps */

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchTrips();
  };

  const getVehicleLabel = (type) => {
    const labels = { '8': '8 Seater', '14': '14 Seater', '19': '19 Seater' };
    return labels[type] || `${type} Seater`;
  };

  return (
    <div>
      <h2 className="mb-4"><FontAwesomeIcon icon={faSearch} className="me-2" />Browse Services</h2>
      
      <Card className="shadow-sm mb-4">
        <Card.Body>
          <Form onSubmit={handleSearch}>
            <Row className="g-3">
              <Col md={3}>
                <Form.Group>
                  <Form.Label><FontAwesomeIcon icon={faMapMarkerAlt} className="me-1" /> From</Form.Label>
                  <Form.Control type="text" name="pickup" placeholder="Pickup location" value={filters.pickup} onChange={handleFilterChange} />
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group>
                  <Form.Label><FontAwesomeIcon icon={faMapMarkerAlt} className="me-1" /> To</Form.Label>
                  <Form.Control type="text" name="destination" placeholder="Destination" value={filters.destination} onChange={handleFilterChange} />
                </Form.Group>
              </Col>
              <Col md={2}>
                <Form.Group>
                  <Form.Label><FontAwesomeIcon icon={faCalendarAlt} className="me-1" /> Date</Form.Label>
                  <Form.Control type="date" name="date" value={filters.date} onChange={handleFilterChange} />
                </Form.Group>
              </Col>
              <Col md={2}>
                <Form.Group>
                  <Form.Label><FontAwesomeIcon icon={faUsers} className="me-1" /> Vehicle</Form.Label>
                  <Form.Select name="vehicle_type" value={filters.vehicle_type} onChange={handleFilterChange}>
                    <option value="">Any</option>
                    <option value="8">8 Seater</option>
                    <option value="14">14 Seater</option>
                    <option value="19">19 Seater</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={2} className="d-flex align-items-end">
                <Button type="submit" variant="primary" className="w-100">
                  <FontAwesomeIcon icon={faSearch} className="me-1" /> Search
                </Button>
              </Col>
            </Row>
            <Row className="mt-3">
              <Col md={3}>
                <Form.Group>
                  <Form.Label>Min Price (₪)</Form.Label>
                  <Form.Control type="number" name="min_price" placeholder="0" value={filters.min_price} onChange={handleFilterChange} />
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group>
                  <Form.Label>Max Price (₪)</Form.Label>
                  <Form.Control type="number" name="max_price" placeholder="Any" value={filters.max_price} onChange={handleFilterChange} />
                </Form.Group>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>

      {error && <Alert variant="danger">{error}</Alert>}

      {loading ? (
        <div className="text-center my-5"><div className="spinner-border text-primary" /></div>
      ) : trips.length === 0 ? (
        <Alert variant="info">No trips found matching your criteria.</Alert>
      ) : (
        <Row className="g-4">
          {trips.map(trip => (
            <Col lg={4} md={6} key={trip.id}>
              <Card className="h-100 shadow-sm trip-card">
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <h5 className="mb-0">{trip.pickup_location} <FontAwesomeIcon icon={faArrowRight} className="mx-1 text-muted" /> {trip.destination}</h5>
                  </div>
                  <p className="text-muted mb-2">
                    <FontAwesomeIcon icon={faCalendarAlt} className="me-1" /> {trip.trip_date} at {trip.departure_time?.substring(0, 5)}
                  </p>
                  <div className="d-flex gap-2 mb-3">
                    <Badge bg="primary"><FontAwesomeIcon icon={faUsers} className="me-1" /> {getVehicleLabel(trip.vehicle_type)}</Badge>
                    <Badge bg="success"><FontAwesomeIcon icon={faShekelSign} className="me-1" />{trip.company_price}</Badge>
                    {trip.company_rating > 0 && (
                      <Badge bg="warning" text="dark"><FontAwesomeIcon icon={faStar} className="me-1" />{parseFloat(trip.company_rating).toFixed(1)}</Badge>
                    )}
                  </div>
                  <p className="text-muted small mb-2">Company: {trip.company_name}</p>
                  <Button as={Link} to={`/customer/booking/${trip.id}`} variant="primary" className="w-100">
                    Book Now
                  </Button>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </div>
  );
};

export default ServiceBrowser;
