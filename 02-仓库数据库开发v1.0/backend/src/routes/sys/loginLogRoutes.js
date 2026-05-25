const express = require('express');
const router = express.Router();
const { getLoginLogs } = require('../../controllers/sys/loginLogController');
const authMiddleware = require('../../middleware/auth');
const permissionMiddleware = require('../../middleware/permission');

router.use(authMiddleware);

router.get('/', permissionMiddleware('log:view'), getLoginLogs);

module.exports = router;