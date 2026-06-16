const mongoose = require('mongoose');
const { PESTICIDE_METHODS, WORK_ORDER_STATUS } = require('../constants');

const pesticidePointSchema = new mongoose.Schema({
  x: {
    type: Number,
    required: true,
  },
  y: {
    type: Number,
    required: true,
  },
  description: {
    type: String,
    trim: true,
  },
  method: {
    type: String,
    enum: PESTICIDE_METHODS,
    required: true,
  },
  dosage: {
    type: Number,
    required: true,
  },
  dosageUnit: {
    type: String,
    default: 'ml',
  },
});

const workOrderSchema = new mongoose.Schema({
  buildingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Building',
    required: [true, '关联建筑不能为空'],
  },
  inspectionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Inspection',
  },
  orderNo: {
    type: String,
    unique: true,
  },
  status: {
    type: String,
    enum: Object.values(WORK_ORDER_STATUS),
    default: WORK_ORDER_STATUS.PENDING,
  },
  title: {
    type: String,
    required: [true, '工单标题不能为空'],
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium',
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  pesticideMethod: {
    type: String,
    enum: PESTICIDE_METHODS,
  },
  pesticideType: {
    type: String,
    trim: true,
  },
  pesticideDosage: {
    type: Number,
    min: [0, '用药剂量不能为负数'],
  },
  pesticideUnit: {
    type: String,
    default: 'ml',
  },
  points: [pesticidePointSchema],
  scheduledDate: {
    type: Date,
  },
  actualDate: {
    type: Date,
  },
  executorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  executionNotes: {
    type: String,
    trim: true,
  },
  reviewDate: {
    type: Date,
  },
  reviewerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  reviewComments: {
    type: String,
    trim: true,
  },
  visitDate: {
    type: Date,
  },
  visitTaskCreated: {
    type: Boolean,
    default: false,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

workOrderSchema.pre('save', async function (next) {
  if (!this.orderNo) {
    const date = new Date();
    const dateStr = date.getFullYear().toString() +
      (date.getMonth() + 1).toString().padStart(2, '0') +
      date.getDate().toString().padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    this.orderNo = `WO${dateStr}${random}`;
  }
  next();
});

workOrderSchema.index({ buildingId: 1, createdAt: -1 });
workOrderSchema.index({ status: 1 });
workOrderSchema.index({ assignedTo: 1 });

module.exports = mongoose.model('WorkOrder', workOrderSchema);
