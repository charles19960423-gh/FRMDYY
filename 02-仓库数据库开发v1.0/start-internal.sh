#!/bin/bash

# 枫榕仓库管理系统 - 内网版启动脚本

echo "=========================================="
echo "  枫榕仓库管理系统 - 内网版启动中..."
echo "=========================================="
echo ""

# 检查 Docker 是否安装
if ! command -v docker &> /dev/null; then
    echo "❌ Docker 未安装，请先安装 Docker"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ docker-compose 未安装，请先安装 docker-compose"
    exit 1
fi

# 停止现有容器（如有）
echo "📦 正在停止现有容器..."
docker-compose -f docker-compose.internal.yml down 2>/dev/null

# 构建并启动服务
echo "🚀 正在启动服务..."
docker-compose -f docker-compose.internal.yml up -d --build

# 等待 MySQL 启动
echo "⏳ 等待数据库启动..."
sleep 10

# 检查容器状态
echo ""
echo "📊 容器状态："
docker-compose -f docker-compose.internal.yml ps

echo ""
echo "✅ 启动完成！"
echo "🌐 访问地址：http://localhost"
echo ""
echo "=========================================="
