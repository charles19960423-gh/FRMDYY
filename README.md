
# 枫榕仓库管理系统

枫榕门店运营管理系统 v1.4 - 基于Vue3 + Node.js的仓库管理解决方案

## 功能特性

- **物品管理**：物品的增删改查、批量导入导出、状态管理
- **空间管理**：仓库空间的规划、分配和管理
- **活动管理**：旧物置换活动的创建、发布和管理
- **日历运维**：设备预约和维护计划管理
- **系统管理**：用户、角色、权限管理及操作日志

## 技术栈

### 前端
- **框架**: Vue 3 + Composition API
- **UI组件**: Element Plus
- **构建工具**: Vite
- **样式**: SCSS

### 后端
- **框架**: Node.js + Express
- **数据库**: MySQL + Sequelize ORM
- **文件上传**: Multer

### 部署
- **容器化**: Docker + Docker Compose

## 项目结构

```
FRMDYY/
├── 01-需求文档/              # 需求文档
├── 02-仓库数据库开发v1.0/    # 核心代码
│   ├── backend/              # 后端服务
│   │   ├── src/
│   │   │   ├── controllers/  # 控制器
│   │   │   ├── models/       # 数据模型
│   │   │   ├── routes/       # 路由配置
│   │   │   └── app.js        # 应用入口
│   │   ├── package.json
│   │   └── Dockerfile
│   ├── frontend/             # 前端应用
│   │   ├── src/
│   │   │   ├── views/        # 页面组件
│   │   │   ├── components/   # 通用组件
│   │   │   ├── api/          # API接口
│   │   │   └── main.js       # 入口文件
│   │   ├── package.json
│   │   └── Dockerfile
│   ├── docker-compose.yml    # Docker配置
│   └── nginx/                # Nginx配置
└── 03-数据/                 # 数据文件
    └── 03-1第一次处理/       # 整理后的数据
```

## 快速开始

### 环境要求

- Node.js >= 16.x
- Docker >= 20.x
- Docker Compose >= 2.x

### 运行方式

#### 方式一：Docker Compose（推荐）

```bash
cd "02-仓库数据库开发v1.0"
docker-compose up -d
```

#### 方式二：手动运行

**后端服务**
```bash
cd "02-仓库数据库开发v1.0/backend"
npm install
npm run start
```

**前端服务**
```bash
cd "02-仓库数据库开发v1.0/frontend"
npm install
npm run dev
```

## 访问地址

- **前端应用**: http://localhost:8080
- **后端API**: http://localhost:3000
- **数据库**: localhost:3306

## 默认账号

```
用户名: admin
密码: admin123
```

## 数据导入

系统支持Excel文件批量导入物品数据，文件格式要求：

| 列号 | 字段名 | 必填 | 说明 |
|------|--------|------|------|
| 1 | 物品编号 | 是 | 唯一标识 |
| 2 | 物品名称 | 是 | 物品名称 |
| 4 | 分类 | 否 | 拍摄设备/灯光影音/道具摆件/办公物资/其他配件 |
| 5 | 规格型号 | 否 | 规格描述 |
| 6 | 数量 | 否 | 默认1 |
| 9 | 状态 | 否 | 正常/闲置/维修/置换 |

## API接口

### 物品管理

| 接口 | 方法 | 描述 |
|------|------|------|
| `/api/item` | GET | 获取物品列表 |
| `/api/item` | POST | 创建物品 |
| `/api/item/:id` | PUT | 更新物品 |
| `/api/item/:id` | DELETE | 删除物品 |
| `/api/item/import` | POST | 批量导入 |
| `/api/item/export` | GET | 导出Excel |

### 活动管理

| 接口 | 方法 | 描述 |
|------|------|------|
| `/api/exchange/activity` | GET | 获取活动列表 |
| `/api/exchange/activity` | POST | 创建活动 |
| `/api/exchange/activity/:id` | PUT | 更新活动 |
| `/api/exchange/activity/:id/publish` | POST | 发布活动 |

## 开发说明

### 代码规范

- 使用ESLint进行代码检查
- 遵循Vue官方风格指南
- 后端使用RESTful API设计

### 数据库迁移

```bash
# 创建迁移文件
npx sequelize-cli migration:generate --name add_column

# 执行迁移
npx sequelize-cli db:migrate

# 回滚迁移
npx sequelize-cli db:migrate:undo
```

## 许可证

MIT License

## 贡献

欢迎提交Issue和Pull Request！

---

**枫榕门店运营管理系统** - 让仓库管理更高效
