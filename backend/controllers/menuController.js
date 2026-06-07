const MenuItem = require('../models/MenuItem');
const logger   = require('../utils/logger');

// GET /api/menu
const getAllItems = async (req, res, next) => {
  try {
    const { category } = req.query;
    const filter = category ? { category, available: true } : {};
    const items = await MenuItem.find(filter).sort({ category: 1, name: 1 });
    res.status(200).json({ items });
  } catch (err) { next(err); }
};

// GET /api/menu/:id
const getItemById = async (req, res, next) => {
  try {
    const item = await MenuItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Menu item not found.' });
    res.status(200).json({ item });
  } catch (err) { next(err); }
};

// POST /api/menu  (staff only)
const createItem = async (req, res, next) => {
  try {
    const { name, description, price, category, available, imageUrl } = req.body;
    const item = await MenuItem.create({ name, description, price, category, available, imageUrl });
    logger.info(`Menu item created: ${name} by staff ${req.user._id}`);
    res.status(201).json({ message: 'Menu item created.', item });
  } catch (err) { next(err); }
};

// PUT /api/menu/:id  (staff only)
const updateItem = async (req, res, next) => {
  try {
    const item = await MenuItem.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!item) return res.status(404).json({ message: 'Menu item not found.' });
    logger.info(`Menu item updated: ${item.name}`);
    res.status(200).json({ message: 'Menu item updated.', item });
  } catch (err) { next(err); }
};

// DELETE /api/menu/:id  (staff only)
const deleteItem = async (req, res, next) => {
  try {
    const item = await MenuItem.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: 'Menu item not found.' });
    logger.info(`Menu item deleted: ${item.name}`);
    res.status(200).json({ message: 'Menu item deleted.' });
  } catch (err) { next(err); }
};

module.exports = { getAllItems, getItemById, createItem, updateItem, deleteItem };
