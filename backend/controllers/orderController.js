const Order    = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const User     = require('../models/User');
const webpush  = require('web-push');
const logger   = require('../utils/logger');

// POST /api/orders  (customer)
const createOrder = async (req, res, next) => {
  try {
    const { items, notes } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Order must contain at least one item.' });
    }

    let total = 0;
    const enrichedItems = [];

    for (const item of items) {
      const menuItem = await MenuItem.findById(item.menuItem);
      if (!menuItem || !menuItem.available) {
        return res.status(400).json({ message: `Item not found or unavailable.` });
      }
      const subtotal = menuItem.price * item.quantity;
      total += subtotal;
      enrichedItems.push({
        menuItem:  menuItem._id,
        name:      menuItem.name,
        quantity:  item.quantity,
        unitPrice: menuItem.price,
      });
    }

    const order = await Order.create({
      customer: req.user._id,
      items:    enrichedItems,
     total: Number(total.toFixed(2)),
      notes:    notes || '',
    });

    logger.info(`Order created: ${order._id} by customer ${req.user._id}`);
    res.status(201).json({ message: 'Order placed successfully.', order });
  } catch (err) { next(err); }
};

// GET /api/orders  (staff)
const getAllOrders = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    const orders = await Order.find(filter)
      .populate('customer', 'name email')
      .sort({ createdAt: -1 });
    res.status(200).json({ orders });
  } catch (err) { next(err); }
};

// GET /api/orders/my  (customer)
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ customer: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ orders });
  } catch (err) { next(err); }
};

// GET /api/orders/:id
const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('customer', 'name email');
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    res.status(200).json({ order });
  } catch (err) { next(err); }
};

// PATCH /api/orders/:id  (staff)
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['received', 'preparing', 'ready', 'completed'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value.' });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('customer', 'name email');

    if (!order) return res.status(404).json({ message: 'Order not found.' });

    logger.info(`Order ${order._id} status updated to: ${status}`);

// ─────────────────────────────────────────────────────
    // DESIGN PATTERN: Observer Pattern
    // Order status change is the "event"
    // Push notification dispatch is the decoupled "side effect"
    // Architectural attribute addressed: MODIFIABILITY
    // Adding email/SMS notifications only requires one extra
    // call here — the status update logic never changes.
    // ─────────────────────────────────────────────────────
    if (status === 'ready') {
      const customer = await User.findById(order.customer._id);
      if (customer?.pushSubscription?.endpoint) {
        const payload = JSON.stringify({
          title: 'Smart Cafe – Order Ready!',
          body:  'Your order is ready for collection!',
          icon:  '/icon-192.png',
        });
        try {
          await webpush.sendNotification(customer.pushSubscription, payload);
          logger.info(`Push notification sent to: ${customer.email}`);
        } catch (pushErr) {
          logger.error(`Push notification failed: ${pushErr.message}`);
        }
      }
    }

    res.status(200).json({ message: `Order status updated to ${status}.`, order });
  } catch (err) { next(err); }
};

// DELETE /api/orders/:id  (staff)
const deleteOrder = async (req, res, next) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    logger.info(`Order deleted: ${req.params.id}`);
    res.status(200).json({ message: 'Order deleted.' });
  } catch (err) { next(err); }
};

module.exports = { createOrder, getAllOrders, getMyOrders, getOrderById, updateOrderStatus, deleteOrder };