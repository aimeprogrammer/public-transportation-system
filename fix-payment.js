const fs = require('fs');
const content = `import React, { useState, useEffect } from 'react';
import { Card, Form, Button, Alert, Badge, Row, Col } from 'react-bootstrap';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCreditCard, faMoneyBill, faPaypal, faWallet, faTrash, faStar } from '@fortawesome/free-solid-svg-icons';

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

  useEffect(() => { fetchMethods(); }, []);

  const fetchMethods = async () => {
    try {
      const res = await axios.get(\`\${API_URL}/customer/payment-methods\`);
      setMethods(res.data);
    } catch (err) { setError('Failed to load payment methods'); }
    finally { setLoading(false); }
  };

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(\`\${API_URL}/customer/payment-methods\`, formData);
      setSuccess('Payment method added successfully');
      setShowForm(false);
      setFormData({ type: 'credit_card', card_holder: '', last_four: '', expiry_month: '', expiry_year: '', is_default: false });
      fetchMethods();
    } catch (err) { setError('Failed to add payment method'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this payment method?')) return;
    try {
      await axios.delete(\`\${API_URL}/customer/payment-methods/\${id}\`);
      fetchMethods();
    } catch (err) { setError('Failed to delete payment method'); }
  };

  const handleSetDefault = async (id) => {
    try {
      await axios.put(\`\${API_URL}/customer/payment-methods/\${id}/default\`);
      fetchMethods();
    } catch (err) { setError('Failed to set default'); }
  };

  const getIcon = (type) => {
    switch(type) {
      case 'credit_card': return faCreditCard;
      case 'paypal': return faPaypal;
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
