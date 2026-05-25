const express = require('express');
const router = express.Router();
const {
  exportItems,
  exportActivities,
  exportExchangeItems,
  exportPlans,
  exportLogs,
  exportTasks,
  exportSpaces
} = require('../../controllers/export/exportController');
const authMiddleware = require('../../middleware/auth');
const permissionMiddleware = require('../../middleware/permission');

router.use(authMiddleware);

router.get('/items', permissionMiddleware('export'), exportItems);
router.get('/activities', permissionMiddleware('export'), exportActivities);
router.get('/exchange-items/:activityId', permissionMiddleware('export'), exportExchangeItems);
router.get('/plans', permissionMiddleware('export'), exportPlans);
router.get('/logs', permissionMiddleware('log:view'), exportLogs);
router.get('/tasks', permissionMiddleware('export'), exportTasks);
router.get('/spaces', permissionMiddleware('export'), exportSpaces);

module.exports = router;