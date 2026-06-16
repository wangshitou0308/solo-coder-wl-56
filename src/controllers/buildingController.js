const Building = require('../models/Building');

const createBuilding = async (req, res) => {
  try {
    const buildingData = {
      ...req.body,
      createdBy: req.user._id,
    };

    const building = await Building.create(buildingData);

    res.status(201).json({
      success: true,
      message: '建筑创建成功',
      data: { building },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '创建建筑失败',
      error: error.message,
    });
  }
};

const getBuildings = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      district,
      structureType,
      protectionLevel,
      keyword,
      isActive,
      inspectionCycle,
    } = req.query;

    const query = {};

    if (district) query.district = district;
    if (structureType) query.structureType = structureType;
    if (protectionLevel) query.protectionLevel = protectionLevel;
    if (inspectionCycle) query.inspectionCycle = inspectionCycle;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    if (keyword) {
      query.$or = [
        { name: { $regex: keyword, $options: 'i' } },
        { address: { $regex: keyword, $options: 'i' } },
      ];
    }

    const buildings = await Building.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('createdBy', 'realName username');

    const total = await Building.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        buildings,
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
      message: '获取建筑列表失败',
      error: error.message,
    });
  }
};

const getBuildingById = async (req, res) => {
  try {
    const { id } = req.params;

    const building = await Building.findById(id)
      .populate('createdBy', 'realName username');

    if (!building) {
      return res.status(404).json({
        success: false,
        message: '建筑不存在',
      });
    }

    res.status(200).json({
      success: true,
      data: { building },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取建筑详情失败',
      error: error.message,
    });
  }
};

const updateBuilding = async (req, res) => {
  try {
    const { id } = req.params;

    const building = await Building.findByIdAndUpdate(
      id,
      req.body,
      { new: true, runValidators: true }
    ).populate('createdBy', 'realName username');

    if (!building) {
      return res.status(404).json({
        success: false,
        message: '建筑不存在',
      });
    }

    res.status(200).json({
      success: true,
      message: '更新成功',
      data: { building },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '更新建筑失败',
      error: error.message,
    });
  }
};

const deleteBuilding = async (req, res) => {
  try {
    const { id } = req.params;

    const building = await Building.findByIdAndDelete(id);

    if (!building) {
      return res.status(404).json({
        success: false,
        message: '建筑不存在',
      });
    }

    res.status(200).json({
      success: true,
      message: '删除成功',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '删除建筑失败',
      error: error.message,
    });
  }
};

const getBuildingStats = async (req, res) => {
  try {
    const total = await Building.countDocuments();
    const byStructure = await Building.aggregate([
      { $group: { _id: '$structureType', count: { $sum: 1 } } },
    ]);
    const byProtection = await Building.aggregate([
      { $group: { _id: '$protectionLevel', count: { $sum: 1 } } },
    ]);
    const byDistrict = await Building.aggregate([
      { $group: { _id: '$district', count: { $sum: 1 } } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        total,
        byStructure,
        byProtection,
        byDistrict,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取建筑统计失败',
      error: error.message,
    });
  }
};

module.exports = {
  createBuilding,
  getBuildings,
  getBuildingById,
  updateBuilding,
  deleteBuilding,
  getBuildingStats,
};
