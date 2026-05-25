const express = require('express');
const router = express.Router();
const {
  getActivities,
  getPublicActivities,
  getActivityById,
  getPublicActivityById,
  createActivity,
  updateActivity,
  deleteActivity,
  publishActivity,
  unpublishActivity
} = require('../../controllers/exchange/activityController');
const {
  getInventoryList,
  assignToActivity,
  unassignFromActivity,
  removeFromInventory
} = require('../../controllers/exchange/inventoryController');
const authMiddleware = require('../../middleware/auth');
const permissionMiddleware = require('../../middleware/permission');

router.get('/public/list', getPublicActivities);
router.get('/public/:id', getPublicActivityById);

router.use(authMiddleware);

router.get('/', permissionMiddleware('exchange:view'), getActivities);
router.get('/inventory', permissionMiddleware('exchange:view'), getInventoryList);
router.get('/:id', permissionMiddleware('exchange:view'), getActivityById);
router.post('/', permissionMiddleware(['exchange:add', 'exchange:edit']), createActivity);
router.put('/:id', permissionMiddleware(['exchange:add', 'exchange:edit']), updateActivity);
router.delete('/:id', permissionMiddleware('exchange:delete'), deleteActivity);
router.put('/:id/publish', permissionMiddleware(['exchange:add', 'exchange:edit']), publishActivity);
router.put('/:id/unpublish', permissionMiddleware(['exchange:add', 'exchange:edit']), unpublishActivity);
router.post('/:activityId/add-items', permissionMiddleware(['exchange:add', 'exchange:edit']), assignToActivity);
router.put('/inventory/:inventoryId', permissionMiddleware(['exchange:add', 'exchange:edit']), unassignFromActivity);
router.delete('/inventory/:id', permissionMiddleware(['exchange:add', 'exchange:edit']), removeFromInventory);

module.exports = router;