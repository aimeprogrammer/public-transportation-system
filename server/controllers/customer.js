const Customer = require('../models/customer');
const Booking = require('../models/booking');
const Trip = require('../models/trip');
const PaymentMethod = require('../models/payment');
const ChatMessage = require('../models/chat');
const Notification = require('../models/notification');

// Profile
exports.getProfile = async (req, res) => {
  try {
    const customer = await Customer.findByUserId(req.user.id);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    res.json(customer);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const success = await Customer.updateProfile(req.user.id, req.body);
    if (!success) return res.status(400).json({ message: 'Failed to update profile' });
    res.json({ message: 'Profile updated successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Dashboard
exports.getDashboardStats = async (req, res) => {
  try {
    const customer = await Customer.findByUserId(req.user.id);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    
    const bookings = await Booking.getByCustomerId(customer.id);
    const completedTrips = bookings.filter(b => b.booking_status === 'completed').length;
    const activeTrips = bookings.filter(b => ['pending', 'confirmed', 'assigned', 'in_progress'].includes(b.booking_status)).length;
    
    res.json({
      totalBookings: bookings.length,
      completedTrips,
      activeTrips
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Browse trips
exports.browseTrips = async (req, res) => {
  try {
    const trips = await Trip.getAvailable();
    res.json(trips);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getTripDetail = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.tripId);
    if (!trip) return res.status(404).json({ message: 'Trip not found' });
    res.json(trip);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Bookings
exports.createBooking = async (req, res) => {
  try {
    const customer = await Customer.findByUserId(req.user.id);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    
    const bookingId = await Booking.create({
      customer_id: customer.id,
      ...req.body
    });
    res.status(201).json({ id: bookingId, message: 'Booking created' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getBookings = async (req, res) => {
  try {
    const customer = await Customer.findByUserId(req.user.id);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    
    const bookings = await Booking.getByCustomerId(customer.id);
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.bookingId);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.cancelBooking = async (req, res) => {
  try {
    const success = await Booking.updateStatus(req.params.bookingId, 'cancelled');
    if (!success) return res.status(400).json({ message: 'Failed to cancel booking' });
    res.json({ message: 'Booking cancelled' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.rateTrip = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const success = await Booking.updateStatus(req.params.bookingId, 'completed');
    if (!success) return res.status(400).json({ message: 'Failed to rate trip' });
    res.json({ message: 'Rating submitted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Payment methods
exports.getPaymentMethods = async (req, res) => {
  try {
    const customer = await Customer.findByUserId(req.user.id);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    
    const methods = await PaymentMethod.getByCustomerId(customer.id);
    res.json(methods);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.addPaymentMethod = async (req, res) => {
  try {
    const customer = await Customer.findByUserId(req.user.id);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    
    const id = await PaymentMethod.create({
      customer_id: customer.id,
      ...req.body
    });
    res.status(201).json({ id, message: 'Payment method added' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deletePaymentMethod = async (req, res) => {
  try {
    const success = await PaymentMethod.delete(req.params.id);
    if (!success) return res.status(400).json({ message: 'Failed to delete payment method' });
    res.json({ message: 'Payment method deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.setDefaultPaymentMethod = async (req, res) => {
  try {
    const success = await PaymentMethod.setDefault(req.params.id);
    if (!success) return res.status(400).json({ message: 'Failed to set default' });
    res.json({ message: 'Default payment method updated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Chat
exports.getChatMessages = async (req, res) => {
  try {
    const messages = await ChatMessage.getByBookingId(req.params.bookingId);
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.sendChatMessage = async (req, res) => {
  try {
    const customer = await Customer.findByUserId(req.user.id);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    
    const id = await ChatMessage.create({
      booking_id: req.params.bookingId,
      sender_id: customer.id,
      sender_type: 'customer',
      message: req.body.message
    });
    res.status(201).json({ id, message: 'Message sent' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Notifications
exports.getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.getByUserId(req.user.id);
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getUnreadNotificationsCount = async (req, res) => {
  try {
    const count = await Notification.getUnreadCount(req.user.id);
    res.json({ unreadCount: count });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.markNotificationAsRead = async (req, res) => {
  try {
    const success = await Notification.markAsRead(req.params.id);
    if (!success) return res.status(400).json({ message: 'Failed to mark notification as read' });
    res.json({ message: 'Notification marked as read' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.markAllNotificationsAsRead = async (req, res) => {
  try {
    const success = await Notification.markAllAsRead(req.user.id);
    if (!success) return res.status(400).json({ message: 'Failed to mark all notifications as read' });
    res.json({ message: 'All notifications marked as read' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
