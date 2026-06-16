require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const connectDB = require('./config/database');

const authRoutes = require('./routes/authRoutes');
const buildingRoutes = require('./routes/buildingRoutes');
const inspectionRoutes = require('./routes/inspectionRoutes');
const workOrderRoutes = require('./routes/workOrderRoutes');
const planRoutes = require('./routes/planRoutes');
const visitTaskRoutes = require('./routes/visitTaskRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const app = express();

connectDB();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '城市古建筑白蚁防治巡检与施药管理API服务',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      buildings: '/api/buildings',
      inspections: '/api/inspections',
      workOrders: '/api/work-orders',
      plans: '/api/plans',
      visitTasks: '/api/visit-tasks',
      dashboard: '/api/dashboard',
    },
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/buildings', buildingRoutes);
app.use('/api/inspections', inspectionRoutes);
app.use('/api/work-orders', workOrderRoutes);
app.use('/api/plans', planRoutes);
app.use('/api/visit-tasks', visitTaskRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: '接口不存在',
  });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: '服务器内部错误',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

module.exports = app;
