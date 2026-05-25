const express = require('express');
const router = express.Router();
const { getLogs } = require('../../controllers/sys/logController');
const authMiddleware = require('../../middleware/auth');
const permissionMiddleware = require('../../middleware/permission');

router.use(authMiddleware);

router.get('/', permissionMiddleware('log:view'), getLogs);

module.exports = router;