const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 5174;

app.use(cors());
app.use(express.json());

// 简单的测试页面
app.get('/', (req, res) => {
  res.send(`
    <html>
      <head>
        <title>传媒公司物品管理系统</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 800px; margin: 50px auto; padding: 20px; background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); color: white; }
          h1 { text-align: center; }
          .card { background: rgba(255,255,255,0.1); padding: 20px; border-radius: 8px; margin: 20px 0; }
          .btn { background: #e94560; color: white; padding: 10px 20px; border: none; border-radius: 4px; cursor: pointer; text-decoration: none; display: inline-block; margin: 10px 0; }
          .status { padding: 5px 10px; border-radius: 4px; display: inline-block; margin: 5px; }
          .success { background: #4caf50; }
          .error { background: #f44336; }
        </style>
      </head>
      <body>
        <h1>🏢 传媒公司物品管理系统</h1>
        
        <div class="card">
          <h2>📋 开发进度</h2>
          <p>第一期：用户认证 + 空间管理 + 物品管理 ✅</p>
          <p>第二期：旧物活动 + 空间方案 ⏳</p>
          <p>第三期：日历运维 + 日志 ⏳</p>
        </div>
        
        <div class="card">
          <h2>🚀 快速启动</h2>
          <p><strong>1. 初始化数据库</strong></p>
          <pre>mysql -u root -p < database/init.sql</pre>
          
          <p><strong>2. 配置后端</strong></p>
          <pre>cd backend
cp .env.example .env
# 编辑 .env 文件，配置数据库连接
npm install
npm run dev</pre>
          
          <p><strong>3. 配置前端</strong></p>
          <pre>cd frontend
npm install
npm run dev</pre>
        </div>
        
        <div class="card">
          <h2>👤 测试账号</h2>
          <p><strong>超级管理员：</strong>admin / Admin@123</p>
          <p><strong>内容编辑员：</strong>editor / Admin@123</p>
          <p><strong>内部员工：</strong>staff / Admin@123</p>
        </div>
        
        <div class="card">
          <h2>📁 项目结构</h2>
          <pre>
02-仓库数据库开发v1.0/
├── database/       # 数据库脚本
├── backend/        # 后端 (Node.js + Express)
└── frontend/       # 前端 (Vue3 + Element Plus)
          </pre>
        </div>
      </body>
    </html>
  `);
});

app.listen(PORT, () => {
  console.log(`临时页面运行在 http://localhost:${PORT}`);
});