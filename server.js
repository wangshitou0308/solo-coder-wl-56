const app = require('./src/app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`
======================================================
  城市古建筑白蚁防治巡检与施药管理API服务
  运行环境: ${process.env.NODE_ENV || 'development'}
  服务地址: http://localhost:${PORT}
  启动时间: ${new Date().toLocaleString()}
======================================================
  `);
});
