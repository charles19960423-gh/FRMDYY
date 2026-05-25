# 传媒公司物品管理系统

## 项目结构

```
02-仓库数据库开发v1.0/
├── database/              # 数据库脚本
│   └── init.sql          # 数据库初始化脚本
├── backend/              # 后端项目
│   ├── src/
│   │   ├── config/      # 配置文件
│   │   ├── controllers/ # 控制器
│   │   ├── middleware/  # 中间件
│   │   ├── models/      # 数据模型
│   │   ├── routes/      # 路由
│   │   ├── services/    # 服务层
│   │   ├── utils/       # 工具类
│   │   └── app.js       # 应用入口
│   ├── uploads/         # 上传文件目录
│   ├── package.json
│   └── .env.example
└── frontend/            # 前端项目
    ├── src/
    │   ├── api/        # API接口
    │   ├── components/ # 组件
    │   ├── router/     # 路由
    │   ├── stores/     # 状态管理
    │   ├── views/      # 页面
    │   ├── App.vue
    │   └── main.js
    ├── index.html
    ├── vite.config.js
    └── package.json
```

## 快速开始

### 1. 初始化数据库

```bash
# 创建数据库并执行初始化脚本
mysql -u root -p < database/init.sql
```

### 2. 配置后端环境

```bash
cd backend

# 复制环境配置
cp .env.example .env

# 修改 .env 文件中的数据库配置
# DB_HOST=localhost
# DB_PORT=3306
# DB_NAME=media_wms
# DB_USER=root
# DB_PASSWORD=your_password

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

### 3. 配置前端环境

```bash
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

## 默认账号

- 用户名：`admin`
- 密码：`Admin@123`（需要先在数据库中使用bcrypt加密）

## 开发进度

### 第一期（核心基础）

- [x] 项目框架搭建
- [x] 用户认证模块
- [x] 空间管理模块
- [x] 物品管理模块
- [ ] 用户权限细化
- [ ] 文件上传功能

### 第二期（对外展示）

- [ ] 旧物活动模块
- [ ] 空间方案模块
- [ ] 对外展示页面

### 第三期（内部运维）

- [ ] 日历运维模块
- [ ] 操作日志
- [ ] 数据导出功能