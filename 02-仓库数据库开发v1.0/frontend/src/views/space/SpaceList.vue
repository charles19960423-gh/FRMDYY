<template>
  <div class="space-list">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>空间列表</span>
          <div class="header-actions">
            <el-button-group class="layout-switch">
              <el-button 
                :type="layoutMode === 'list' ? 'primary' : 'default'" 
                @click="layoutMode = 'list'"
                title="列表视图"
              >
                <el-icon name="list" />
              </el-button>
              <el-button 
                :type="layoutMode === 'grid' ? 'primary' : 'default'" 
                @click="layoutMode = 'grid'"
                title="网格视图"
              >
                <el-icon name="grid" />
              </el-button>
              <el-button 
                :type="layoutMode === 'waterfall' ? 'primary' : 'default'" 
                @click="layoutMode = 'waterfall'"
                title="瀑布流视图"
              >
                <el-icon name="mosaic" />
              </el-button>
            </el-button-group>
            <div class="action-divider"></div>
            <el-button v-if="canEdit" type="success" @click="handleExport">
              <el-icon><Download /></el-icon>
              导出
            </el-button>
            <el-upload
              v-if="canEdit"
              class="upload-btn"
              action="/api/space/batch-import"
              :on-success="handleImportSuccess"
              :on-error="handleImportError"
              accept=".xlsx,.xls,.csv"
              :auto-upload="true"
            >
              <el-button type="warning">
                <el-icon><Upload /></el-icon>
                批量导入
              </el-button>
            </el-upload>
            <el-button v-if="selectedItems.length > 0" type="danger" @click="handleBatchDelete">
              <el-icon><Delete /></el-icon>
              批量删除 ({{ selectedItems.length }})
            </el-button>
            <el-button v-if="canEdit" type="primary" @click="handleCreate">
              <el-icon><Plus /></el-icon>
              新增空间
            </el-button>
          </div>
        </div>
      </template>

      <!-- 列表视图 -->
      <el-table 
        v-if="layoutMode === 'list'"
        :data="spaceList" 
        style="width: 100%" 
        v-loading="loading"
        v-model:selection="selectedItems"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="spaceName" label="空间名称" width="150" />
        <el-table-column label="空间图片" width="100">
          <template #default="{ row }">
            <el-image 
              v-if="row.images && row.images.length > 0"
              :src="row.images[0]" 
              fit="cover"
              class="space-thumb"
              lazy
            />
            <span v-else class="no-image">暂无图片</span>
          </template>
        </el-table-column>
        <el-table-column prop="location" label="位置" width="150" />
        <el-table-column prop="area" label="面积" width="100" />
        <el-table-column prop="applicableScene" label="适用场景" width="150" />
        <el-table-column prop="usage" label="空间用途" width="200" show-overflow-tooltip />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'warning'">
              {{ row.status === 1 ? '显示' : '隐藏' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" v-if="canEdit">
          <template #default="{ row }">
            <el-button type="primary" size="small" link @click="handleViewDetail(row)">详情</el-button>
            <el-button type="primary" size="small" link @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" size="small" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 网格视图 -->
      <div v-else-if="layoutMode === 'grid'" class="grid-view">
        <el-row :gutter="20" v-loading="loading">
          <el-col :span="8" v-for="item in spaceList" :key="item.id">
            <el-card class="space-card" hover>
              <div class="card-image-wrapper">
                <el-image 
                  v-if="item.images && item.images.length > 0"
                  :src="item.images[0]" 
                  :preview-src-list="item.images"
                  fit="cover"
                  class="card-image"
                />
                <div v-else class="no-image-large">暂无图片</div>
              </div>
              <div class="card-content">
                <h3 class="card-title">{{ item.spaceName }}</h3>
                <p class="card-meta">{{ item.location }} · {{ item.area }}</p>
                <p class="card-scene">{{ item.applicableScene }}</p>
                <el-tag :type="item.status === 1 ? 'success' : 'warning'" size="small">
                  {{ item.status === 1 ? '显示' : '隐藏' }}
                </el-tag>
                <div class="card-actions">
                  <el-button type="text" size="small" @click="handleViewDetail(item)">详情</el-button>
                  <el-button type="text" size="small" @click="handleEdit(item)">编辑</el-button>
                  <el-button type="text" size="small" @click="handleDelete(item)">删除</el-button>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>

      <!-- 瀑布流视图 -->
      <div v-else-if="layoutMode === 'waterfall'" class="waterfall-view" v-loading="loading">
        <div class="waterfall-column" v-for="(column, index) in 3" :key="index">
          <el-card 
            v-for="item in getWaterfallItems(index)" 
            :key="item.id" 
            class="waterfall-card"
            hover
            :style="{ marginBottom: '20px' }"
          >
            <div class="waterfall-image-wrapper">
              <el-image 
                v-if="item.images && item.images.length > 0"
                :src="item.images[0]" 
                :preview-src-list="item.images"
                fit="cover"
                class="waterfall-image"
              />
              <div v-else class="no-image-waterfall">暂无图片</div>
            </div>
            <div class="waterfall-content">
              <h3 class="waterfall-title">{{ item.spaceName }}</h3>
              <p class="waterfall-meta">{{ item.location }} · {{ item.area }}</p>
              <p class="waterfall-desc">{{ item.applicableScene }}</p>
              <el-tag :type="item.status === 1 ? 'success' : 'warning'" size="small">
                {{ item.status === 1 ? '显示' : '隐藏' }}
              </el-tag>
              <div class="waterfall-actions">
                <el-button type="text" size="small" @click="handleViewDetail(item)">详情</el-button>
                <el-button type="text" size="small" @click="handleEdit(item)">编辑</el-button>
              </div>
            </div>
          </el-card>
        </div>
      </div>

      <el-pagination
        v-if="total > 0"
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :total="total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next"
        @size-change="fetchSpaces"
        @current-change="fetchSpaces"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑空间' : '新增空间'"
      width="600px"
      @close="resetForm"
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-form-item label="空间名称" prop="spaceName">
          <el-input v-model="formData.spaceName" placeholder="请输入空间名称" />
        </el-form-item>
        <el-form-item label="空间图片" prop="images">
          <el-upload
            :action="'/api/upload/image'"
            :on-success="handleImageUploadSuccess"
            :on-error="handleImageUploadError"
            :file-list="imageFileList"
            accept="image/*"
            list-type="picture-card"
            multiple
            :limit="5"
          >
            <el-icon size="24"><Plus /></el-icon>
          </el-upload>
        </el-form-item>
        <el-form-item label="位置" prop="location">
          <el-input v-model="formData.location" placeholder="请输入位置" />
        </el-form-item>
        <el-form-item label="面积" prop="area">
          <el-input v-model="formData.area" placeholder="请输入面积" />
        </el-form-item>
        <el-form-item label="适用场景" prop="applicableScene">
          <el-input v-model="formData.applicableScene" placeholder="请输入适用场景" />
        </el-form-item>
        <el-form-item label="空间用途" prop="usage">
          <el-input v-model="formData.usage" type="textarea" :rows="3" placeholder="请输入空间用途" />
        </el-form-item>
        <el-form-item label="使用注意" prop="rules">
          <el-input v-model="formData.rules" type="textarea" :rows="3" placeholder="请输入使用注意事项" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="formData.status">
            <el-radio :label="1">显示</el-radio>
            <el-radio :label="0">隐藏</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="detailVisible"
      title="空间详情"
      width="600px"
    >
      <div class="space-detail">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="空间名称">{{ currentSpace?.spaceName }}</el-descriptions-item>
          <el-descriptions-item label="位置">{{ currentSpace?.location }}</el-descriptions-item>
          <el-descriptions-item label="面积">{{ currentSpace?.area }}</el-descriptions-item>
          <el-descriptions-item label="适用场景">{{ currentSpace?.applicableScene }}</el-descriptions-item>
          <el-descriptions-item label="空间用途">{{ currentSpace?.usage }}</el-descriptions-item>
          <el-descriptions-item label="使用注意">{{ currentSpace?.rules }}</el-descriptions-item>
          <el-descriptions-item label="状态">{{ currentSpace?.status === 1 ? '显示' : '隐藏' }}</el-descriptions-item>
        </el-descriptions>
      </div>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { getSpaceList, createSpace, updateSpace, deleteSpace, batchDeleteSpace } from '@/api/space'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

const spaceList = ref([])
const total = ref(0)
const loading = ref(false)
const dialogVisible = ref(false)
const detailVisible = ref(false)
const currentSpace = ref(null)
const submitting = ref(false)
const isEdit = ref(false)
const formRef = ref(null)
const selectedItems = ref([])
const imageFileList = ref([])
const layoutMode = ref('list')

const pagination = reactive({
  page: 1,
  pageSize: 10
})

const formData = reactive({
  id: null,
  spaceName: '',
  location: '',
  area: '',
  images: [],
  applicableScene: '',
  usage: '',
  rules: '',
  forbidden: '',
  leaderId: null,
  remark: '',
  status: 1
})

const formRules = {
  spaceName: [{ required: true, message: '请输入空间名称', trigger: 'blur' }]
}

const canEdit = computed(() => {
  return userStore.hasPermission('space:add') || userStore.hasPermission('space:edit')
})

const getWaterfallItems = (columnIndex) => {
  return spaceList.value.filter((_, index) => index % 3 === columnIndex)
}

const fetchSpaces = async () => {
  loading.value = true
  try {
    const res = await getSpaceList(pagination)
    spaceList.value = res.data.list
    total.value = res.data.total
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
}

const handleCreate = () => {
  isEdit.value = false
  resetForm()
  dialogVisible.value = true
}

const handleEdit = (item) => {
  isEdit.value = true
  Object.assign(formData, item)
  if (item.images && Array.isArray(item.images)) {
    imageFileList.value = item.images.map((img, index) => ({
      uid: index,
      name: `图片${index + 1}`,
      status: 'done',
      url: img
    }))
  } else {
    imageFileList.value = []
  }
  dialogVisible.value = true
}

const handleImageUploadSuccess = (response) => {
  if (response.code === 200) {
    formData.images = formData.images || []
    formData.images.push(response.data.url)
    imageFileList.value.push({
      uid: Date.now(),
      name: '图片',
      status: 'done',
      url: response.data.url
    })
  } else {
    ElMessage.error(response.message || '图片上传失败')
  }
}

const handleImageUploadError = () => {
  ElMessage.error('图片上传失败')
}

const handleDelete = async (item) => {
  try {
    await ElMessageBox.confirm(`确定要删除空间「${item.spaceName}」吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteSpace(item.id)
    ElMessage.success('删除成功')
    fetchSpaces()
  } catch (err) {
    if (err !== 'cancel') {
      console.error(err)
    }
  }
}

const handleBatchDelete = async () => {
  try {
    await ElMessageBox.confirm(`确定要删除选中的 ${selectedItems.value.length} 个空间吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    const ids = selectedItems.value.map(item => item.id)
    await batchDeleteSpace(ids)
    ElMessage.success('批量删除成功')
    selectedItems.value = []
    fetchSpaces()
  } catch (err) {
    if (err !== 'cancel') {
      console.error(err)
    }
  }
}

const handleViewDetail = (item) => {
  currentSpace.value = item
  detailVisible.value = true
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        if (isEdit.value) {
          await updateSpace(formData.id, formData)
          ElMessage.success('更新成功')
        } else {
          await createSpace(formData)
          ElMessage.success('创建成功')
        }
        dialogVisible.value = false
        fetchSpaces()
      } catch (err) {
        console.error(err)
      } finally {
        submitting.value = false
      }
    }
  })
}

const handleExport = async () => {
  try {
    const response = await fetch('/api/export/spaces', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })
    
    if (!response.ok) {
      throw new Error('导出失败')
    }
    
    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `空间列表_${new Date().toISOString().split('T')[0]}.xlsx`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    ElMessage.success('导出成功')
  } catch (err) {
    console.error('导出失败:', err)
    ElMessage.error('导出失败')
  }
}

const handleImportSuccess = (response) => {
  if (response.code === 200) {
    ElMessage.success(`导入成功，共导入 ${response.data.count} 条数据`)
    fetchSpaces()
  } else {
    ElMessage.error(response.message || '导入失败')
  }
}

const handleImportError = (error) => {
  ElMessage.error('导入失败，请检查文件格式')
  console.error(error)
}

const resetForm = () => {
  formRef.value?.resetFields()
  imageFileList.value = []
  Object.assign(formData, {
    id: null,
    spaceName: '',
    location: '',
    area: '',
    images: [],
    applicableScene: '',
    usage: '',
    rules: '',
    forbidden: '',
    leaderId: null,
    remark: '',
    status: 1
  })
}

onMounted(() => {
  fetchSpaces()
})
</script>

<style scoped lang="scss">
.space-list {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .header-actions {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  
  .layout-switch {
    button {
      width: 36px;
      height: 36px;
      padding: 0;
    }
  }
  
  .action-divider {
    width: 1px;
    height: 24px;
    background-color: #e5e7eb;
    margin: 0 12px;
  }
  
  .space-thumb {
    width: 60px;
    height: 60px;
    border-radius: 4px;
  }
  
  .no-image {
    display: inline-block;
    width: 60px;
    height: 60px;
    line-height: 60px;
    text-align: center;
    background-color: #f5f5f5;
    color: #999;
    font-size: 11px;
    border-radius: 4px;
  }
  
  /* 网格视图样式 */
  .grid-view {
    padding: 10px 0;
  }
  
  .space-card {
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    
    .card-image-wrapper {
      width: 100%;
      height: 180px;
      overflow: hidden;
    }
    
    .card-image {
      width: 100%;
      height: 100%;
    }
    
    .no-image-large {
      width: 100%;
      height: 180px;
      display: flex;
      align-items: center;
      justify-content: center;
      background-color: #f5f5f5;
      color: #999;
      font-size: 14px;
    }
    
    .card-content {
      padding: 12px;
      flex: 1;
      display: flex;
      flex-direction: column;
    }
    
    .card-title {
      font-size: 16px;
      font-weight: bold;
      margin: 0 0 8px 0;
      color: #333;
    }
    
    .card-meta {
      font-size: 13px;
      color: #666;
      margin: 0 0 6px 0;
    }
    
    .card-scene {
      font-size: 12px;
      color: #999;
      margin: 0 0 10px 0;
    }
    
    .card-actions {
      margin-top: auto;
      display: flex;
      gap: 10px;
      padding-top: 10px;
      border-top: 1px solid #eee;
    }
  }
  
  /* 瀑布流视图样式 */
  .waterfall-view {
    display: flex;
    gap: 20px;
    padding: 10px 0;
    
    .waterfall-column {
      flex: 1;
      display: flex;
      flex-direction: column;
    }
    
    .waterfall-card {
      border-radius: 8px;
      overflow: hidden;
    }
    
    .waterfall-image-wrapper {
      width: 100%;
    }
    
    .waterfall-image {
      width: 100%;
      max-height: 300px;
      object-fit: cover;
    }
    
    .no-image-waterfall {
      width: 100%;
      height: 200px;
      display: flex;
      align-items: center;
      justify-content: center;
      background-color: #f5f5f5;
      color: #999;
      font-size: 14px;
    }
    
    .waterfall-content {
      padding: 12px;
    }
    
    .waterfall-title {
      font-size: 15px;
      font-weight: bold;
      margin: 0 0 6px 0;
      color: #333;
    }
    
    .waterfall-meta {
      font-size: 12px;
      color: #666;
      margin: 0 0 4px 0;
    }
    
    .waterfall-desc {
      font-size: 12px;
      color: #999;
      margin: 0 0 10px 0;
    }
    
    .waterfall-actions {
      display: flex;
      gap: 10px;
      margin-top: 8px;
    }
  }
  
  .upload-btn {
    display: inline-block;
  }
}
</style>