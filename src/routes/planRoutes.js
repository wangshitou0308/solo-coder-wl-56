const express = require('express');
const router = express.Router();
const {
  createPlan,
  getPlans,
  getPlanById,
  updatePlan,
  deletePlan,
  generateQuarterlyPlan,
  generateMonthlyPlan,
  addBuildingToPlan,
  removeBuildingFromPlan,
} = require('../controllers/planController');
const auth = require('../middleware/auth');
const { requireExpertOrAdmin, requireAdmin } = require('../middleware/roleAuth');

router.use(auth);

router.get('/', getPlans);
router.get('/:id', getPlanById);
router.post('/', requireExpertOrAdmin, createPlan);
router.put('/:id', requireExpertOrAdmin, updatePlan);
router.delete('/:id', requireAdmin, deletePlan);

router.post('/generate/quarterly', requireExpertOrAdmin, generateQuarterlyPlan);
router.post('/generate/monthly', requireExpertOrAdmin, generateMonthlyPlan);

router.post('/:planId/buildings', requireExpertOrAdmin, addBuildingToPlan);
router.delete('/:planId/buildings/:buildingId', requireExpertOrAdmin, removeBuildingFromPlan);

module.exports = router;
