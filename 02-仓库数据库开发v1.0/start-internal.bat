@echo off
chcp 65001 > nul
echo ==========================================
echo   枫榕仓库管理系统 - 内网版启动中...
echo ==========================================
echo.

REM 检查 Docker 是否安装
where docker >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker 未安装，请先安装 Docker
    pause
    exit /b 1
)

where docker-compose >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ docker-compose 未安装，请先安装 docker-compose
    pause
    exit /b 1
)

REM 停止现有容器（如有）
echo 📦 正在停止现有容器...
docker-compose -f docker-compose.internal.yml down

REM 构建并启动服务
echo 🚀 正在启动服务...
docker-compose -f docker-compose.internal.yml up -d --build

REM 等待 MySQL 启动
echo ⏳ 等待数据库启动...
timeout /t 10 /nobreak > nul

REM 检查容器状态
echo.
echo 📊 容器状态：
docker-compose -f docker-compose.internal.yml ps

echo.
echo ✅ 启动完成！
echo 🌐 访问地址：http://localhost
echo.
echo ==========================================
pause
