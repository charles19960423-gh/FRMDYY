const express = require('express');
const router = express.Router();
const {
  getExchangeItems,
  getExchangeItemById,
  createExchangeItem,
  updateExchangeItem,
  deleteExchangeItem
} = require('../../controllers/exchange/itemController');
const authMiddleware = require('../../middleware/auth');
const permissionMiddleware = require('../../middleware/permission');

router.use(authMiddleware);

router.get('/:activityId', permissionMiddleware('exchange:view'), getExchangeItems);
router.get('/item/:id', permissionMiddleware('exchange:view'), getExchangeItemById);
router.post('/', permissionMiddleware(['exchange:add', 'exchange:edit']), createExchangeItem);
router.put('/:id', permissionMiddleware(['exchange:add', 'exchange:edit']), updateExchangeItem);
router.delete('/:id', permissionMiddleware('exchange:delete'), deleteExchangeItem);

module.exports = router;