const express = require('express');
const router = express.Router();
const {
  getPlans,
  getPublicPlans,
  getPlanById,
  getPublicPlanById,
  createPlan,
  updatePlan,
  deletePlan,
  toggleTop
} = require('../../controllers/plan/planController');
const authMiddleware = require('../../middleware/auth');
const permissionMiddleware = require('../../middleware/permission');

router.get('/public/list', getPublicPlans);
router.get('/public/:id', getPublicPlanById);

router.use(authMiddleware);

router.get('/', permissionMiddleware('plan:view'), getPlans);
router.get('/:id', permissionMiddleware('plan:view'), getPlanById);
router.post('/', permissionMiddleware(['plan:add', 'plan:edit']), createPlan);
router.put('/:id', permissionMiddleware(['plan:add', 'plan:edit']), updatePlan);
router.delete('/:id', permissionMiddleware('plan:delete'), deletePlan);
router.put('/:id/top', permissionMiddleware(['plan:add', 'plan:edit']), toggleTop);

module.exports = router;