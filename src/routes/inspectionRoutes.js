const express = require('express');
const router = express.Router();
const {
  createInspection,
  getInspections,
  getInspectionById,
  updateInspection,
  deleteInspection,
  getInspectionByBuilding,
} = require('../controllers/inspectionController');
const { inspectionValidation } = require('../validations');
const { validate } = require('../middleware/validate');
const auth = require('../middleware/auth');
const { requireExpertOrAdmin } = require('../middleware/roleAuth');

router.use(auth);

router.get('/', getInspections);
router.get('/:id', getInspectionById);
router.get('/building/:buildingId', getInspectionByBuilding);
router.post('/', inspectionValidation, validate, createInspection);
router.put('/:id', requireExpertOrAdmin, updateInspection);
router.delete('/:id', requireExpertOrAdmin, deleteInspection);

module.exports = router;
