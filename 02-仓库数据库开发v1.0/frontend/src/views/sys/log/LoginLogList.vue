<template>
  <div class="login-log-list">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span class="title">登录日志</span>
        </div>
      </template>

      <div class="search-bar">
        <el-form :inline="true" :model="queryParams" class="demo-form-inline">
          <el-form-item label="用户名">
            <el-input v-model="queryParams.username" placeholder="请输入用户名" clearable style="width: 180px" />
          </el-form-item>
          <el-form-item label="登录状态">
            <el-select v-model="queryParams.status" placeholder="全部状态" clearable style="width: 120px">
              <el-option label="成功" :value="1" />
              <el-option label="失败" :value="0" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="resetQuery">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <el-table :data="logList" style="width: 100%" v-loading="loading" border stripe>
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
import { getLoginLogList } from '@/api/sys/loginLog'

const logList = ref([])
const total = ref(0)
const loading = ref(false)

const queryParams = reactive({
  username: '',
  status: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 20
})

const fetchLogs = async () => {
  loading.value = true
  try {
    const params = {
      ...queryParams,
      page: pagination.page,
      pageSize: pagination.pageSize
    }
    const res = await getLoginLogList(params)
    logList.value = res.data.list
    total.value = res.data.total
  } catch (err) {
    console.error('获取登录日志失败:', err)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchLogs()
}

const resetQuery = () => {
  queryParams.username = ''
  queryParams.status = ''
  handleSearch()
}

const handleSizeChange = (val) => {
  pagination.pageSize = val
  fetchLogs()
}

const handleCurrentChange = (val) => {
  pagination.page = val
  fetchLogs()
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
  fetchLogs()
})
</script>

<style scoped lang="scss">
.login-log-list {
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