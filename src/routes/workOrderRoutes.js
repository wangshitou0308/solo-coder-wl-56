const express = require('express');
const router = express.Router();
const {
  createWorkOrder,
  getWorkOrders,
  getWorkOrderById,
  updateWorkOrder,
  deleteWorkOrder,
  executeWorkOrder,
  reviewWorkOrder,
  assignWorkOrder,
  getWorkOrderStats,
} = require('../controllers/workOrderController');
const { workOrderValidation } = require('../validations');
const { validate } = require('../middleware/validate');
const auth = require('../middleware/auth');
const { requireExpertOrAdmin, requireAdmin } = require('../middleware/roleAuth');

router.use(auth);

router.get('/', getWorkOrders);
router.get('/stats', getWorkOrderStats);
router.get('/:id', getWorkOrderById);
router.post('/', workOrderValidation, validate, createWorkOrder);
router.put('/:id', requireExpertOrAdmin, updateWorkOrder);
router.delete('/:id', requireAdmin, deleteWorkOrder);
router.post('/:id/assign', requireExpertOrAdmin, assignWorkOrder);
router.post('/:id/execute', executeWorkOrder);
router.post('/:id/review', requireExpertOrAdmin, reviewWorkOrder);

module.exports = router;
