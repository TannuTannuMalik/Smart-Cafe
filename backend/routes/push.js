const express = require('express');
const router  = express.Router();
const { getVapidKey, subscribe, notify } = require('../controllers/pushController');
const { verifyToken, staffOnly } = require('../middleware/auth');

router.get('/vapid-public-key', getVapidKey);
router.post('/subscribe',       verifyToken, subscribe);
router.post('/notify',          verifyToken, staffOnly, notify);

module.exports = router;
