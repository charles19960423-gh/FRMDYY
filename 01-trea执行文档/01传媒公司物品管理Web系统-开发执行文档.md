# 传媒公司物品管理Web系统 - 开发执行文档

**项目版本**：V1.0
**编写日期**：2026年05月21日
**文档用途**：指导开发团队落地开发

---

# 一、项目技术架构

## 1.1 技术栈选型

### 后端技术栈

| 技术选型 | 版本要求 | 说明 |
|---------|---------|------|
| Node.js | 18 LTS | 运行环境 |
| Express.js | 4.x | Web框架 |
| MySQL | 8.0 | 关系型数据库 |
| Sequelize | 6.x | ORM框架 |
| JWT | jsonwebtoken | 身份认证 |
| bcryptjs | 2.x | 密码加密 |
| multer | 1.x | 文件上传 |
| sharp | 0.32 | 图片处理压缩 |
| node-cron | 3.x | 定时任务 |
| exceljs | 4.x | Excel导出 |
| pdfkit | 0.14 | PDF导出 |

### 前端技术栈

| 技术选型 | 版本要求 | 说明 |
|---------|---------|------|
| Vue3 | 3.4+ | 前端框架 |
| Vite | 5.x | 构建工具 |
| Vue Router | 4.x | 路由管理 |
| Pinia | 2.x | 状态管理 |
| Element Plus | 2.5+ | UI组件库 |
| Axios | 1.6+ | HTTP客户端 |
| dayjs | 1.11+ | 日期处理 |
| ECharts | 5.5+ | 图表（仅用于简单展示） |

### 部署架构

| 组件 | 说明 |
|-----|------|
| 服务器 | 2核4G云服务器 |
| Nginx | 反向代理、静态资源 |
| PM2 | Node进程管理 |
| 域名 | 内部访问+对外展示 |

---

# 二、数据库设计

## 2.1 数据字典

### 2.1.1 用户表（sys_user）

| 字段名 | 类型 | 长度 | 说明 |
|-------|------|------|------|
| id | INT | 11 | 主键自增 |
| username | VARCHAR | 50 | 用户名（唯一） |
| password | VARCHAR | 255 | 加密密码 |
| nickname | VARCHAR | 50 | 昵称 |
| role_id | INT | 11 | 关联角色ID |
| status | TINYINT | 1 | 状态：0禁用 1启用 |
| last_login_time | DATETIME | - | 最后登录时间 |
| last_login_ip | VARCHAR | 50 | 最后登录IP |
| create_time | DATETIME | - | 创建时间 |
| update_time | DATETIME | - | 更新时间 |

### 2.1.2 角色表（sys_role）

| 字段名 | 类型 | 长度 | 说明 |
|-------|------|------|------|
| id | INT | 11 | 主键自增 |
| role_name | VARCHAR | 50 | 角色名称 |
| role_code | VARCHAR | 50 | 角色编码 |
| description | VARCHAR | 255 | 角色描述 |
| permissions | JSON | - | 权限列表 |
| create_time | DATETIME | - | 创建时间 |
| update_time | DATETIME | - | 更新时间 |

### 2.1.3 操作日志表（sys_log）

| 字段名 | 类型 | 长度 | 说明 |
|-------|------|------|------|
| id | INT | 11 | 主键自增 |
| user_id | INT | 11 | 操作人ID |
| username | VARCHAR | 50 | 操作人用户名 |
| action | VARCHAR | 100 | 操作动作 |
| module | VARCHAR | 50 | 操作模块 |
| target_id | INT | 11 | 操作对象ID |
| detail | TEXT | - | 操作详情 |
| ip | VARCHAR | 50 | IP地址 |
| create_time | DATETIME | - | 操作时间 |

### 2.1.4 空间管理表（mgr_space）

| 字段名 | 类型 | 长度 | 说明 |
|-------|------|------|------|
| id | INT | 11 | 主键自增 |
| space_name | VARCHAR | 100 | 空间名称 |
| location | VARCHAR | 200 | 位置 |
| area | VARCHAR | 50 | 面积 |
| images | JSON | - | 实景图片列表 |
|适用场景 | VARCHAR | 100 | 适用场景 |
| usage | TEXT | - | 空间用途 |
| rules | TEXT | - | 使用注意事项 |
| forbidden | TEXT | - | 禁止行为 |
| leader_id | INT | 11 | 空间负责人ID |
| remark | TEXT | - | 补充备注 |
| status | TINYINT | 1 | 状态：0隐藏 1显示 |
| create_time | DATETIME | - | 创建时间 |
| update_time | DATETIME | - | 更新时间 |

### 2.1.5 物品资产表（mgr_item）

| 字段名 | 类型 | 长度 | 说明 |
|-------|------|------|------|
| id | INT | 11 | 主键自增 |
| item_name | VARCHAR | 100 | 物品名称 |
| item_code | VARCHAR | 50 | 物品编号（唯一） |
| category | VARCHAR | 50 | 物品分类 |
| spec | VARCHAR | 100 | 规格 |
| purchase_date | DATE | - | 采购时间 |
| space_id | INT | 11 | 所属空间ID |
| keeper_id | INT | 11 | 保管人ID |
| status | TINYINT | 1 | 状态：1正常 2闲置 3维修 4置换 |
| images | JSON | - | 物品实拍图 |
| remark | TEXT | - | 使用备注说明 |
| create_time | DATETIME | - | 创建时间 |
| update_time | DATETIME | - | 更新时间 |

### 2.1.6 旧物置换活动表（mgr_exchange_activity）

| 字段名 | 类型 | 长度 | 说明 |
|-------|------|------|------|
| id | INT | 11 | 主键自增 |
| title | VARCHAR | 200 | 活动标题 |
| cover_image | VARCHAR | 255 | 封面图 |
| activity_time | DATE | - | 活动时间 |
| tags | JSON | - | 活动标签 |
| concept | TEXT | - | 活动理念 |
| slogan | VARCHAR | 200 | 宣传Slogan |
| summary | TEXT | - | 活动总结 |
| status | TINYINT | 1 | 状态：0草稿 1已发布 |
| create_time | DATETIME | - | 创建时间 |
| update_time | DATETIME | - | 更新时间 |

### 2.1.7 旧物清单表（mgr_exchange_item）

| 字段名 | 类型 | 长度 | 说明 |
|-------|------|------|------|
| id | INT | 11 | 主键自增 |
| activity_id | INT | 11 | 关联活动ID |
| item_name | VARCHAR | 100 | 物品名称 |
| images | JSON | - | 物品实拍图 |
| story | TEXT | - | 物品故事 |
| highlight | TEXT | - | 改造亮点 |
| create_time | DATETIME | - | 创建时间 |

### 2.1.8 活动素材表（mgr_exchange_material）

| 字段名 | 类型 | 长度 | 说明 |
|-------|------|------|------|
| id | INT | 11 | 主键自增 |
| activity_id | INT | 11 | 关联活动ID |
| material_type | VARCHAR | 50 | 素材类型：flower花絮 poster海报 scene布景 |
| url | VARCHAR | 255 | 素材URL |
| description | VARCHAR | 200 | 素材描述 |
| create_time | DATETIME | - | 创建时间 |

### 2.1.9 空间方案表（mgr_space_plan）

| 字段名 | 类型 | 长度 | 说明 |
|-------|------|------|------|
| id | INT | 11 | 主键自增 |
| plan_name | VARCHAR | 100 | 方案名称 |
| space_id | INT | 11 | 适用空间ID |
| category | VARCHAR | 50 | 方案分类：fixed常规 temporary临时改造 reform改造 |
| design_time | DATE | - | 设计时间 |
| layout_desc | TEXT | - | 布局说明 |
| soft_match | TEXT | - | 软装搭配 |
| design_idea | TEXT | - | 布置思路 |
| images | JSON | - | 效果图、实拍图 |
| is_top | TINYINT | 1 | 是否置顶：0否 1是 |
| status | TINYINT | 1 | 状态：0隐藏 1显示 |
| create_time | DATETIME | - | 创建时间 |
| update_time | DATETIME | - | 更新时间 |

### 2.1.10 运维日历表（mgr_calendar_task）

| 字段名 | 类型 | 长度 | 说明 |
|-------|------|------|------|
| id | INT | 11 | 主键自增 |
| title | VARCHAR | 100 | 任务标题 |
| task_type | VARCHAR | 50 | 任务类型：clean打扫 arrange整理 inspect巡检 disinfect消杀 |
| space_id | INT | 11 | 对应空间ID |
| executor_id | INT | 11 | 负责人ID |
| task_date | DATE | - | 执行日期 |
| task_time | TIME | - | 执行时间 |
| recurrence | VARCHAR | 50 | 循环规则：once单次 weekly每周 monthly每月 |
| requirement | TEXT | - | 运维要求 |
| remark | TEXT | - | 备注 |
| status | TINYINT | 1 | 状态：0未完成 1已完成 |
| create_time | DATETIME | - | 创建时间 |
| update_time | DATETIME | - | 更新时间 |

## 2.2 索引设计

```sql
-- 用户表索引
CREATE INDEX idx_user_role ON sys_user(role_id);
CREATE INDEX idx_user_username ON sys_user(username);

-- 物品表索引
CREATE INDEX idx_item_space ON mgr_item(space_id);
CREATE INDEX idx_item_category ON mgr_item(category);
CREATE INDEX idx_item_status ON mgr_item(status);

-- 空间方案表索引
CREATE INDEX idx_plan_space ON mgr_space_plan(space_id);
CREATE INDEX idx_plan_category ON mgr_space_plan(category);

-- 日历任务表索引
CREATE INDEX idx_calendar_space ON mgr_calendar_task(space_id);
CREATE INDEX idx_calendar_date ON mgr_calendar_task(task_date);

-- 日志表索引
CREATE INDEX idx_log_user ON sys_log(user_id);
CREATE INDEX idx_log_time ON sys_log(create_time);
```

---

# 三、后端开发细化

## 3.1 项目结构

```
backend/
├── src/
│   ├── config/
│   │   ├── database.js        # 数据库配置
│   │   ├── jwt.js             # JWT配置
│   │   └── upload.js          # 文件上传配置
│   ├── controllers/
│   │   ├── sys/
│   │   │   ├── authController.js      # 认证
│   │   │   ├── userController.js      # 用户管理
│   │   │   ├── roleController.js      # 角色管理
│   │   │   └── logController.js        # 日志管理
│   │   ├── space/
│   │   │   └── spaceController.js     # 空间管理
│   │   ├── item/
│   │   │   └── itemController.js       # 物品管理
│   │   ├── exchange/
│   │   │   ├── activityController.js   # 活动管理
│   │   │   └── materialController.js   # 素材管理
│   │   ├── plan/
│   │   │   └── planController.js       # 方案管理
│   │   └── calendar/
│   │       └── calendarController.js   # 日历管理
│   ├── middleware/
│   │   ├── auth.js            # 认证中间件
│   │   ├── permission.js      # 权限中间件
│   │   ├── logger.js          # 日志中间件
│   │   └── upload.js          # 上传中间件
│   ├── models/
│   │   ├── index.js           # 模型初始化
│   │   ├── SysUser.js
│   │   ├── SysRole.js
│   │   ├── SysLog.js
│   │   ├── MgrSpace.js
│   │   ├── MgrItem.js
│   │   ├── MgrExchangeActivity.js
│   │   ├── MgrExchangeItem.js
│   │   ├── MgrExchangeMaterial.js
│   │   ├── MgrSpacePlan.js
│   │   └── MgrCalendarTask.js
│   ├── routes/
│   │   ├── index.js           # 路由汇总
│   │   ├── sys/
│   │   ├── space/
│   │   ├── item/
│   │   ├── exchange/
│   │   ├── plan/
│   │   └── calendar/
│   ├── services/
│   │   ├── authService.js
│   │   ├── exportService.js   # 导出服务
│   │   └── imageService.js    # 图片处理服务
│   ├── utils/
│   │   ├── response.js       # 统一响应
│   │   ├── validator.js       # 参数校验
│   │   └── password.js       # 密码工具
│   ├── cron/
│   │   └── calendarCron.js   # 日历循环任务
│   └── app.js                # 应用入口
├── uploads/                  # 上传目录
├── package.json
└── .env
```

## 3.2 接口设计

### 3.2.1 认证模块

| 接口 | 方法 | 说明 | 权限 |
|-----|------|------|------|
| /api/auth/login | POST | 用户登录 | 公开 |
| /api/auth/logout | POST | 用户登出 | 登录 |
| /api/auth/info | GET | 获取当前用户信息 | 登录 |

### 3.2.2 系统管理模块

| 接口 | 方法 | 说明 | 权限 |
|-----|------|------|------|
| /api/sys/user/list | GET | 用户列表 | 管理员 |
| /api/sys/user/:id | GET | 用户详情 | 管理员 |
| /api/sys/user | POST | 新增用户 | 管理员 |
| /api/sys/user/:id | PUT | 修改用户 | 管理员 |
| /api/sys/user/:id | DELETE | 删除用户 | 管理员 |
| /api/sys/user/:id/disable | PUT | 禁用/启用用户 | 管理员 |
| /api/sys/user/:id/reset-pwd | PUT | 重置密码 | 管理员 |
| /api/sys/role/list | GET | 角色列表 | 管理员 |
| /api/sys/role | POST | 新增角色 | 管理员 |
| /api/sys/role/:id | PUT | 修改角色 | 管理员 |
| /api/sys/role/:id | DELETE | 删除角色 | 管理员 |
| /api/sys/log/list | GET | 操作日志 | 管理员 |
| /api/sys/log/export | GET | 导出日志 | 管理员 |

### 3.2.3 空间管理模块

| 接口 | 方法 | 说明 | 权限 |
|-----|------|------|------|
| /api/space/list | GET | 空间列表 | 登录 |
| /api/space/public/list | GET | 空间列表(对外) | 公开 |
| /api/space/:id | GET | 空间详情 | 登录 |
| /api/space/:id/public | GET | 空间详情(对外) | 公开 |
| /api/space | POST | 新增空间 | 管理员/编辑 |
| /api/space/:id | PUT | 修改空间 | 管理员/编辑 |
| /api/space/:id | DELETE | 删除空间 | 管理员 |
| /api/space/:id/items | GET | 空间物品列表 | 登录 |

### 3.2.4 物品管理模块

| 接口 | 方法 | 说明 | 权限 |
|-----|------|------|------|
| /api/item/list | GET | 物品列表 | 登录 |
| /api/item/search | GET | 物品搜索 | 登录 |
| /api/item/:id | GET | 物品详情 | 登录 |
| /api/item | POST | 新增物品 | 管理员/编辑 |
| /api/item/:id | PUT | 修改物品 | 管理员/编辑 |
| /api/item/:id | DELETE | 删除物品 | 管理员 |
| /api/item/export | GET | 导出物品台账 | 管理员 |
| /api/item/categories | GET | 获取物品分类 | 登录 |

### 3.2.5 旧物置换模块

| 接口 | 方法 | 说明 | 权限 |
|-----|------|------|------|
| /api/exchange/activity/list | GET | 活动列表 | 登录 |
| /api/exchange/activity/public/list | GET | 活动列表(对外) | 公开 |
| /api/exchange/activity/:id | GET | 活动详情 | 登录 |
| /api/exchange/activity/:id/public | GET | 活动详情(对外) | 公开 |
| /api/exchange/activity | POST | 新增活动 | 管理员/编辑 |
| /api/exchange/activity/:id | PUT | 修改活动 | 管理员/编辑 |
| /api/exchange/activity/:id | DELETE | 删除活动 | 管理员 |
| /api/exchange/item/:activityId | GET | 旧物清单 | 登录 |
| /api/exchange/item | POST | 新增旧物 | 管理员/编辑 |
| /api/exchange/item/:id | PUT | 修改旧物 | 管理员/编辑 |
| /api/exchange/item/:id | DELETE | 删除旧物 | 管理员 |
| /api/exchange/material/:activityId | GET | 活动素材 | 登录 |
| /api/exchange/material | POST | 上传素材 | 管理员/编辑 |
| /api/exchange/material/:id | DELETE | 删除素材 | 管理员 |

### 3.2.6 空间方案模块

| 接口 | 方法 | 说明 | 权限 |
|-----|------|------|------|
| /api/plan/list | GET | 方案列表 | 登录 |
| /api/plan/public/list | GET | 方案列表(对外) | 公开 |
| /api/plan/:id | GET | 方案详情 | 登录 |
| /api/plan/:id/public | GET | 方案详情(对外) | 公开 |
| /api/plan | POST | 新增方案 | 管理员/编辑 |
| /api/plan/:id | PUT | 修改方案 | 管理员/编辑 |
| /api/plan/:id | DELETE | 删除方案 | 管理员 |
| /api/plan/:id/top | PUT | 置顶/取消置顶 | 管理员/编辑 |

### 3.2.7 日历运维模块

| 接口 | 方法 | 说明 | 权限 |
|-----|------|------|------|
| /api/calendar/list | GET | 任务列表 | 登录 |
| /api/calendar/month | GET | 月历数据 | 登录 |
| /api/calendar/:id | GET | 任务详情 | 登录 |
| /api/calendar | POST | 新增任务 | 管理员/编辑 |
| /api/calendar/:id | PUT | 修改任务 | 管理员/编辑 |
| /api/calendar/:id | DELETE | 删除任务 | 管理员 |
| /api/calendar/:id/complete | PUT | 完成任务 | 管理员/编辑 |
| /api/calendar/export | GET | 导出排班表 | 管理员 |

## 3.3 后端开发任务清单

### 第一阶段：基础框架搭建

- [ ] 初始化Node.js项目，配置package.json依赖
- [ ] 创建数据库连接配置
- [ ] 创建所有数据模型
- [ ] 实现JWT认证中间件
- [ ] 实现统一响应格式
- [ ] 创建基础路由结构

### 第二阶段：认证与权限

- [ ] 实现登录接口（密码加密校验）
- [ ] 实现登出接口
- [ ] 实现获取用户信息接口
- [ ] 实现用户CRUD接口
- [ ] 实现角色CRUD接口
- [ ] 实现操作日志记录中间件
- [ ] 实现权限校验中间件
- [ ] 实现日志查询和导出接口

### 第三阶段：空间管理

- [ ] 实现空间列表接口（分页+筛选）
- [ ] 实现空间详情接口
- [ ] 实现空间增删改接口
- [ ] 实现空间物品关联查询
- [ ] 实现图片上传功能（压缩处理）
- [ ] 实现对外公开接口（隐藏敏感数据）

### 第四阶段：物品管理

- [ ] 实现物品CRUD接口
- [ ] 实现物品分类接口
- [ ] 实现物品搜索接口
- [ ] 实现物品台账导出Excel接口
- [ ] 实现物品状态变更接口

### 第五阶段：旧物置换

- [ ] 实现活动CRUD接口
- [ ] 实现活动旧物清单CRUD接口
- [ ] 实现活动素材上传接口
- [ ] 实现对外展示接口（美化展示）
- [ ] 实现活动发布/下架接口

### 第六阶段：空间方案

- [ ] 实现方案CRUD接口
- [ ] 实现方案置顶功能
- [ ] 实现方案分类筛选
- [ ] 实现图片素材管理

### 第七阶段：日历运维

- [ ] 实现任务CRUD接口
- [ ] 实现月历数据接口
- [ ] 实现循环任务生成（定时任务）
- [ ] 实现任务完成标记
- [ ] 实现排班表导出Excel接口

### 第八阶段：辅助功能

- [ ] 实现文件上传统一接口
- [ ] 实现图片压缩处理服务
- [ ] 实现数据备份接口
- [ ] 编写API接口文档

---

# 四、前端开发细化

## 4.1 项目结构

```
frontend/
├── public/
│   └── favicon.ico
├── src/
│   ├── api/
│   │   ├── index.js           # Axios配置
│   │   ├── sys/
│   │   │   ├── auth.js
│   │   │   ├── user.js
│   │   │   ├── role.js
│   │   │   └── log.js
│   │   ├── space.js
│   │   ├── item.js
│   │   ├── exchange.js
│   │   ├── plan.js
│   │   └── calendar.js
│   ├── assets/
│   │   ├── images/
│   │   └── styles/
│   │       ├── variables.scss
│   │       └── common.scss
│   ├── components/
│   │   ├── common/
│   │   │   ├── ImagePreview.vue
│   │   │   ├── FileUpload.vue
│   │   │   └── StatusTag.vue
│   │   └── layout/
│   │       ├── AppHeader.vue
│   │       ├── AppSidebar.vue
│   │       └── AppMain.vue
│   ├── composables/
│   │   ├── usePagination.js
│   │   └── usePermission.js
│   ├── directives/
│   │   └── permission.js
│   ├── router/
│   │   ├── index.js
│   │   └── routes/
│   ├── stores/
│   │   ├── user.js
│   │   ├── space.js
│   │   ├── item.js
│   │   └── app.js
│   ├── utils/
│   │   ├── storage.js
│   │   ├── date.js
│   │   └── validate.js
│   ├── views/
│   │   ├── layout/
│   │   │   └── Layout.vue
│   │   ├── login/
│   │   │   └── Login.vue
│   │   ├── sys/
│   │   │   ├── user/
│   │   │   │   └── UserList.vue
│   │   │   ├── role/
│   │   │   │   └── RoleList.vue
│   │   │   └── log/
│   │   │       └── LogList.vue
│   │   ├── space/
│   │   │   ├── SpaceList.vue
│   │   │   ├── SpaceDetail.vue
│   │   │   └── SpaceForm.vue
│   │   ├── item/
│   │   │   ├── ItemList.vue
│   │   │   ├── ItemDetail.vue
│   │   │   └── ItemForm.vue
│   │   ├── exchange/
│   │   │   ├── ActivityList.vue
│   │   │   ├── ActivityDetail.vue
│   │   │   ├── ActivityForm.vue
│   │   │   └── PublicActivity.vue
│   │   ├── plan/
│   │   │   ├── PlanList.vue
│   │   │   ├── PlanDetail.vue
│   │   │   └── PlanForm.vue
│   │   └── calendar/
│   │       ├── CalendarView.vue
│   │       └── TaskForm.vue
│   ├── App.vue
│   └── main.js
├── index.html
├── vite.config.js
├── package.json
└── .env
```

## 4.2 页面设计规范

### 4.2.1 布局规范

- 整体布局：左侧固定导航 + 右侧内容区
- 导航宽度：220px（可折叠至64px）
- 内容区内边距：24px
- 卡片间距：16px

### 4.2.2 配色方案

| 用途 | 色值 |
|-----|------|
| 主色 | #1a1a2e |
| 辅助色 | #16213e |
| 强调色 | #e94560 |
| 背景色 | #f5f5f5 |
| 卡片背景 | #ffffff |
| 文字主色 | #333333 |
| 文字辅助色 | #666666 |
| 边框色 | #e8e8e8 |

### 4.2.3 字体规范

- 主字体：system-ui, -apple-system, "PingFang SC", "Microsoft YaHei"
- 标题字号：H1=28px, H2=22px, H3=18px
- 正文字号：14px
- 辅助文字：12px

## 4.3 页面开发任务清单

### 公共组件

- [ ] Axios封装（请求拦截、响应拦截、错误处理）
- [ ] 权限指令封装（v-permission）
- [ ] 图片预览组件
- [ ] 文件上传组件
- [ ] 状态标签组件
- [ ] 分页组件封装
- [ ] 布局组件（Header/Sidebar/Main）

### 登录模块

- [ ] 登录页面UI
- [ ] 登录表单校验
- [ ] 登录状态管理
- [ ] 登录后跳转处理
- [ ] 登出功能

### 系统管理模块

- [ ] 用户列表页面（增删改查、禁用、重置密码）
- [ ] 用户表单弹窗
- [ ] 角色列表页面
- [ ] 角色表单弹窗（含权限配置）
- [ ] 操作日志页面
- [ ] 日志筛选和导出

### 空间管理模块

- [ ] 空间列表页面（卡片式展示、分类筛选）
- [ ] 空间详情页面（图片画廊、物品清单）
- [ ] 空间表单（图片上传、富文本）
- [ ] 对外展示页面（极简风格）

### 物品管理模块

- [ ] 物品列表页面（表格、分页、筛选）
- [ ] 物品搜索功能
- [ ] 物品详情页面
- [ ] 物品表单（含图片上传）
- [ ] 物品分类筛选
- [ ] 导出功能入口

### 旧物置换模块

- [ ] 活动列表页面（海报风格展示）
- [ ] 活动详情页面（画册风格）
- [ ] 活动表单（图片上传、文案编辑）
- [ ] 旧物清单管理
- [ ] 活动素材管理
- [ ] 对外展示页面（高级感设计）

### 空间方案模块

- [ ] 方案列表页面（瀑布流/网格展示）
- [ ] 方案详情页面
- [ ] 方案表单
- [ ] 置顶功能
- [ ] 对外展示页面

### 日历运维模块

- [ ] 月历视图组件
- [ ] 任务列表筛选
- [ ] 任务详情弹窗
- [ ] 任务表单
- [ ] 任务完成标记
- [ ] 颜色区分任务类型

---

# 五、权限系统设计

## 5.1 权限矩阵

| 功能模块 | 超级管理员 | 内容编辑员 | 内部员工 | 外部合伙人 |
|---------|-----------|-----------|---------|-----------|
| 账号管理 | 增删改查 | - | - | - |
| 角色管理 | 增删改查 | - | - | - |
| 空间管理 | 增删改查 | 编辑 | 查看 | 查看(公开) |
| 物品管理 | 增删改查导出 | 编辑 | 查看 | - |
| 旧物活动 | 增删改查 | 增删改查 | 查看(公开) | 查看(公开) |
| 空间方案 | 增删改查置顶 | 编辑 | 查看 | 查看(公开) |
| 日历运维 | 增删改查 | 编辑 | 查看 | - |
| 操作日志 | 查看导出 | - | - | - |

## 5.2 敏感数据过滤

对外展示接口自动过滤以下字段：

- 物品：编号、保管人、状态
- 空间：负责人、备注
- 日历：负责人、运维要求

## 5.3 页面按钮权限控制

```javascript
// 权限指令示例
// 超级管理员：全部按钮可见
// 内容编辑员：新增、编辑按钮可见，删除不可见
// 内部员工：全部按钮隐藏
// 外部合伙人：全部按钮隐藏，且隐藏敏感入口
```

---

# 六、对外展示页面设计

## 6.1 页面风格

- 极简高级画册风
- 大图展示，文字简洁
- 无任何操作按钮
- 纯展示性质

## 6.2 展示内容

- 空间展示：实景图片 + 功能介绍
- 旧物活动：海报风格 + 美学文案
- 空间方案：效果图展示 + 设计思路
- 整体色调统一，适配传媒公司审美

---

# 七、开发优先级与时间安排

## 7.1 第一期（基础核心）

| 任务 | 预估工时 | 说明 |
|-----|---------|------|
| 项目框架搭建 | 2天 | 前后端脚手架、数据库 |
| 用户认证模块 | 2天 | 登录、权限、角色 |
| 空间管理模块 | 3天 | CRUD、图片上传 |
| 物品管理模块 | 3天 | CRUD、导出 |
| **小计** | **10天** | |

## 7.2 第二期（对外展示）

| 任务 | 预估工时 | 说明 |
|-----|---------|------|
| 旧物活动模块 | 4天 | 活动、旧物、素材 |
| 空间方案模块 | 3天 | 方案管理、置顶 |
| 对外展示页面 | 2天 | 独立展示端 |
| **小计** | **9天** | |

## 7.3 第三期（内部运维）

| 任务 | 预估工时 | 说明 |
|-----|---------|------|
| 日历运维模块 | 3天 | 月历、循环任务 |
| 日志记录 | 1天 | 操作日志 |
| 导出功能完善 | 1天 | Excel/PDF |
| **小计** | **5天** | |

## 7.4 第四期（测试优化）

| 任务 | 预估工时 | 说明 |
|-----|---------|------|
| 功能测试 | 3天 | 全模块测试 |
| Bug修复 | 2天 | 修复问题 |
| 部署上线 | 1天 | 部署配置 |
| **小计** | **6天** | |

**总预估工时：30天**

---

# 八、部署方案

## 8.1 服务器要求

- 配置：2核4G
- 系统：CentOS 7+
- 环境：Node.js 18 LTS, MySQL 8.0, Nginx

## 8.2 部署流程

1. 服务器环境安装（Node.js, MySQL, Nginx, PM2）
2. 数据库创建和数据表初始化
3. 后端项目部署（PM2进程管理）
4. 前端项目构建和部署（Nginx静态托管）
5. 域名解析和HTTPS配置
6. 数据备份策略配置

## 8.3 备份策略

- 数据库：每日自动备份
- 文件：每周备份uploads目录
- 备份保留：最近30天

---

# 九、注意事项

## 9.1 开发注意事项

- 员工和访客页面**绝对不能出现**任何编辑按钮
- 图片上传必须压缩处理，单张不超过2MB
- 所有接口必须有权限校验
- 操作日志必须记录关键操作
- 对外接口必须过滤敏感数据

## 9.2 明确不开发功能

- 物品借用审批、归还流程
- 资产折旧、财务统计
- 场地预约、占用判断
- 员工考核、任务评分
- 复杂数据大屏

---

**文档版本**：V1.0
**最后更新**：2026年05月21日