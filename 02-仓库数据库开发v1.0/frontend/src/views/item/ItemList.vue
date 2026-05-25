<template>
  <div class="item-list">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>物品列表</span>
          <div class="header-actions">
            <el-button v-if="canExport" type="success" @click="handleExport">
              <el-icon><Download /></el-icon>
              导出
            </el-button>
            <el-button v-if="canEdit" type="warning" @click="showImportDialog = true">
              <el-icon><Upload /></el-icon>
              批量导入
            </el-button>
            <el-button v-if="selectedItems.length > 0" type="danger" @click="handleBatchDelete">
              <el-icon><Delete /></el-icon>
              批量删除 ({{ selectedItems.length }})
            </el-button>
            <el-button v-if="canEdit" type="primary" @click="handleCreate">
              <el-icon><Plus /></el-icon>
              新增物品
            </el-button>
          </div>
        </div>
      </template>

      <div class="search-bar">
        <el-input v-model="searchKeyword" placeholder="搜索物品名称/编号" style="width: 300px" clearable @change="fetchItems">
          <template #append>
            <el-button @click="fetchItems"><el-icon><Search /></el-icon></el-button>
          </template>
        </el-input>
        <el-select v-model="searchCategory" placeholder="请选择分类" clearable @change="fetchItems" style="width: 150px">
          <el-option v-for="cat in categories" :key="cat" :label="cat" :value="cat" />
        </el-select>
        <el-select v-model="searchStatus" placeholder="请选择状态" clearable @change="fetchItems" style="width: 120px">
          <el-option label="正常" :value="1" />
          <el-option label="闲置" :value="2" />
          <el-option label="维修" :value="3" />
          <el-option label="置换" :value="4" />
        </el-select>
      </div>

      <el-table :data="itemList" style="width: 100%" v-loading="loading" v-model:selection="selectedItems">
        <el-table-column type="selection" width="55" />
        <el-table-column label="物品图片" width="120">
          <template #default="{ row }">
            <el-image 
              v-if="getFirstImage(row.images)" 
              :src="getFirstImage(row.images)" 
              class="item-image" 
              fit="cover"
              preview-src-list="getImageList(row.images)"
            />
            <span v-else class="no-image">-</span>
          </template>
        </el-table-column>
        <el-table-column prop="itemCode" label="物品编号" width="120" />
        <el-table-column prop="itemName" label="物品名称" width="180" />
        <el-table-column prop="category" label="分类" width="120" />
        <el-table-column prop="spec" label="规格" width="150" />
        <el-table-column prop="quantity" label="数量" width="100" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">{{ getStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="存放位置" width="150">
          <template #default="{ row }">{{ row.space?.spaceName || '-' }}</template>
        </el-table-column>
        <el-table-column label="操作" width="180" v-if="canEdit">
          <template #default="{ row }">
            <el-button type="primary" size="small" link @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" size="small" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-if="total > 0"
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :total="total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next"
        @size-change="fetchItems"
        @current-change="fetchItems"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑物品' : '新增物品'"
      width="600px"
      @close="resetForm"
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-form-item label="物品名称" prop="itemName">
          <el-input v-model="formData.itemName" placeholder="请输入物品名称" />
        </el-form-item>
        <el-form-item label="物品编号" prop="itemCode">
          <el-input v-model="formData.itemCode" placeholder="请输入物品编号" :disabled="isEdit" />
        </el-form-item>
        <el-form-item label="分类" prop="category">
          <el-select v-model="formData.category" placeholder="请选择分类" style="width: 100%">
            <el-option v-for="cat in categories" :key="cat" :label="cat" :value="cat" />
          </el-select>
        </el-form-item>
        <el-form-item label="存放位置" prop="spaceId">
          <el-select v-model="formData.spaceId" placeholder="请选择存放位置" style="width: 100%">
            <el-option v-for="space in spaceList" :key="space.id" :label="space.spaceName" :value="space.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="规格" prop="spec">
          <el-input v-model="formData.spec" placeholder="请输入规格" />
        </el-form-item>
        <el-form-item label="数量" prop="quantity">
          <el-input v-model.number="formData.quantity" type="number" min="1" placeholder="请输入数量" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="formData.status">
            <el-radio :label="1">正常</el-radio>
            <el-radio :label="2">闲置</el-radio>
            <el-radio :label="3">维修</el-radio>
            <el-radio :label="4">置换</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="物品图片">
          <el-upload
            class="upload-demo"
            action="/api/upload/image"
            :headers="uploadHeaders"
            :multiple="true"
            :limit="5"
            :file-list="imageFileList"
            :on-success="handleImageUploadSuccess"
            :on-error="handleImageUploadError"
            :on-remove="handleImageRemove"
            list-type="picture-card"
          >
            <el-icon><Plus /></el-icon>
          </el-upload>
          <div style="color: #666; font-size: 12px; margin-top: 8px;">
            支持上传最多5张图片，支持JPG、PNG格式
          </div>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="formData.remark" type="textarea" :rows="3" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="showImportDialog"
      title="批量导入物品"
      width="600px"
      @close="resetImportForm"
    >
      <div class="import-form">
        <div class="form-item">
          <label class="form-label">Excel文件 <span class="required">*</span></label>
          <el-upload
            ref="excelUploadRef"
            class="excel-upload"
            action="#"
            :http-request="() => {}"
            :auto-upload="false"
            :on-change="handleExcelChange"
            accept=".xlsx,.xls,.csv"
            :limit="1"
          >
            <el-button type="primary" :disabled="importExcelFile">
              <el-icon><Upload /></el-icon>
              {{ importExcelFile ? importExcelFile.name : '选择Excel文件' }}
            </el-button>
          </el-upload>
        </div>
        
        <div class="form-item">
          <label class="form-label">物品图片（可选）</label>
          <el-upload
            ref="imageUploadRef"
            class="image-upload"
            action="#"
            :http-request="() => {}"
            :auto-upload="false"
            :on-change="handleImageChange"
            :on-remove="handleImportImageRemove"
            accept=".jpg,.jpeg,.png,.gif"
            :multiple="true"
            :limit="20"
            list-type="picture-card"
          >
            <el-icon><Plus /></el-icon>
          </el-upload>
          <p class="tip">提示：Excel中第10列填写图片文件名（不含扩展名），系统会自动匹配上传的图片</p>
        </div>
      </div>
      
      <template #footer>
        <el-button @click="showImportDialog = false">取消</el-button>
        <el-button type="primary" :loading="importing" @click="handleBatchImport">
          <el-icon><Upload /></el-icon>
          开始导入
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Upload } from '@element-plus/icons-vue'
import { getItemList, createItem, updateItem, deleteItem, getCategories, exportItems, setItemExchange, removeFromInventory } from '@/api/item'
import { getSpaceList } from '@/api/space'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

const itemList = ref([])
const categories = ref([])
const spaceList = ref([])
const total = ref(0)
const loading = ref(false)
const dialogVisible = ref(false)
const submitting = ref(false)
const isEdit = ref(false)
const formRef = ref(null)
const selectedItems = ref([])

const showImportDialog = ref(false)
const importing = ref(false)
const importExcelFile = ref(null)
const importImageFiles = ref([])
const excelUploadRef = ref(null)
const imageUploadRef = ref(null)

const searchKeyword = ref('')
const searchCategory = ref('')
const searchStatus = ref(null)

const pagination = reactive({
  page: 1,
  pageSize: 10
})

const getFirstImage = (images) => {
  if (!images) return null
  const imageList = typeof images === 'string' ? JSON.parse(images) : images
  if (Array.isArray(imageList) && imageList.length > 0) {
    const url = imageList[0]
    return url.startsWith('http') ? url : `${window.location.origin}${url}`
  }
  return null
}

const getImageList = (images) => {
  if (!images) return []
  const imageList = typeof images === 'string' ? JSON.parse(images) : images
  if (Array.isArray(imageList)) {
    return imageList.map(url => url.startsWith('http') ? url : `${window.location.origin}${url}`)
  }
  return []
}

const formData = reactive({
  id: null,
  itemName: '',
  itemCode: '',
  category: '',
  spec: '',
  quantity: 1,
  purchaseDate: null,
  spaceId: null,
  keeperId: null,
  status: 1,
  images: [],
  remark: ''
})

const imageFileList = ref([])

const formRules = {
  itemName: [{ required: true, message: '请输入物品名称', trigger: 'blur' }],
  itemCode: [{ required: true, message: '请输入物品编号', trigger: 'blur' }],
  category: [{ required: true, message: '请选择分类', trigger: 'change' }],
  quantity: [{ required: true, message: '请输入数量', trigger: 'blur' }, { type: 'number', min: 1, message: '数量必须大于0', trigger: 'blur' }]
}

const canEdit = computed(() => {
  return userStore.hasPermission('item:add') || userStore.hasPermission('item:edit')
})

const canExport = computed(() => {
  return userStore.hasPermission('item:export')
})

const uploadHeaders = computed(() => {
  try {
    const token = localStorage.getItem('token')
    return token ? { Authorization: `Bearer ${token}` } : {}
  } catch (e) {
    return {}
  }
})

const getStatusText = (status) => {
  const map = { 1: '正常', 2: '闲置', 3: '维修', 4: '置换' }
  return map[status] || ''
}

const getStatusType = (status) => {
  const map = { 1: 'success', 2: 'info', 3: 'warning', 4: 'danger' }
  return map[status] || ''
}

const fetchItems = async () => {
  loading.value = true
  try {
    const params = {
      ...pagination,
      keyword: searchKeyword.value,
      category: searchCategory.value,
      status: searchStatus.value
    }
    const res = await getItemList(params)
    itemList.value = res.data.list
    total.value = res.data.total
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
}

const fetchCategories = async () => {
  try {
    const res = await getCategories()
    categories.value = res.data
  } catch (err) {
    console.error(err)
  }
}

const fetchSpaces = async () => {
  try {
    const res = await getSpaceList({ page: 1, pageSize: 100 })
    spaceList.value = res.data.list || []
  } catch (err) {
    console.error(err)
  }
}

const handleCreate = () => {
  isEdit.value = false
  resetForm()
  dialogVisible.value = true
}

const handleEdit = (item) => {
  if (!item.id) {
    ElMessage.error('该物品没有有效的ID，无法编辑')
    return
  }
  isEdit.value = true
  Object.assign(formData, item)
  if (item.spaceId !== undefined) {
    formData.spaceId = item.spaceId
  } else if (item.space?.id) {
    formData.spaceId = item.space.id
  }
  
  imageFileList.value = []
  if (item.images && Array.isArray(item.images)) {
    item.images.forEach((url, index) => {
      imageFileList.value.push({
        uid: `img-${index}`,
        name: `图片${index + 1}`,
        status: 'done',
        url: url
      })
    })
  }
  
  dialogVisible.value = true
}

const handleDelete = async (item) => {
  try {
    await ElMessageBox.confirm(`确定要删除物品「${item.itemName}」吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteItem(item.id)
    ElMessage.success('删除成功')
    fetchItems()
  } catch (err) {
    if (err !== 'cancel') {
      console.error(err)
    }
  }
}

const handleBatchDelete = async () => {
  try {
    await ElMessageBox.confirm(`确定要删除选中的 ${selectedItems.value.length} 个物品吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    const ids = selectedItems.value.map(item => item.id).join(',')
    await deleteItem(ids)
    ElMessage.success('批量删除成功')
    selectedItems.value = []
    fetchItems()
  } catch (err) {
    if (err !== 'cancel') {
      console.error(err)
    }
  }
}

const handleImageUploadSuccess = (response, file, fileList) => {
  if (response.code === 200) {
    imageFileList.value = fileList
    if (!formData.images) {
      formData.images = []
    }
    formData.images.push(response.data.url)
  } else {
    ElMessage.error(response.message || '图片上传失败')
  }
}

const handleImageUploadError = (error) => {
  console.error('图片上传失败:', error)
  ElMessage.error('图片上传失败')
}

const handleImageRemove = (file, fileList) => {
  imageFileList.value = fileList
  const url = file.response?.data?.url || file.url
  if (url && formData.images) {
    const index = formData.images.indexOf(url)
    if (index > -1) {
      formData.images.splice(index, 1)
    }
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        if (isEdit.value) {
          const originalItem = itemList.value.find(item => item.id === formData.id)
          const originalStatus = originalItem ? originalItem.status : null
          
          if (formData.status === 4 && originalStatus !== 4) {
            await setItemExchange(formData.id)
            ElMessage.success('物品已加入置换库存')
          } else if (formData.status !== 4 && originalStatus === 4) {
            await removeFromInventory(formData.id)
            await updateItem(formData.id, formData)
            ElMessage.success('物品已移出置换库存')
          } else {
            await updateItem(formData.id, formData)
            ElMessage.success('更新成功')
          }
        } else {
          await createItem(formData)
          ElMessage.success('创建成功')
        }
        dialogVisible.value = false
        fetchItems()
      } catch (err) {
        console.error(err)
      } finally {
        submitting.value = false
      }
    }
  })
}

const handleExport = () => {
  exportItems()
}

const handleExcelChange = (file) => {
  importExcelFile.value = file.raw
}

const handleImageChange = (file) => {
  importImageFiles.value.push(file.raw)
}

const handleImportImageRemove = (file) => {
  const index = importImageFiles.value.indexOf(file.raw)
  if (index > -1) {
    importImageFiles.value.splice(index, 1)
  }
}

const resetImportForm = () => {
  importExcelFile.value = null
  importImageFiles.value = []
  excelUploadRef.value?.clearFiles()
  imageUploadRef.value?.clearFiles()
}

const handleBatchImport = async () => {
  if (!importExcelFile.value) {
    ElMessage.error('请先选择Excel文件')
    return
  }
  
  importing.value = true
  
  try {
    const token = localStorage.getItem('token')
    const formData = new FormData()
    formData.append('file', importExcelFile.value)
    
    importImageFiles.value.forEach((imageFile) => {
      formData.append('images', imageFile)
    })
    
    const response = await fetch('/api/item/batch-import', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    })
    
    const result = await response.json()
    
    if (result && result.code === 200) {
      const { successCount, failCount, errors } = result.data || { successCount: 0, failCount: 0, errors: [] }
      if (failCount > 0) {
        ElMessage.warning(`导入完成，成功${successCount}条，失败${failCount}条`)
        if (errors && errors.length > 0) {
          ElMessageBox.alert(errors.join('\n'), '失败详情', {
            type: 'warning',
            confirmButtonText: '知道了'
          })
        }
      } else {
        ElMessage.success(`导入成功，共${successCount}条`)
      }
      showImportDialog.value = false
      resetImportForm()
      fetchItems()
    } else {
      ElMessage.error(result?.message || '导入失败')
    }
  } catch (error) {
    ElMessage.error('导入失败，请检查文件格式')
    console.error(error)
  } finally {
    importing.value = false
  }
}

const resetForm = () => {
  formRef.value?.resetFields()
  Object.assign(formData, {
    id: null,
    itemName: '',
    itemCode: '',
    category: '',
    spec: '',
    purchaseDate: null,
    spaceId: null,
    keeperId: null,
    status: 1,
    images: [],
    remark: ''
  })
  imageFileList.value = []
}

onMounted(() => {
  fetchCategories()
  fetchSpaces()
  fetchItems()
})
</script>

<style scoped lang="scss">
.item-list {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .header-actions {
    display: flex;
    gap: 10px;
  }
  
  .search-bar {
    display: flex;
    gap: 16px;
    margin-bottom: 20px;
  }
  
  .upload-btn {
    display: inline-block;
  }
  
  .import-form {
    .form-item {
      margin-bottom: 24px;
    }
    
    .form-label {
      display: block;
      margin-bottom: 12px;
      font-weight: 500;
      
      .required {
        color: #f56c6c;
        margin-left: 4px;
      }
    }
    
    .excel-upload {
      display: inline-block;
    }
    
    .image-upload {
      margin-top: 8px;
    }
    
    .tip {
      margin-top: 8px;
      font-size: 12px;
      color: #909399;
    }
  }
}
</style>