const express = require('express');
const router = express.Router();
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });
const {
  getTasksByMonth,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  toggleComplete,
  clearAllYearTasks,
  batchImportTasks
} = require('../../controllers/calendar/calendarController');
const authMiddleware = require('../../middleware/auth');
const permissionMiddleware = require('../../middleware/permission');

router.use(authMiddleware);

router.get('/', permissionMiddleware('calendar:view'), getTasksByMonth);
router.delete('/clear-all', permissionMiddleware('calendar:delete'), clearAllYearTasks);
router.get('/:id', permissionMiddleware('calendar:view'), getTaskById);
router.post('/', permissionMiddleware(['calendar:add', 'calendar:edit']), createTask);
router.put('/:id', permissionMiddleware(['calendar:add', 'calendar:edit']), updateTask);
router.delete('/:id', permissionMiddleware('calendar:delete'), deleteTask);
router.put('/:id/complete', permissionMiddleware('calendar:view'), toggleComplete);
router.post('/batch-import', permissionMiddleware('calendar:add'), upload.single('file'), batchImportTasks);

module.exports = router;