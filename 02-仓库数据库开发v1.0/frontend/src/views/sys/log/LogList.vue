<template>
  <div class="log-list">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span class="title">日志管理</span>
          <el-button v-if="activeTab === 'operation'" type="success" @click="handleExport" :loading="exportLoading">
            <el-icon><Download /></el-icon>导出日志
          </el-button>
        </div>
      </template>

      <el-tabs v-model="activeTab" @tab-change="handleTabChange" style="margin-bottom: 15px">
        <el-tab-pane label="操作日志" name="operation">操作日志</el-tab-pane>
        <el-tab-pane label="登录日志" name="login">登录日志</el-tab-pane>
      </el-tabs>

      <!-- 操作日志搜索栏 -->
      <div v-if="activeTab === 'operation'" class="search-bar">
        <el-form :inline="true" :model="queryParams" class="demo-form-inline">
          <el-form-item label="操作模块">
            <el-select v-model="queryParams.module" placeholder="全部模块" clearable style="width: 150px">
              <el-option label="系统管理" value="系统管理" />
              <el-option label="空间管理" value="空间管理" />
              <el-option label="物品管理" value="物品管理" />
              <el-option label="旧物活动" value="旧物活动" />
              <el-option label="空间方案" value="空间方案" />
              <el-option label="日历运维" value="日历运维" />
              <el-option label="系统设置" value="系统设置" />
            </el-select>
          </el-form-item>
          <el-form-item label="操作动作">
            <el-select v-model="queryParams.action" placeholder="全部动作" clearable style="width: 120px">
              <el-option label="新增" value="新增" />
              <el-option label="修改" value="修改" />
              <el-option label="删除" value="删除" />
              <el-option label="发布" value="发布" />
              <el-option label="下架" value="下架" />
              <el-option label="导出" value="导出" />
              <el-option label="完成" value="完成" />
            </el-select>
          </el-form-item>
          <el-form-item label="关键词">
            <el-input v-model="queryParams.keyword" placeholder="操作人/详情/IP" clearable @keyup.enter="handleSearch" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="resetQuery">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 登录日志搜索栏 -->
      <div v-if="activeTab === 'login'" class="search-bar">
        <el-form :inline="true" :model="loginQueryParams" class="demo-form-inline">
          <el-form-item label="用户名">
            <el-input v-model="loginQueryParams.username" placeholder="请输入用户名" clearable style="width: 180px" />
          </el-form-item>
          <el-form-item label="登录状态">
            <el-select v-model="loginQueryParams.status" placeholder="全部状态" clearable style="width: 120px">
              <el-option label="成功" :value="1" />
              <el-option label="失败" :value="0" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleLoginSearch">查询</el-button>
            <el-button @click="resetLoginQuery">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 操作日志表格 -->
      <el-table v-if="activeTab === 'operation'" :data="operationLogList" style="width: 100%" v-loading="loading" border stripe>
        <el-table-column prop="username" label="操作人" width="120">
          <template #default="{ row }">
            <el-tag size="small" effect="plain">{{ row.username }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="module" label="操作模块" width="120">
          <template #default="{ row }">
            <span class="module-text">{{ row.module }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="action" label="操作动作" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getActionTagType(row.action)" size="small">{{ row.action }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="detail" label="详情内容" min-width="250" show-overflow-tooltip />
        <el-table-column prop="ip" label="IP地址" width="140" />
        <el-table-column label="操作时间" width="180" align="center" sortable>
          <template #default="{ row }">{{ formatTime(row.createTime) }}</template>
        </el-table-column>
      </el-table>

      <!-- 登录日志表格 -->
      <el-table v-if="activeTab === 'login'" :data="loginLogList" style="width: 100%" v-loading="loading" border stripe>
        <el-table-column prop="username" label="用户名" width="120">
          <template #default="{ row }">
            <el-tag size="small" effect="plain">{{ row.username }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="nickname" label="昵称" width="120" />
        <el-table-column prop="ip" label="IP地址" width="140" />
        <el-table-column label="登录状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">
              {{ row.status === 1 ? '成功' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="errorMessage" label="失败原因" min-width="200" show-overflow-tooltip />
        <el-table-column label="登录时间" width="180" align="center">
          <template #default="{ row }">{{ formatTime(row.createTime) }}</template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getLogList, exportLogs } from '@/api/sys/log'
import { getLoginLogList } from '@/api/sys/loginLog'
import { ElMessage } from 'element-plus'
import { Download } from '@element-plus/icons-vue'

const activeTab = ref('operation')
const operationLogList = ref([])
const loginLogList = ref([])
const total = ref(0)
const loading = ref(false)
const exportLoading = ref(false)

const queryParams = reactive({
  module: '',
  action: '',
  keyword: ''
})

const loginQueryParams = reactive({
  username: '',
  status: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 20
})

const fetchOperationLogs = async () => {
  loading.value = true
  try {
    const params = {
      ...queryParams,
      page: pagination.page,
      pageSize: pagination.pageSize
    }
    const res = await getLogList(params)
    operationLogList.value = res.data.list
    total.value = res.data.total
  } catch (err) {
    console.error('获取操作日志失败:', err)
  } finally {
    loading.value = false
  }
}

const fetchLoginLogs = async () => {
  loading.value = true
  try {
    const params = {
      ...loginQueryParams,
      page: pagination.page,
      pageSize: pagination.pageSize
    }
    const res = await getLoginLogList(params)
    loginLogList.value = res.data.list
    total.value = res.data.total
  } catch (err) {
    console.error('获取登录日志失败:', err)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchOperationLogs()
}

const handleLoginSearch = () => {
  pagination.page = 1
  fetchLoginLogs()
}

const resetQuery = () => {
  queryParams.module = ''
  queryParams.action = ''
  queryParams.keyword = ''
  handleSearch()
}

const resetLoginQuery = () => {
  loginQueryParams.username = ''
  loginQueryParams.status = ''
  handleLoginSearch()
}

const handleSizeChange = (val) => {
  pagination.pageSize = val
  activeTab.value === 'operation' ? fetchOperationLogs() : fetchLoginLogs()
}

const handleCurrentChange = (val) => {
  pagination.page = val
  activeTab.value === 'operation' ? fetchOperationLogs() : fetchLoginLogs()
}

const handleTabChange = () => {
  pagination.page = 1
  activeTab.value === 'operation' ? fetchOperationLogs() : fetchLoginLogs()
}

const handleExport = async () => {
  exportLoading.value = true
  try {
    const res = await exportLogs()
    const blob = new Blob([res], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    const date = new Date().toISOString().split('T')[0]
    link.setAttribute('download', `操作日志_${date}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    ElMessage.success('日志导出成功')
  } catch (err) {
    console.error('导出失败:', err)
    ElMessage.error('日志导出失败')
  } finally {
    exportLoading.value = false
  }
}

const getActionTagType = (action) => {
  const map = {
    '新增': 'success',
    '修改': 'warning',
    '删除': 'danger',
    '发布': 'primary',
    '下架': 'info',
    '导出': 'success',
    '完成': 'success'
  }
  return map[action] || ''
}

const formatTime = (dateStr) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}

onMounted(() => {
  fetchOperationLogs()
})
</script>

<style scoped lang="scss">
.log-list {
  padding: 20px;

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .title {
      font-size: 18px;
      font-weight: bold;
      color: #303133;
    }
  }

  .search-bar {
    margin-bottom: 20px;
    background: #f8f9fa;
    padding: 18px 18px 0;
    border-radius: 4px;
  }

  .module-text {
    color: #606266;
    font-weight: 500;
  }

  .pagination-container {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
}

:deep(.el-table) {
  .el-table__header-wrapper th {
    background-color: #f5f7fa;
    color: #606266;
    font-weight: bold;
  }
}
</style>
