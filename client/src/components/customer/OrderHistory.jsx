import React, { useState, useEffect, useCallback } from 'react';
import { Card, Table, Badge, Button, Form, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faComment, faTimes, faStar } from '@fortawesome/free-solid-svg-icons';

const API_URL = 'http://localhost:5000/api';

const OrderHistory = () => {
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const params = filter !== 'all' ? `?status=${filter}` : '';
      const res = await axios.get(`${API_URL}/customer/bookings${params}`);
      setBookings(res.data);
    } catch (err) {
      setError('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchBookings();
  }, [filter, fetchBookings]);

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await axios.put(`${API_URL}/customer/bookings/${bookingId}/cancel`);
      fetchBookings();
    } catch (err) {
      setError('Failed to cancel booking');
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
        <h2>My Bookings</h2>
        <Form.Select style={{ width: 200 }} value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All Bookings</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </Form.Select>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      {loading ? (
        <div className="text-center my-5"><div className="spinner-border text-primary" /></div>
      ) : bookings.length === 0 ? (
        <Alert variant="info">No bookings found.</Alert>
      ) : (
        <Card className="shadow-sm">
          <div className="table-responsive">
            <Table hover className="mb-0">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Date</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map(b => (
                  <tr key={b.id}>
                    <td>#{b.id}</td>
                    <td>{b.pickup_location}</td>
                    <td>{b.destination}</td>
                    <td>{b.trip_date}</td>
                    <td>₪{b.total_price}</td>
                    <td>{getStatusBadge(b.booking_status)}</td>
                    <td>
                      <div className="d-flex gap-1">
                        <Button as={Link} to={`/customer/tracking/${b.id}`} variant="outline-primary" size="sm">
                          <FontAwesomeIcon icon={faEye} />
                        </Button>
                        <Button as={Link} to={`/customer/chat/${b.id}`} variant="outline-info" size="sm">
                          <FontAwesomeIcon icon={faComment} />
                        </Button>
                        {['pending', 'confirmed'].includes(b.booking_status) && (
                          <Button variant="outline-danger" size="sm" onClick={() => handleCancel(b.id)}>
                            <FontAwesomeIcon icon={faTimes} />
                          </Button>
                        )}
                        {b.booking_status === 'completed' && (
                          <Button variant="outline-warning" size="sm">
                            <FontAwesomeIcon icon={faStar} />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </Card>
      )}
    </div>
  );
};

export default OrderHistory;
