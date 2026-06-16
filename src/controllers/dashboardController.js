const Building = require('../models/Building');
const Inspection = require('../models/Inspection');
const WorkOrder = require('../models/WorkOrder');
const VisitTask = require('../models/VisitTask');
const InspectionPlan = require('../models/InspectionPlan');

const getDashboardOverview = async (req, res) => {
  try {
    const totalBuildings = await Building.countDocuments({ isActive: true });
    const totalInspections = await Inspection.countDocuments();
    const totalWorkOrders = await WorkOrder.countDocuments();
    const totalVisitTasks = await VisitTask.countDocuments();

    const pendingWorkOrders = await WorkOrder.countDocuments({
      status: { $in: ['pending', 'in_progress'] },
    });

    const pendingVisitTasks = await VisitTask.countDocuments({ status: 'pending' });

    const overdueVisitTasks = await VisitTask.countDocuments({
      status: 'pending',
      scheduledDate: { $lt: new Date() },
    });

    const highRiskBuildings = await Building.countDocuments({
      isActive: true,
      lastHarmLevel: { $in: ['中度', '重度'] },
    });

    const thisMonth = new Date();
    thisMonth.setDate(1);
    thisMonth.setHours(0, 0, 0, 0);

    const monthInspections = await Inspection.countDocuments({
      inspectionDate: { $gte: thisMonth },
    });

    const monthWorkOrders = await WorkOrder.countDocuments({
      createdAt: { $gte: thisMonth },
    });

    res.status(200).json({
      success: true,
      data: {
        totalBuildings,
        totalInspections,
        totalWorkOrders,
        totalVisitTasks,
        pendingWorkOrders,
        pendingVisitTasks,
        overdueVisitTasks,
        highRiskBuildings,
        monthInspections,
        monthWorkOrders,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取概览数据失败',
      error: error.message,
    });
  }
};

const getHarmRateByDistrict = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const matchQuery = {};
    if (startDate || endDate) {
      matchQuery.inspectionDate = {};
      if (startDate) matchQuery.inspectionDate.$gte = new Date(startDate);
      if (endDate) matchQuery.inspectionDate.$lte = new Date(endDate);
    }

    const inspectionsByBuilding = await Inspection.aggregate([
      ...(Object.keys(matchQuery).length > 0 ? [{ $match: matchQuery }] : []),
      { $sort: { inspectionDate: -1 } },
      {
        $group: {
          _id: '$buildingId',
          latestHarmLevel: { $first: '$overallHarmLevel' },
          latestDate: { $first: '$inspectionDate' },
        },
      },
    ]);

    const buildingIds = inspectionsByBuilding.map(i => i._id);
    const buildings = await Building.find({ _id: { $in: buildingIds } }, 'district name');

    const buildingMap = {};
    buildings.forEach(b => {
      buildingMap[b._id.toString()] = b;
    });

    const districtStats = {};

    inspectionsByBuilding.forEach(inspection => {
      const building = buildingMap[inspection._id.toString()];
      if (!building) return;

      const district = building.district || '未知';
      if (!districtStats[district]) {
        districtStats[district] = {
          total: 0,
          hasHarm: 0,
          mild: 0,
          moderate: 0,
          severe: 0,
          harmRate: 0,
        };
      }

      districtStats[district].total++;
      const harmLevel = inspection.latestHarmLevel;

      if (harmLevel === '轻度') {
        districtStats[district].hasHarm++;
        districtStats[district].mild++;
      } else if (harmLevel === '中度') {
        districtStats[district].hasHarm++;
        districtStats[district].moderate++;
      } else if (harmLevel === '重度') {
        districtStats[district].hasHarm++;
        districtStats[district].severe++;
      }
    });

    const allDistricts = await Building.distinct('district', { isActive: true });
    allDistricts.forEach(district => {
      if (!districtStats[district]) {
        districtStats[district] = {
          total: 0,
          hasHarm: 0,
          mild: 0,
          moderate: 0,
          severe: 0,
          harmRate: 0,
        };
      }
    });

    const result = Object.entries(districtStats).map(([district, stats]) => ({
      district,
      ...stats,
      harmRate: stats.total > 0 ? (stats.hasHarm / stats.total * 100).toFixed(2) : 0,
    }));

    result.sort((a, b) => b.harmRate - a.harmRate);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取区域蚁害发生率失败',
      error: error.message,
    });
  }
};

const getPesticideStats = async (req, res) => {
  try {
    const { startDate, endDate, groupBy = 'method' } = req.query;

    const matchQuery = {
      status: { $in: ['completed', 'reviewed'] },
    };

    if (startDate || endDate) {
      matchQuery.actualDate = {};
      if (startDate) matchQuery.actualDate.$gte = new Date(startDate);
      if (endDate) matchQuery.actualDate.$lte = new Date(endDate);
    }

    const workOrders = await WorkOrder.find(matchQuery);

    let stats = {};
    let totalDosage = 0;
    let totalCount = 0;

    workOrders.forEach(wo => {
      totalCount++;
      if (wo.pesticideDosage) {
        totalDosage += wo.pesticideDosage;
      }

      if (groupBy === 'method' && wo.pesticideMethod) {
        if (!stats[wo.pesticideMethod]) {
          stats[wo.pesticideMethod] = { count: 0, dosage: 0 };
        }
        stats[wo.pesticideMethod].count++;
        if (wo.pesticideDosage) {
          stats[wo.pesticideMethod].dosage += wo.pesticideDosage;
        }
      } else if (groupBy === 'type' && wo.pesticideType) {
        if (!stats[wo.pesticideType]) {
          stats[wo.pesticideType] = { count: 0, dosage: 0 };
        }
        stats[wo.pesticideType].count++;
        if (wo.pesticideDosage) {
          stats[wo.pesticideType].dosage += wo.pesticideDosage;
        }
      }
    });

    const result = Object.entries(stats).map(([name, data]) => ({
      name,
      ...data,
    }));

    res.status(200).json({
      success: true,
      data: {
        totalCount,
        totalDosage,
        details: result,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取用药统计失败',
      error: error.message,
    });
  }
};

const getAnnualTrend = async (req, res) => {
  try {
    const { year = new Date().getFullYear() } = req.query;

    const startOfYear = new Date(parseInt(year), 0, 1);
    const endOfYear = new Date(parseInt(year), 11, 31, 23, 59, 59, 999);

    const monthlyInspections = await Inspection.aggregate([
      {
        $match: {
          inspectionDate: {
            $gte: startOfYear,
            $lte: endOfYear,
          },
        },
      },
      {
        $group: {
          _id: { $month: '$inspectionDate' },
          count: { $sum: 1 },
          hasHarm: {
            $sum: {
              $cond: [
                { $in: ['$overallHarmLevel', ['轻度', '中度', '重度']] },
                1,
                0,
              ],
            },
          },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const monthlyWorkOrders = await WorkOrder.aggregate([
      {
        $match: {
          createdAt: {
            $gte: startOfYear,
            $lte: endOfYear,
          },
        },
      },
      {
        $group: {
          _id: { $month: '$createdAt' },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const result = [];
    for (let i = 1; i <= 12; i++) {
      const inspection = monthlyInspections.find(m => m._id === i);
      const workOrder = monthlyWorkOrders.find(m => m._id === i);

      result.push({
        month: i,
        inspections: inspection ? inspection.count : 0,
        hasHarm: inspection ? inspection.hasHarm : 0,
        workOrders: workOrder ? workOrder.count : 0,
      });
    }

    res.status(200).json({
      success: true,
      data: {
        year: parseInt(year),
        monthly: result,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取年度趋势失败',
      error: error.message,
    });
  }
};

const getHighRiskBuildings = async (req, res) => {
  try {
    const { limit = 20, sortBy = 'lastInspectionDate' } = req.query;

    const query = {
      isActive: true,
      $or: [
        { lastHarmLevel: { $in: ['中度', '重度'] } },
        { inspectionCycle: 'monthly' },
      ],
    };

    let sortOption = { lastInspectionDate: -1 };
    if (sortBy === 'harmLevel') {
      sortOption = { lastHarmLevel: -1, lastInspectionDate: -1 };
    }

    const buildings = await Building.find(query)
      .sort(sortOption)
      .limit(parseInt(limit))
      .select('name address district structureType protectionLevel lastHarmLevel lastInspectionDate inspectionCycle area');

    const buildingIds = buildings.map(b => b._id);

    const latestInspections = await Inspection.aggregate([
      { $match: { buildingId: { $in: buildingIds } } },
      { $sort: { inspectionDate: -1 } },
      {
        $group: {
          _id: '$buildingId',
          latestInspection: { $first: '$$ROOT' },
        },
      },
    ]);

    const inspectionMap = {};
    latestInspections.forEach(li => {
      inspectionMap[li._id.toString()] = li.latestInspection;
    });

    const result = buildings.map(building => ({
      ...building.toObject(),
      latestInspection: inspectionMap[building._id.toString()] || null,
    }));

    res.status(200).json({
      success: true,
      data: {
        buildings: result,
        total: result.length,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取高危建筑列表失败',
      error: error.message,
    });
  }
};

const getSeasonalStats = async (req, res) => {
  try {
    const { year = new Date().getFullYear() } = req.query;

    const quarters = [
      { q: 1, months: [1, 2, 3] },
      { q: 2, months: [4, 5, 6] },
      { q: 3, months: [7, 8, 9] },
      { q: 4, months: [10, 11, 12] },
    ];

    const startOfYear = new Date(parseInt(year), 0, 1);
    const endOfYear = new Date(parseInt(year), 11, 31, 23, 59, 59, 999);

    const inspections = await Inspection.find({
      inspectionDate: {
        $gte: startOfYear,
        $lte: endOfYear,
      },
    });

    const result = quarters.map(({ q, months }) => {
      const quarterInspections = inspections.filter(i => {
        const m = i.inspectionDate.getMonth() + 1;
        return months.includes(m);
      });

      const hasHarm = quarterInspections.filter(i =>
        ['轻度', '中度', '重度'].includes(i.overallHarmLevel)
      ).length;

      const moderateSevere = quarterInspections.filter(i =>
        ['中度', '重度'].includes(i.overallHarmLevel)
      ).length;

      return {
        quarter: q,
        totalInspections: quarterInspections.length,
        hasHarm,
        moderateSevere,
        harmRate: quarterInspections.length > 0
          ? (hasHarm / quarterInspections.length * 100).toFixed(2)
          : 0,
      };
    });

    res.status(200).json({
      success: true,
      data: {
        year: parseInt(year),
        quarters: result,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取季度统计失败',
      error: error.message,
    });
  }
};

const getStructureTypeStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const buildings = await Building.find({ isActive: true }).select('structureType name');
    const buildingMap = {};
    buildings.forEach(b => {
      buildingMap[b._id.toString()] = b;
    });

    const matchQuery = {};
    if (startDate || endDate) {
      matchQuery.inspectionDate = {};
      if (startDate) matchQuery.inspectionDate.$gte = new Date(startDate);
      if (endDate) matchQuery.inspectionDate.$lte = new Date(endDate);
    }

    const latestInspections = await Inspection.aggregate([
      ...(Object.keys(matchQuery).length > 0 ? [{ $match: matchQuery }] : []),
      { $sort: { inspectionDate: -1 } },
      {
        $group: {
          _id: '$buildingId',
          latestHarmLevel: { $first: '$overallHarmLevel' },
        },
      },
    ]);

    const stats = {};
    const structureTypes = ['砖木', '木构', '砖混'];

    structureTypes.forEach(type => {
      stats[type] = {
        total: 0,
        hasHarm: 0,
        mild: 0,
        moderate: 0,
        severe: 0,
      };
    });

    buildings.forEach(building => {
      const type = building.structureType;
      if (!stats[type]) {
        stats[type] = {
          total: 0,
          hasHarm: 0,
          mild: 0,
          moderate: 0,
          severe: 0,
        };
      }
      stats[type].total++;

      const inspection = latestInspections.find(
        i => i._id.toString() === building._id.toString()
      );

      if (inspection) {
        const harmLevel = inspection.latestHarmLevel;
        if (harmLevel === '轻度') {
          stats[type].hasHarm++;
          stats[type].mild++;
        } else if (harmLevel === '中度') {
          stats[type].hasHarm++;
          stats[type].moderate++;
        } else if (harmLevel === '重度') {
          stats[type].hasHarm++;
          stats[type].severe++;
        }
      }
    });

    const result = Object.entries(stats).map(([structureType, data]) => ({
      structureType,
      ...data,
      harmRate: data.total > 0 ? (data.hasHarm / data.total * 100).toFixed(2) : 0,
    }));

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取建筑结构类型统计失败',
      error: error.message,
    });
  }
};

module.exports = {
  getDashboardOverview,
  getHarmRateByDistrict,
  getPesticideStats,
  getAnnualTrend,
  getHighRiskBuildings,
  getSeasonalStats,
  getStructureTypeStats,
};
