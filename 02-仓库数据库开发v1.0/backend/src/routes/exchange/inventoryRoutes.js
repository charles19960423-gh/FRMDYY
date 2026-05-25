const express = require('express');
const router = express.Router();
const { auth } = require('../../middleware/auth');
const {
  getInventoryList,
  assignToActivity,
  unassignFromActivity,
  removeFromInventory
} = require('../../controllers/exchange/inventoryController');

router.get('/inventory', auth, getInventoryList);
router.post('/:activityId/add-items', auth, assignToActivity);
router.put('/inventory/:inventoryId', auth, unassignFromActivity);
router.delete('/inventory/:id', auth, removeFromInventory);

module.exports = router;
