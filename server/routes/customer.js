const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customer');
const { auth, checkRole } = require('../middleware/auth');

// Apply authentication middleware to all routes
router.use(auth);
router.use(checkRole(['customer']));

// Profile
router.get('/profile', customerController.getProfile);
router.put('/profile', customerController.updateProfile);

// Dashboard
router.get('/dashboard-stats', customerController.getDashboardStats);

// Browse trips (available for booking)
router.get('/trips', customerController.browseTrips);
router.get('/trips/:tripId', customerController.getTripDetail);

// Bookings
router.post('/bookings', customerController.createBooking);
router.get('/bookings', customerController.getBookings);
router.get('/bookings/:bookingId', customerController.getBookingById);
router.put('/bookings/:bookingId/cancel', customerController.cancelBooking);
router.post('/bookings/:bookingId/rate', customerController.rateTrip);

// Payment methods
router.get('/payment-methods', customerController.getPaymentMethods);
router.post('/payment-methods', customerController.addPaymentMethod);
router.delete('/payment-methods/:id', customerController.deletePaymentMethod);
router.put('/payment-methods/:id/default', customerController.setDefaultPaymentMethod);

// Chat
router.get('/bookings/:bookingId/chat', customerController.getChatMessages);
router.post('/bookings/:bookingId/chat', customerController.sendChatMessage);

// Notifications
router.get('/notifications', customerController.getNotifications);
router.get('/notifications/unread-count', customerController.getUnreadNotificationsCount);
router.put('/notifications/:id/read', customerController.markNotificationAsRead);
router.put('/notifications/read-all', customerController.markAllNotificationsAsRead);

module.exports = router;

