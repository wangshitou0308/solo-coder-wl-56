const Inspection = require('../models/Inspection');
const Building = require('../models/Building');
const InspectionPlan = require('../models/InspectionPlan');
const { HARM_LEVELS, PLAN_STATUS } = require('../constants');

const createInspection = async (req, res) => {
  try {
    const inspectionData = {
      ...req.body,
      inspectorId: req.user._id,
    };

    const inspection = await Inspection.create(inspectionData);

    const building = await Building.findById(inspection.buildingId);
    if (building) {
      building.lastInspectionDate = inspection.inspectionDate;
      building.lastHarmLevel = inspection.overallHarmLevel;
      
      if (inspection.overallHarmLevel === '中度' || inspection.overallHarmLevel === '重度') {
        building.inspectionCycle = 'monthly';
      }
      
      await building.save();
    }

    if (inspection.planId) {
      const plan = await InspectionPlan.findById(inspection.planId);
      if (plan) {
        const buildingIndex = plan.buildings.findIndex(
          b => b.buildingId.toString() === inspection.buildingId.toString()
        );
        if (buildingIndex !== -1) {
          plan.buildings[buildingIndex].status = PLAN_STATUS.COMPLETED;
          plan.buildings[buildingIndex].actualDate = inspection.inspectionDate;
          plan.buildings[buildingIndex].inspectionId = inspection._id;
          plan.completedCount = plan.buildings.filter(b => b.status === PLAN_STATUS.COMPLETED).length;
          
          if (plan.completedCount === plan.totalBuildings) {
            plan.status = PLAN_STATUS.COMPLETED;
          } else if (plan.completedCount > 0) {
            plan.status = PLAN_STATUS.IN_PROGRESS;
          }
          
          await plan.save();
        }
      }
    }

    await inspection.populate('buildingId', 'name address');
    await inspection.populate('inspectorId', 'realName username');

    res.status(201).json({
      success: true,
      message: '巡检记录创建成功',
      data: { inspection },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '创建巡检记录失败',
      error: error.message,
    });
  }
};

const getInspections = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      buildingId,
      inspectorId,
      overallHarmLevel,
      startDate,
      endDate,
      planId,
      hasWorkOrder,
    } = req.query;

    const query = {};

    if (buildingId) query.buildingId = buildingId;
    if (inspectorId) query.inspectorId = inspectorId;
    if (overallHarmLevel) query.overallHarmLevel = overallHarmLevel;
    if (planId) query.planId = planId;
    if (hasWorkOrder !== undefined) query.hasWorkOrder = hasWorkOrder === 'true';

    if (startDate || endDate) {
      query.inspectionDate = {};
      if (startDate) query.inspectionDate.$gte = new Date(startDate);
      if (endDate) query.inspectionDate.$lte = new Date(endDate);
    }

    const inspections = await Inspection.find(query)
      .sort({ inspectionDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('buildingId', 'name address district')
      .populate('inspectorId', 'realName username');

    const total = await Inspection.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        inspections,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取巡检记录列表失败',
      error: error.message,
    });
  }
};

const getInspectionById = async (req, res) => {
  try {
    const { id } = req.params;

    const inspection = await Inspection.findById(id)
      .populate('buildingId', 'name address district structureType protectionLevel')
      .populate('inspectorId', 'realName username')
      .populate('planId', 'planName');

    if (!inspection) {
      return res.status(404).json({
        success: false,
        message: '巡检记录不存在',
      });
    }

    res.status(200).json({
      success: true,
      data: { inspection },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取巡检记录详情失败',
      error: error.message,
    });
  }
};

const updateInspection = async (req, res) => {
  try {
    const { id } = req.params;

    const inspection = await Inspection.findByIdAndUpdate(
      id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('buildingId', 'name address')
      .populate('inspectorId', 'realName username');

    if (!inspection) {
      return res.status(404).json({
        success: false,
        message: '巡检记录不存在',
      });
    }

    const building = await Building.findById(inspection.buildingId);
    if (building) {
      building.lastHarmLevel = inspection.overallHarmLevel;
      if (inspection.overallHarmLevel === '中度' || inspection.overallHarmLevel === '重度') {
        building.inspectionCycle = 'monthly';
      }
      await building.save();
    }

    res.status(200).json({
      success: true,
      message: '更新成功',
      data: { inspection },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '更新巡检记录失败',
      error: error.message,
    });
  }
};

const deleteInspection = async (req, res) => {
  try {
    const { id } = req.params;

    const inspection = await Inspection.findByIdAndDelete(id);

    if (!inspection) {
      return res.status(404).json({
        success: false,
        message: '巡检记录不存在',
      });
    }

    res.status(200).json({
      success: true,
      message: '删除成功',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '删除巡检记录失败',
      error: error.message,
    });
  }
};

const getInspectionByBuilding = async (req, res) => {
  try {
    const { buildingId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const inspections = await Inspection.find({ buildingId })
      .sort({ inspectionDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('inspectorId', 'realName username')
      .populate('planId', 'planName');

    const total = await Inspection.countDocuments({ buildingId });

    res.status(200).json({
      success: true,
      data: {
        inspections,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取建筑巡检记录失败',
      error: error.message,
    });
  }
};

module.exports = {
  createInspection,
  getInspections,
  getInspectionById,
  updateInspection,
  deleteInspection,
  getInspectionByBuilding,
};
