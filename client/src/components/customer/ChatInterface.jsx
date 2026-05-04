import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Card, Form, Button, Alert } from 'react-bootstrap';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPaperPlane, faArrowLeft, faUser, faHeadset, faCar } from '@fortawesome/free-solid-svg-icons';

const API_URL = 'http://localhost:5000/api';

const ChatInterface = () => {
  const { bookingId } = useParams();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);

  const fetchChatData = useCallback(async () => {
    try {
      const [messagesRes, bookingRes] = await Promise.all([
        axios.get(`${API_URL}/customer/bookings/${bookingId}/chat`),
        axios.get(`${API_URL}/customer/bookings/${bookingId}`)
      ]);
      setMessages(messagesRes.data);
      setBooking(bookingRes.data);
    } catch (err) {
      setError('Failed to load chat');
    } finally {
      setLoading(false);
    }
  }, [bookingId]);

  useEffect(() => {
    fetchChatData();
    const interval = setInterval(fetchChatData, 10000);
    return () => clearInterval(interval);
  }, [bookingId, fetchChatData]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    try {
      await axios.post(`${API_URL}/customer/bookings/${bookingId}/chat`, { message: newMessage });
      setNewMessage('');
      fetchChatData();
    } catch (err) {
      setError('Failed to send message');
    }
  };

  const getSenderIcon = (type) => {
    switch(type) {
      case 'customer': return faUser;
      case 'driver': return faCar;
      case 'support': return faHeadset;
      default: return faUser;
    }
  };

  if (loading) return <div className="text-center my-5"><div className="spinner-border text-primary" /></div>;
  if (error) return <Alert variant="danger">{error}</Alert>;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <Button as={Link} to="/customer/bookings" variant="outline-secondary" size="sm">
          <FontAwesomeIcon icon={faArrowLeft} className="me-1" /> Back
        </Button>
        <h5 className="mb-0">Chat - Booking #{bookingId}</h5>
        <div>
          {booking && (
            <small className="text-muted">
              {booking.pickup_location} → {booking.destination}
            </small>
          )}
        </div>
      </div>

      <Card className="shadow-sm" style={{ height: '60vh' }}>
        <Card.Body className="d-flex flex-column p-0">
          <div className="flex-grow-1 p-3 overflow-auto" style={{ background: '#f8f9fa' }}>
            {messages.length === 0 ? (
              <div className="text-center text-muted py-5">
                <p>No messages yet. Start the conversation!</p>
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div key={idx} className={`d-flex mb-3 ${msg.sender_type === 'customer' ? 'justify-content-end' : 'justify-content-start'}`}>
                  <div className={`d-flex align-items-start gap-2 ${msg.sender_type === 'customer' ? 'flex-row-reverse' : ''}`}>
                    <div className={`rounded-circle d-flex align-items-center justify-content-center ${msg.sender_type === 'customer' ? 'bg-primary text-white' : 'bg-secondary text-white'}`} style={{ width: 32, height: 32, minWidth: 32 }}>
                      <FontAwesomeIcon icon={getSenderIcon(msg.sender_type)} size="xs" />
                    </div>
                    <div className={`p-2 rounded ${msg.sender_type === 'customer' ? 'bg-primary text-white' : 'bg-white border'}`} style={{ maxWidth: '70%' }}>
                      <small className="d-block mb-1 opacity-75">
                        {msg.sender_type === 'customer' ? 'You' : msg.sender_type === 'driver' ? msg.driver_name : 'Support'}
                      </small>
                      <p className="mb-0">{msg.message}</p>
                      <small className="d-block mt-1 opacity-50" style={{ fontSize: '0.7rem' }}>
                        {new Date(msg.created_at).toLocaleTimeString()}
                      </small>
                    </div>
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          <Form onSubmit={handleSend} className="p-3 border-top">
            <div className="d-flex gap-2">
              <Form.Control
                type="text"
                placeholder="Type a message..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                autoFocus
              />
              <Button type="submit" variant="primary">
                <FontAwesomeIcon icon={faPaperPlane} />
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
};

export default ChatInterface;
