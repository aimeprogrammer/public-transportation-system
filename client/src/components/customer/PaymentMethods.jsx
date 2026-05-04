import React, { useState, useEffect } from 'react';
import { Card, Form, Button, Alert, Row, Col } from 'react-bootstrap';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCreditCard, faMoneyBill, faDigitalTachograph, faWallet, faTrash, faStar } from '@fortawesome/free-solid-svg-icons';

const API_URL = 'http://localhost:5000/api';

const PaymentMethods = () => {
  const [methods, setMethods] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    type: 'credit_card',
    card_holder: '',
    last_four: '',
    expiry_month: '',
    expiry_year: '',
    is_default: false
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    fetchMethods();
  }, []);

  const fetchMethods = async () => {
    try {
      const res = await axios.get(`${API_URL}/customer/payment-methods`);
      setMethods(res.data);
    } catch (err) {
      setError('Failed to load payment methods');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/customer/payment-methods`, formData);
      setSuccess('Payment method added successfully');
      setShowForm(false);
      setFormData({ type: 'credit_card', card_holder: '', last_four: '', expiry_month: '', expiry_year: '', is_default: false });
      fetchMethods();
    } catch (err) {
      setError('Failed to add payment method');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this payment method?')) return;
    try {
      await axios.delete(`${API_URL}/customer/payment-methods/${id}`);
      fetchMethods();
    } catch (err) {
      setError('Failed to delete payment method');
    }
  };

  const handleSetDefault = async (id) => {
    try {
      await axios.put(`${API_URL}/customer/payment-methods/${id}/default`);
      fetchMethods();
    } catch (err) {
      setError('Failed to set default');
    }
  };

  const getIcon = (type) => {
    switch(type) {
      case 'credit_card': return faCreditCard;
      case 'paypal': return faDigitalTachograph;
      case 'cash': return faMoneyBill;
      case 'wallet': return faWallet;
      default: return faCreditCard;
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2><FontAwesomeIcon icon={faCreditCard} className="me-2" />Payment Methods</h2>
        <Button onClick={() => setShowForm(!showForm)} variant="primary">
          {showForm ? 'Cancel' : 'Add Method'}
        </Button>
      </div>

      {error && <Alert variant="danger" onClose={() => setError(null)} dismissible>{error}</Alert>}
      {success && <Alert variant="success" onClose={() => setSuccess(null)} dismissible>{success}</Alert>}

      {showForm && (
        <Card className="shadow-sm mb-4">
          <Card.Body>
            <Form onSubmit={handleSubmit}>
              <Row>
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Type</Form.Label>
                    <Form.Select name="type" value={formData.type} onChange={handleChange}>
                      <option value="credit_card">Credit Card</option>
                      <option value="paypal">PayPal</option>
                      <option value="cash">Cash</option>
                      <option value="wallet">Wallet</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Card Holder</Form.Label>
                    <Form.Control type="text" name="card_holder" value={formData.card_holder} onChange={handleChange} />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Last 4 Digits</Form.Label>
                    <Form.Control type="text" name="last_four" maxLength="4" value={formData.last_four} onChange={handleChange} />
                  </Form.Group>
                </Col>
              </Row>
              <Row>
                <Col md={3}>
                  <Form.Group className="mb-3">
                    <Form.Label>Expiry Month</Form.Label>
                    <Form.Control type="text" name="expiry_month" placeholder="MM" maxLength="2" value={formData.expiry_month} onChange={handleChange} />
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group className="mb-3">
                    <Form.Label>Expiry Year</Form.Label>
                    <Form.Control type="text" name="expiry_year" placeholder="YYYY" maxLength="4" value={formData.expiry_year} onChange={handleChange} />
                  </Form.Group>
                </Col>
                <Col md={3} className="d-flex align-items-center">
                  <Form.Group className="mb-3">
                    <Form.Check type="checkbox" name="is_default" label="Set as default" checked={formData.is_default} onChange={handleChange} />
                  </Form.Group>
                </Col>
              </Row>
              <Button type="submit" variant="success">Add Payment Method</Button>
            </Form>
          </Card.Body>
        </Card>
      )}

      {loading ? (
        <div className="text-center my-5"><div className="spinner-border text-primary" /></div>
      ) : methods.length === 0 ? (
        <Alert variant="info">No payment methods saved.</Alert>
      ) : (
        <Row className="g-3">
          {methods.map(m => (
            <Col md={6} key={m.id}>
              <Card className={`shadow-sm ${m.is_default ? 'border-primary' : ''}`}>
                <Card.Body className="d-flex justify-content-between align-items-center">
                  <div className="d-flex align-items-center">
                    <FontAwesomeIcon icon={getIcon(m.type)} size="2x" className="me-3 text-primary" />
                    <div>
                      <h6 className="mb-0">{m.type.replace('_', ' ').toUpperCase()}</h6>
                      {m.card_holder && <small className="text-muted">{m.card_holder}</small>}
                      {m.last_four && <small className="text-muted d-block">**** {m.last_four}</small>}
                    </div>
                  </div>
                  <div>
                    {!m.is_default && (
                      <Button variant="outline-warning" size="sm" className="me-2" onClick={() => handleSetDefault(m.id)}>
                        <FontAwesomeIcon icon={faStar} />
                      </Button>
                    )}
                    <Button variant="outline-danger" size="sm" onClick={() => handleDelete(m.id)}>
                      <FontAwesomeIcon icon={faTrash} />
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </div>
  );
};

export default PaymentMethods;
