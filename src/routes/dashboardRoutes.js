const express = require('express');
const router = express.Router();
const {
  getDashboardOverview,
  getHarmRateByDistrict,
  getPesticideStats,
  getAnnualTrend,
  getHighRiskBuildings,
  getSeasonalStats,
  getStructureTypeStats,
} = require('../controllers/dashboardController');
const auth = require('../middleware/auth');

router.use(auth);

router.get('/overview', getDashboardOverview);
router.get('/harm-rate/district', getHarmRateByDistrict);
router.get('/pesticide', getPesticideStats);
router.get('/annual-trend', getAnnualTrend);
router.get('/high-risk-buildings', getHighRiskBuildings);
router.get('/seasonal', getSeasonalStats);
router.get('/structure-type', getStructureTypeStats);

module.exports = router;
