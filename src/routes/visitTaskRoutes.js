const express = require('express');
const router = express.Router();
const {
  createVisitTask,
  getVisitTasks,
  getVisitTaskById,
  updateVisitTask,
  deleteVisitTask,
  completeVisitTask,
  getMyVisitTasks,
  getVisitTaskStats,
} = require('../controllers/visitTaskController');
const auth = require('../middleware/auth');
const { requireExpertOrAdmin, requireAdmin } = require('../middleware/roleAuth');

router.use(auth);

router.get('/', getVisitTasks);
router.get('/stats', getVisitTaskStats);
router.get('/mine', getMyVisitTasks);
router.get('/:id', getVisitTaskById);
router.post('/', requireExpertOrAdmin, createVisitTask);
router.put('/:id', requireExpertOrAdmin, updateVisitTask);
router.delete('/:id', requireAdmin, deleteVisitTask);
router.post('/:id/complete', completeVisitTask);

module.exports = router;
