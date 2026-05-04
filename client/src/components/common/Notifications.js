import React, { useState, useEffect, useContext, useCallback } from 'react';
import { Card, ListGroup, Badge, Button, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBell,
  faCheck,
  faEye,
  faTimes
} from '@fortawesome/free-solid-svg-icons';
import { AuthContext } from '../../context/AuthContext';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const Notifications = () => {
  const { currentUser } = useContext(AuthContext);

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [markAllLoading, setMarkAllLoading] = useState(false);
  const [showReadNotifications, setShowReadNotifications] = useState(false);

  // Axios config with auth
  const getConfig = useCallback(() => ({
    headers: {
      Authorization: `Bearer ${currentUser?.token}`
    }
  }), [currentUser]);

  const getEndpoint = useCallback((path = '') => {
    if (!currentUser?.role) throw new Error('User role not found');

    switch (currentUser.role) {
      case 'admin':
        return `${API_URL}/admin/notifications${path}`;
      case 'company':
        return `${API_URL}/company/notifications${path}`;
      case 'driver':
        return `${API_URL}/driver/notifications${path}`;
      default:
        throw new Error('Invalid user role');
    }
  }, [currentUser]);

  const processNotifications = useCallback((data) => {
    return data
      .map((notification) => {
        const title = notification.title?.toLowerCase() || '';

        let actionUrl = null;
        let type = 'system';

        if (title.includes('registration') || title.includes('approval')) {
          type = 'approval_required';
          if (currentUser.role === 'admin') {
            actionUrl = '/admin/pending-approvals';
          }
        } else if (title.includes('trip')) {
          type = 'trip_status';
          if (currentUser.role === 'company') {
            actionUrl = '/company/trips';
          } else if (currentUser.role === 'driver') {
            actionUrl = '/driver/trips';
          }
        } else if (title.includes('request')) {
          type = 'trip_request';
          if (currentUser.role === 'driver') {
            actionUrl = '/driver/trip-requests';
          } else if (currentUser.role === 'company') {
            actionUrl = '/company/trip-requests';
          }
        } else if (title.includes('account')) {
          type = 'account';
        }

        return {
          ...notification,
          type,
          read: notification.is_read,
          action_url: actionUrl
        };
      })
      .sort((a, b) => {
        if (a.read !== b.read) return a.read ? 1 : -1;
        return new Date(b.created_at) - new Date(a.created_at);
      });
  }, [currentUser]);

  const fetchNotifications = useCallback(async () => {
    if (!currentUser) return;

    try {
      setLoading(true);
      setError(null);

      const endpoint = getEndpoint();
      const response = await axios.get(endpoint, getConfig());

      const processed = processNotifications(response.data || []);
      setNotifications(processed);
    } catch (err) {
      console.error(err);
      setError('Failed to load notifications.');
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }, [currentUser, getConfig, getEndpoint, processNotifications]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleMarkAsRead = async (id) => {
    try {
      const endpoint = getEndpoint(`/${id}/read`);
      await axios.put(endpoint, {}, getConfig());

      setNotifications((prev) =>
        prev.map((n) =>
          n.id === id ? { ...n, read: true, is_read: true } : n
        )
      );

      window.dispatchEvent(new Event('notification-updated'));
    } catch (err) {
      console.error(err);
      setError('Failed to mark notification as read.');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      setMarkAllLoading(true);

      const endpoint =
        currentUser.role === 'admin'
          ? getEndpoint('/mark-all-read')
          : getEndpoint('/read-all');

      await axios.put(endpoint, {}, getConfig());

      setNotifications((prev) =>
        prev.map((n) => ({ ...n, read: true, is_read: true }))
      );

      window.dispatchEvent(new Event('notification-updated'));
    } catch (err) {
      console.error(err);
      setError('Failed to mark all notifications as read.');
    } finally {
      setMarkAllLoading(false);
    }
  };

  const getFormattedDate = (dateString) => {
    const date = new Date(dateString);
    if (isNaN(date)) return '';

    const diff = Math.floor((Date.now() - date) / (1000 * 60 * 60));

    if (diff < 24) {
      if (diff === 0) return 'Just now';
      if (diff === 1) return '1 hour ago';
      return `${diff} hours ago`;
    }

    return date.toLocaleDateString();
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>
          Notifications
          {unreadCount > 0 && (
            <Badge bg="danger" className="ms-2">
              {unreadCount} New
            </Badge>
          )}
        </h2>

        <div className="d-flex gap-2">
          <Button
            variant="outline-secondary"
            size="sm"
            onClick={() => setShowReadNotifications((prev) => !prev)}
          >
            {showReadNotifications ? 'Hide Read' : 'Show Read'}
          </Button>

          {unreadCount > 0 && (
            <Button
              variant="outline-primary"
              onClick={handleMarkAllAsRead}
              disabled={markAllLoading}
            >
              {markAllLoading ? 'Marking...' : 'Mark All as Read'}
            </Button>
          )}
        </div>
      </div>

      {error && (
        <Alert variant="danger">
          <FontAwesomeIcon icon={faTimes} className="me-2" />
          {error}
        </Alert>
      )}

      {loading ? (
        <div className="text-center my-5">Loading...</div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-5">
          <FontAwesomeIcon icon={faBell} size="3x" className="text-muted mb-3" />
          <h5>No Notifications</h5>
        </div>
      ) : (
        <Card>
          <Card.Body>
            <ListGroup variant="flush">
              {notifications
                .filter((n) => showReadNotifications || !n.read)
                .map((n) => (
                  <ListGroup.Item
                    key={n.id}
                    className={!n.read ? 'bg-light' : ''}
                  >
                    <div className="d-flex justify-content-between">
                      <div>
                        <h6>{n.title}</h6>
                        <p>{n.message}</p>
                        <small>{getFormattedDate(n.created_at)}</small>
                      </div>

                      <div className="d-flex gap-2">
                        {n.action_url && (
                          <Button
                            as={Link}
                            to={n.action_url}
                            size="sm"
                            variant="outline-primary"
                          >
                            <FontAwesomeIcon icon={faEye} />
                          </Button>
                        )}

                        {!n.read && (
                          <Button
                            size="sm"
                            variant="outline-success"
                            onClick={() => handleMarkAsRead(n.id)}
                          >
                            <FontAwesomeIcon icon={faCheck} />
                          </Button>
                        )}
                      </div>
                    </div>
                  </ListGroup.Item>
                ))}
            </ListGroup>
          </Card.Body>
        </Card>
      )}
    </div>
  );
};

export default Notifications;