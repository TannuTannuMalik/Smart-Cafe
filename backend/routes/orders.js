const express = require('express');
const router  = express.Router();
const { createOrder, getAllOrders, getMyOrders, getOrderById, updateOrderStatus, deleteOrder } = require('../controllers/orderController');
const { verifyToken, staffOnly } = require('../middleware/auth');

router.post('/',        verifyToken, createOrder);
router.get('/',         verifyToken, staffOnly, getAllOrders);
router.get('/my',       verifyToken, getMyOrders);
router.get('/:id',      verifyToken, getOrderById);
router.patch('/:id',    verifyToken, staffOnly, updateOrderStatus);
router.delete('/:id',   verifyToken, staffOnly, deleteOrder);

module.exports = router;
