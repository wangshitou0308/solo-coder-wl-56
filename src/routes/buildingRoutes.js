const express = require('express');
const router = express.Router();
const {
  createBuilding,
  getBuildings,
  getBuildingById,
  updateBuilding,
  deleteBuilding,
  getBuildingStats,
} = require('../controllers/buildingController');
const { buildingValidation } = require('../validations');
const { validate } = require('../middleware/validate');
const auth = require('../middleware/auth');
const { requireAdmin, requireExpertOrAdmin } = require('../middleware/roleAuth');

router.use(auth);

router.get('/', getBuildings);
router.get('/stats', getBuildingStats);
router.get('/:id', getBuildingById);
router.post('/', requireExpertOrAdmin, buildingValidation, validate, createBuilding);
router.put('/:id', requireExpertOrAdmin, updateBuilding);
router.delete('/:id', requireAdmin, deleteBuilding);

module.exports = router;
