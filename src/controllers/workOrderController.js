const WorkOrder = require('../models/WorkOrder');
const Inspection = require('../models/Inspection');
const VisitTask = require('../models/VisitTask');
const { WORK_ORDER_STATUS, VISIT_STATUS } = require('../constants');

const createWorkOrder = async (req, res) => {
  try {
    const workOrderData = {
      ...req.body,
      createdBy: req.user._id,
      status: WORK_ORDER_STATUS.PENDING,
    };

    const workOrder = await WorkOrder.create(workOrderData);

    if (workOrderData.inspectionId) {
      await Inspection.findByIdAndUpdate(
        workOrderData.inspectionId,
        { hasWorkOrder: true }
      );
    }

    await workOrder.populate('buildingId', 'name address district');
    await workOrder.populate('assignedTo', 'realName username');
    await workOrder.populate('createdBy', 'realName username');

    res.status(201).json({
      success: true,
      message: '施药工单创建成功',
      data: { workOrder },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '创建施药工单失败',
      error: error.message,
    });
  }
};

const getWorkOrders = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      buildingId,
      status,
      priority,
      assignedTo,
      pesticideMethod,
      startDate,
      endDate,
      keyword,
    } = req.query;

    const query = {};

    if (buildingId) query.buildingId = buildingId;
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (assignedTo) query.assignedTo = assignedTo;
    if (pesticideMethod) query.pesticideMethod = pesticideMethod;

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    if (keyword) {
      query.$or = [
        { title: { $regex: keyword, $options: 'i' } },
        { orderNo: { $regex: keyword, $options: 'i' } },
      ];
    }

    const workOrders = await WorkOrder.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('buildingId', 'name address district')
      .populate('assignedTo', 'realName username')
      .populate('createdBy', 'realName username')
      .populate('executorId', 'realName username')
      .populate('reviewerId', 'realName username');

    const total = await WorkOrder.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        workOrders,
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
      message: '获取施药工单列表失败',
      error: error.message,
    });
  }
};

const getWorkOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    const workOrder = await WorkOrder.findById(id)
      .populate('buildingId', 'name address district structureType protectionLevel')
      .populate('inspectionId', 'inspectionDate overallHarmLevel')
      .populate('assignedTo', 'realName username phone')
      .populate('createdBy', 'realName username')
      .populate('executorId', 'realName username')
      .populate('reviewerId', 'realName username');

    if (!workOrder) {
      return res.status(404).json({
        success: false,
        message: '施药工单不存在',
      });
    }

    res.status(200).json({
      success: true,
      data: { workOrder },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取施药工单详情失败',
      error: error.message,
    });
  }
};

const updateWorkOrder = async (req, res) => {
  try {
    const { id } = req.params;

    const workOrder = await WorkOrder.findByIdAndUpdate(
      id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('buildingId', 'name address')
      .populate('assignedTo', 'realName username');

    if (!workOrder) {
      return res.status(404).json({
        success: false,
        message: '施药工单不存在',
      });
    }

    res.status(200).json({
      success: true,
      message: '更新成功',
      data: { workOrder },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '更新施药工单失败',
      error: error.message,
    });
  }
};

const deleteWorkOrder = async (req, res) => {
  try {
    const { id } = req.params;

    const workOrder = await WorkOrder.findByIdAndDelete(id);

    if (!workOrder) {
      return res.status(404).json({
        success: false,
        message: '施药工单不存在',
      });
    }

    if (workOrder.inspectionId) {
      await Inspection.findByIdAndUpdate(
        workOrder.inspectionId,
        { hasWorkOrder: false }
      );
    }

    res.status(200).json({
      success: true,
      message: '删除成功',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '删除施药工单失败',
      error: error.message,
    });
  }
};

const executeWorkOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { executionNotes, actualDate, points, pesticideDosage, pesticideType } = req.body;

    const workOrder = await WorkOrder.findById(id);

    if (!workOrder) {
      return res.status(404).json({
        success: false,
        message: '施药工单不存在',
      });
    }

    if (workOrder.status !== WORK_ORDER_STATUS.PENDING && workOrder.status !== WORK_ORDER_STATUS.IN_PROGRESS) {
      return res.status(400).json({
        success: false,
        message: '工单状态不允许执行',
      });
    }

    workOrder.status = WORK_ORDER_STATUS.COMPLETED;
    workOrder.executorId = req.user._id;
    workOrder.actualDate = actualDate || new Date();
    workOrder.executionNotes = executionNotes;
    
    if (points) workOrder.points = points;
    if (pesticideDosage) workOrder.pesticideDosage = pesticideDosage;
    if (pesticideType) workOrder.pesticideType = pesticideType;

    if (!workOrder.visitDate) {
      const visitDate = new Date(workOrder.actualDate);
      visitDate.setDate(visitDate.getDate() + 30);
      workOrder.visitDate = visitDate;
    }

    await workOrder.save();

    if (workOrder.visitDate && !workOrder.visitTaskCreated) {
      await VisitTask.create({
        workOrderId: workOrder._id,
        buildingId: workOrder.buildingId,
        scheduledDate: workOrder.visitDate,
        status: VISIT_STATUS.PENDING,
        autoGenerated: true,
        createdBy: req.user._id,
      });
      workOrder.visitTaskCreated = true;
      await workOrder.save();
    }

    await workOrder.populate('buildingId', 'name address');
    await workOrder.populate('executorId', 'realName username');

    res.status(200).json({
      success: true,
      message: '工单执行完成，回访任务已生成',
      data: { workOrder },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '执行工单失败',
      error: error.message,
    });
  }
};

const reviewWorkOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { reviewComments } = req.body;

    const workOrder = await WorkOrder.findById(id);

    if (!workOrder) {
      return res.status(404).json({
        success: false,
        message: '施药工单不存在',
      });
    }

    if (workOrder.status !== WORK_ORDER_STATUS.COMPLETED) {
      return res.status(400).json({
        success: false,
        message: '只有已完成的工单才能审核',
      });
    }

    workOrder.status = WORK_ORDER_STATUS.REVIEWED;
    workOrder.reviewerId = req.user._id;
    workOrder.reviewDate = new Date();
    workOrder.reviewComments = reviewComments;

    await workOrder.save();

    await workOrder.populate('reviewerId', 'realName username');

    res.status(200).json({
      success: true,
      message: '工单审核完成',
      data: { workOrder },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '审核工单失败',
      error: error.message,
    });
  }
};

const assignWorkOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { assignedTo, scheduledDate } = req.body;

    const workOrder = await WorkOrder.findByIdAndUpdate(
      id,
      {
        assignedTo,
        scheduledDate,
        status: WORK_ORDER_STATUS.IN_PROGRESS,
      },
      { new: true, runValidators: true }
    )
      .populate('assignedTo', 'realName username')
      .populate('buildingId', 'name address');

    if (!workOrder) {
      return res.status(404).json({
        success: false,
        message: '施药工单不存在',
      });
    }

    res.status(200).json({
      success: true,
      message: '工单派单成功',
      data: { workOrder },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '派单失败',
      error: error.message,
    });
  }
};

const getWorkOrderStats = async (req, res) => {
  try {
    const total = await WorkOrder.countDocuments();
    const byStatus = await WorkOrder.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const byPriority = await WorkOrder.aggregate([
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]);
    const byMethod = await WorkOrder.aggregate([
      { $match: { pesticideMethod: { $exists: true, $ne: null } } },
      { $group: { _id: '$pesticideMethod', count: { $sum: 1 } } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        total,
        byStatus,
        byPriority,
        byMethod,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取工单统计失败',
      error: error.message,
    });
  }
};

module.exports = {
  createWorkOrder,
  getWorkOrders,
  getWorkOrderById,
  updateWorkOrder,
  deleteWorkOrder,
  executeWorkOrder,
  reviewWorkOrder,
  assignWorkOrder,
  getWorkOrderStats,
};
