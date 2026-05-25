-- 传媒公司物品管理系统 - 数据库初始化脚本
-- 版本：V1.0
-- 创建日期：2026年05月21日

-- 创建数据库
CREATE DATABASE IF NOT EXISTS media_wms DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE media_wms;

-- ============================================
-- 一、系统管理表
-- ============================================

-- 1.1 角色表
CREATE TABLE IF NOT EXISTS sys_role (
    id INT(11) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    role_name VARCHAR(50) NOT NULL COMMENT '角色名称',
    role_code VARCHAR(50) NOT NULL COMMENT '角色编码',
    description VARCHAR(255) COMMENT '角色描述',
    permissions JSON COMMENT '权限列表',
    create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (id),
    UNIQUE KEY uk_role_code (role_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色表';

-- 1.2 用户表
CREATE TABLE IF NOT EXISTS sys_user (
    id INT(11) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    username VARCHAR(50) NOT NULL COMMENT '用户名',
    password VARCHAR(255) NOT NULL COMMENT '加密密码',
    nickname VARCHAR(50) COMMENT '昵称',
    role_id INT(11) COMMENT '关联角色ID',
    status TINYINT(1) NOT NULL DEFAULT 1 COMMENT '状态：0禁用 1启用',
    last_login_time DATETIME COMMENT '最后登录时间',
    last_login_ip VARCHAR(50) COMMENT '最后登录IP',
    create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (id),
    UNIQUE KEY uk_username (username),
    KEY idx_role_id (role_id),
    KEY idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 1.3 操作日志表
CREATE TABLE IF NOT EXISTS sys_log (
    id INT(11) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    user_id INT(11) NOT NULL COMMENT '操作人ID',
    username VARCHAR(50) NOT NULL COMMENT '操作人用户名',
    action VARCHAR(100) NOT NULL COMMENT '操作动作',
    module VARCHAR(50) NOT NULL COMMENT '操作模块',
    target_id INT(11) COMMENT '操作对象ID',
    detail TEXT COMMENT '操作详情',
    ip VARCHAR(50) COMMENT 'IP地址',
    create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '操作时间',
    PRIMARY KEY (id),
    KEY idx_user_id (user_id),
    KEY idx_create_time (create_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='操作日志表';

-- 1.4 登录日志表
CREATE TABLE IF NOT EXISTS sys_login_log (
    id INT(11) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    user_id INT(11) COMMENT '用户ID',
    username VARCHAR(50) NOT NULL COMMENT '用户名',
    nickname VARCHAR(50) COMMENT '昵称',
    ip VARCHAR(50) COMMENT '登录IP地址',
    user_agent VARCHAR(500) COMMENT '浏览器信息',
    status TINYINT(1) NOT NULL DEFAULT 1 COMMENT '登录状态：1成功 0失败',
    error_message VARCHAR(255) COMMENT '错误信息',
    create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '登录时间',
    PRIMARY KEY (id),
    KEY idx_user_id (user_id),
    KEY idx_create_time (create_time),
    KEY idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='登录日志表';

-- ============================================
-- 二、业务管理表
-- ============================================

-- 2.1 空间管理表
CREATE TABLE IF NOT EXISTS mgr_space (
    id INT(11) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    space_name VARCHAR(100) NOT NULL COMMENT '空间名称',
    location VARCHAR(200) COMMENT '位置',
    area VARCHAR(50) COMMENT '面积',
    images JSON COMMENT '实景图片列表',
    applicable_scene VARCHAR(100) COMMENT '适用场景',
    `usage` TEXT COMMENT '空间用途',
    rules TEXT COMMENT '使用注意事项',
    forbidden TEXT COMMENT '禁止行为',
    leader_id INT(11) COMMENT '空间负责人ID',
    remark TEXT COMMENT '补充备注',
    status TINYINT(1) NOT NULL DEFAULT 1 COMMENT '状态：0隐藏 1显示',
    create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (id),
    KEY idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='空间管理表';

-- 2.2 物品资产表
CREATE TABLE IF NOT EXISTS mgr_item (
    id INT(11) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    item_name VARCHAR(100) NOT NULL COMMENT '物品名称',
    item_code VARCHAR(50) NOT NULL COMMENT '物品编号',
    category VARCHAR(50) NOT NULL COMMENT '物品分类',
    spec VARCHAR(100) COMMENT '规格',
    purchase_date DATE COMMENT '采购时间',
    space_id INT(11) COMMENT '所属空间ID',
    keeper_id INT(11) COMMENT '保管人ID',
    status TINYINT(1) NOT NULL DEFAULT 1 COMMENT '状态：1正常 2闲置 3维修 4置换',
    images JSON COMMENT '物品实拍图',
    remark TEXT COMMENT '使用备注说明',
    create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (id),
    UNIQUE KEY uk_item_code (item_code),
    KEY idx_category (category),
    KEY idx_space_id (space_id),
    KEY idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='物品资产表';

-- 2.3 旧物置换活动表
CREATE TABLE IF NOT EXISTS mgr_exchange_activity (
    id INT(11) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    title VARCHAR(200) NOT NULL COMMENT '活动标题',
    cover_image VARCHAR(255) COMMENT '封面图',
    activity_time DATE COMMENT '活动时间',
    tags JSON COMMENT '活动标签',
    concept TEXT COMMENT '活动理念',
    slogan VARCHAR(200) COMMENT '宣传Slogan',
    summary TEXT COMMENT '活动总结',
    status TINYINT(1) NOT NULL DEFAULT 0 COMMENT '状态：0草稿 1已发布',
    create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (id),
    KEY idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='旧物置换活动表';

-- 2.4 旧物清单表
CREATE TABLE IF NOT EXISTS mgr_exchange_item (
    id INT(11) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    activity_id INT(11) NOT NULL COMMENT '关联活动ID',
    item_name VARCHAR(100) NOT NULL COMMENT '物品名称',
    images JSON COMMENT '物品实拍图',
    story TEXT COMMENT '物品故事',
    highlight TEXT COMMENT '改造亮点',
    create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    PRIMARY KEY (id),
    KEY idx_activity_id (activity_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='旧物清单表';

-- 2.5 活动素材表
CREATE TABLE IF NOT EXISTS mgr_exchange_material (
    id INT(11) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    activity_id INT(11) NOT NULL COMMENT '关联活动ID',
    material_type VARCHAR(50) NOT NULL COMMENT '素材类型：flower花絮 poster海报 scene布景',
    url VARCHAR(255) NOT NULL COMMENT '素材URL',
    description VARCHAR(200) COMMENT '素材描述',
    create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    PRIMARY KEY (id),
    KEY idx_activity_id (activity_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='活动素材表';

-- 2.6 空间方案表
CREATE TABLE IF NOT EXISTS mgr_space_plan (
    id INT(11) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    plan_name VARCHAR(100) NOT NULL COMMENT '方案名称',
    space_id INT(11) COMMENT '适用空间ID',
    category VARCHAR(50) NOT NULL DEFAULT 'fixed' COMMENT '方案分类：fixed常规 temporary临时改造 reform改造',
    design_time DATE COMMENT '设计时间',
    layout_desc TEXT COMMENT '布局说明',
    soft_match TEXT COMMENT '软装搭配',
    design_idea TEXT COMMENT '布置思路',
    images JSON COMMENT '效果图、实拍图',
    is_top TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否置顶：0否 1是',
    status TINYINT(1) NOT NULL DEFAULT 1 COMMENT '状态：0隐藏 1显示',
    create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (id),
    KEY idx_space_id (space_id),
    KEY idx_category (category),
    KEY idx_is_top (is_top),
    KEY idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='空间方案表';

-- 2.7 运维日历表
CREATE TABLE IF NOT EXISTS mgr_calendar_task (
    id INT(11) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    title VARCHAR(100) NOT NULL COMMENT '任务标题',
    task_type VARCHAR(50) NOT NULL COMMENT '任务类型：clean打扫 arrange整理 inspect巡检 disinfect消杀',
    space_id INT(11) COMMENT '对应空间ID',
    executor_id INT(11) COMMENT '负责人ID',
    task_date DATE NOT NULL COMMENT '执行日期',
    task_time TIME COMMENT '执行时间',
    recurrence VARCHAR(50) NOT NULL DEFAULT 'once' COMMENT '循环规则：once单次 weekly每周 monthly每月',
    requirement TEXT COMMENT '运维要求',
    remark TEXT COMMENT '备注',
    group_id VARCHAR(100) COMMENT '任务组ID，用于关联修改',
    status TINYINT(1) NOT NULL DEFAULT 0 COMMENT '状态：0未完成 1已完成',
    create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (id),
    KEY idx_space_id (space_id),
    KEY idx_task_date (task_date),
    KEY idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='运维日历表';

-- ============================================
-- 三、初始化数据
-- ============================================

-- 初始化角色数据
INSERT INTO sys_role (role_name, role_code, description, permissions) VALUES 
('超级管理员', 'super_admin', '最高权限，全部功能可操作', 
 '["user:add","user:edit","user:delete","user:view",
  "role:add","role:edit","role:delete","role:view",
  "space:add","space:edit","space:delete","space:view",
  "item:add","item:edit","item:delete","item:view","item:export",
  "exchange:add","exchange:edit","exchange:delete","exchange:view",
  "plan:add","plan:edit","plan:delete","plan:view","plan:top",
  "calendar:add","calendar:edit","calendar:delete","calendar:view","calendar:complete",
  "log:view","log:export"]'),
('内容编辑员', 'content_editor', '可编辑内容，无账号管理权限',
 '["space:add","space:edit","space:view",
  "item:add","item:edit","item:view",
  "exchange:add","exchange:edit","exchange:view",
  "plan:add","plan:edit","plan:view","plan:top",
  "calendar:add","calendar:edit","calendar:view","calendar:complete"]'),
('内部员工', 'internal_staff', '仅查看，无编辑权限',
 '["space:view","item:view","exchange:view","plan:view","calendar:view"]'),
('外部合伙人', 'external_partner', '仅查看对外展示内容',
 '["space:public:view","exchange:public:view","plan:public:view"]');

-- 初始化管理员用户（默认密码：Admin@123，测试账号密码：123456）
INSERT INTO sys_user (username, password, nickname, role_id, status) VALUES 
('admin', '$2a$10$c1sETs7o3JaoLzAPRzhUMOD8QgPnvgsvHLVfliJYwUftaSk59MUji', '超级管理员', 1, 1),
('19967308382', '$2a$10$d3rYuQSYbka.y9GnD8RaBeaH2h3DouaLud.yqa6XlGDbzlcD9.Yr6', '枫榕', 1, 1),
('editor', '$2a$10$c1sETs7o3JaoLzAPRzhUMOD8QgPnvgsvHLVfliJYwUftaSk59MUji', '内容编辑员', 2, 1),
('staff', '$2a$10$c1sETs7o3JaoLzAPRzhUMOD8QgPnvgsvHLVfliJYwUftaSk59MUji', '内部员工', 3, 1);