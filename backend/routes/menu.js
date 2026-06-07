const express = require('express');
const router  = express.Router();
const { getAllItems, getItemById, createItem, updateItem, deleteItem } = require('../controllers/menuController');
const { verifyToken, staffOnly } = require('../middleware/auth');

router.get('/',      getAllItems);
router.get('/:id',   getItemById);
router.post('/',     verifyToken, staffOnly, createItem);
router.put('/:id',   verifyToken, staffOnly, updateItem);
router.delete('/:id',verifyToken, staffOnly, deleteItem);

module.exports = router;
