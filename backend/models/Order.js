const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  menuItem:  { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem', required: true },
  name:      { type: String, required: true },
  quantity:  { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true },
});

const orderSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  items: {
    type: [orderItemSchema],
    validate: [(arr) => arr.length > 0, 'Order must contain at least one item'],
  },
  status: {
    type: String,
    enum: ['received', 'preparing', 'ready', 'completed'],
    default: 'received',
  },
  total: {
    type: Number,
    required: true,
    min: 0,
  },
  notes: {
    type: String,
    maxlength: 300,
    default: '',
  },
}, { timestamps: true });

// Virtual for formatted total
orderSchema.virtual('formattedTotal').get(function () {
  return `$${this.total.toFixed(2)}`;
});

module.exports = mongoose.model('Order', orderSchema);
