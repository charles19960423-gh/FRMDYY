const express = require('express');
const router = express.Router();
const { login, logout, getCurrentUser } = require('../../controllers/sys/authController');
const authMiddleware = require('../../middleware/auth');

router.post('/login', login);
router.post('/logout', authMiddleware, logout);
router.get('/info', authMiddleware, getCurrentUser);

module.exports = router;