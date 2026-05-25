<template>
  <div class="activity-list">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>旧物活动管理</span>
          <div class="header-actions">
            <el-button type="success" @click="handleExport">
              <el-icon><Download /></el-icon>
              导出
            </el-button>
            <el-upload
              class="upload-btn"
              action="/api/exchange/batch-import"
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
            <el-button type="primary" @click="handleCreate">新建活动</el-button>
          </div>
        </div>
      </template>

      <div class="filter-container">
        <el-input
          v-model="queryParams.keyword"
          placeholder="搜索活动标题"
          style="width: 200px"
          @keyup.enter="handleQuery"
        />
        <el-select v-model="queryParams.status" placeholder="状态" style="width: 120px">
          <el-option label="全部" value="" />
          <el-option label="已发布" :value="1" />
          <el-option label="未发布" :value="0" />
        </el-select>
        <el-button type="primary" @click="handleQuery">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>

      <el-table :data="dataList" border style="width: 100%; margin-top: 20px" v-model:selection="selectedItems">
        <el-table-column type="selection" width="55" />
        <el-table-column type="index" label="序号" width="60" />
        <el-table-column prop="title" label="活动标题" min-width="200" />
        <el-table-column prop="slogan" label="活动口号" min-width="150" />
        <el-table-column prop="activityTime" label="活动时间" width="160" />
        <el-table-column prop="tags" label="标签" width="180">
          <template #default="{ row }">
            <el-tag v-for="tag in row.tags?.split(',')" :key="tag" size="small" style="margin-right: 4px">
              {{ tag }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="creator" label="创建者" width="120" />
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'">
              {{ row.status === 1 ? '已发布' : '未发布' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleView(row)">查看</el-button>
            <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
            <el-button link :type="row.status === 1 ? 'warning' : 'success'" @click="handleToggleStatus(row)">
              {{ row.status === 1 ? '下架' : '发布' }}
            </el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
            <el-button link type="primary" @click="handleAddItems(row)">添加物品</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="queryParams.page"
        v-model:page-size="queryParams.pageSize"
        :total="total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        style="margin-top: 20px; justify-content: flex-end"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </el-card>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="900px" @close="handleDialogClose">
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="120px">
        <el-form-item label="活动标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入活动标题" />
        </el-form-item>
        <el-form-item label="活动口号" prop="slogan">
          <el-input v-model="form.slogan" placeholder="请输入活动口号" />
        </el-form-item>
        <el-form-item label="活动时间" prop="activityTime">
          <el-date-picker v-model="form.activityTime" type="datetime" placeholder="选择活动时间" value-format="YYYY-MM-DD HH:mm:ss" />
        </el-form-item>
        <el-form-item label="活动标签" prop="tags">
          <el-input v-model="form.tags" placeholder="多个标签用逗号分隔" />
        </el-form-item>
        <el-form-item label="活动封面" prop="coverImages">
          <el-upload
            :action="'/api/upload/image'"
            :on-success="handleCoverUploadSuccess"
            :on-error="handleCoverUploadError"
            :on-remove="handleCoverRemove"
            :file-list="coverFileList"
            accept="image/*"
            list-type="picture-card"
            multiple
            :limit="5"
          >
            <el-icon size="24"><Plus /></el-icon>
          </el-upload>
          <div v-if="form.coverImages && form.coverImages.length > 0" class="cover-preview">
            <img v-for="(img, idx) in form.coverImages" :key="idx" :src="img" :alt="`封面${idx + 1}`" />
          </div>
        </el-form-item>
        <el-form-item label="活动理念" prop="concept">
          <el-input v-model="form.concept" type="textarea" :rows="3" placeholder="请输入活动理念" />
        </el-form-item>
        <el-form-item label="活动简介" prop="summary">
          <el-input v-model="form.summary" type="textarea" :rows="4" placeholder="请输入活动简介" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :label="0">未发布</el-radio>
            <el-radio :label="1">已发布</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="viewDialogVisible" title="活动详情" width="800px">
      <div v-if="currentActivity" class="activity-detail">
        <div class="cover-images">
          <img 
            v-for="(img, index) in (currentActivity.coverImages || [])" 
            :key="index" 
            :src="img" 
            :alt="`活动封面${index + 1}`" 
          />
        </div>
        <h2>{{ currentActivity.title }}</h2>
        <p class="slogan">{{ currentActivity.slogan }}</p>
        <div class="info-grid">
          <div class="info-item">
            <span class="label">活动时间：</span>
            <span>{{ currentActivity.activityTime }}</span>
          </div>
          <div class="info-item">
            <span class="label">活动标签：</span>
            <el-tag v-for="tag in currentActivity.tags?.split(',')" :key="tag" size="small">
              {{ tag }}
            </el-tag>
          </div>
        </div>
        <div class="section">
          <h3>活动理念</h3>
          <p>{{ currentActivity.concept }}</p>
        </div>
        <div class="section">
          <h3>活动简介</h3>
          <p>{{ currentActivity.summary }}</p>
        </div>
      </div>
    </el-dialog>

    <el-dialog v-model="addItemsDialogVisible" title="从置换库存选择物品" width="900px">
      <div class="dialog-header" style="margin-bottom: 15px; display: flex; align-items: center;">
        <el-input 
          v-model="inventoryQuery.keyword" 
          placeholder="搜索物品名称/编号" 
          style="width: 250px"
          @keyup.enter="loadInventory"
        />
        <el-select v-model="inventoryQuery.category" placeholder="分类" style="width: 150px; margin-left: 10px">
          <el-option label="全部" value="" />
          <el-option label="拍摄设备" value="拍摄设备" />
          <el-option label="办公设备" value="办公设备" />
          <el-option label="电子设备" value="电子设备" />
          <el-option label="其他" value="其他" />
        </el-select>
        <span style="margin-left: 20px; color: #666">已选择 {{ selectedInventoryItems.length }} 件</span>
      </div>
      
      <el-table 
        :data="inventoryList" 
        border 
        style="width: 100%" 
        :loading="loadingInventory"
        @selection-change="handleInventorySelectionChange"
      >
        <el-table-column type="selection" width="55" :selectable="row => !row.assigned" />
        <el-table-column prop="itemCode" label="物品编号" width="120" />
        <el-table-column prop="itemName" label="物品名称" width="150" />
        <el-table-column prop="category" label="分类" width="120" />
        <el-table-column prop="spec" label="规格型号" width="150" />
        <el-table-column prop="location" label="存放位置" width="150" />
        <el-table-column prop="createTime" label="入库时间" width="180" />
        <el-table-column prop="assigned" label="状态" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.assigned" type="warning">已分配</el-tag>
            <el-tag v-else type="success">可分配</el-tag>
          </template>
        </el-table-column>
      </el-table>
      
      <el-pagination
        v-model:current-page="inventoryQuery.page"
        v-model:page-size="inventoryQuery.pageSize"
        :total="inventoryTotal"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        style="margin-top: 15px; justify-content: flex-end"
        @size-change="loadInventory"
        @current-change="loadInventory"
      />
      
      <template #footer>
        <el-button @click="addItemsDialogVisible = false">取消</el-button>
        <el-button type="primary" :disabled="selectedInventoryItems.length === 0" @click="handleConfirmAddItems">
          确定添加 ({{ selectedInventoryItems.length }})
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Plus } from '@element-plus/icons-vue';
import { getActivities, createActivity, updateActivity, deleteActivity, publishActivity, unpublishActivity, getInventoryList, assignToActivity } from '@/api/exchange';

const queryParams = reactive({
  page: 1,
  pageSize: 10,
  keyword: '',
  status: ''
});

const dataList = ref([]);
const total = ref(0);
const dialogVisible = ref(false);
const viewDialogVisible = ref(false);
const currentActivity = ref(null);
const dialogTitle = ref('新建活动');
const formRef = ref(null);
const submitting = ref(false);
const selectedItems = ref([]);
const addItemsDialogVisible = ref(false);
const inventoryList = ref([]);
const selectedInventoryItems = ref([]);
const currentActivityForItems = ref(null);
const coverFileList = ref([]);
const loadingInventory = ref(false);
const inventoryTotal = ref(0);

const inventoryQuery = reactive({
  page: 1,
  pageSize: 10,
  keyword: '',
  category: ''
});

const form = reactive({
  id: null,
  title: '',
  slogan: '',
  activityTime: '',
  tags: '',
  coverImages: [],
  concept: '',
  summary: '',
  status: 0
});

const formRules = {
  title: [{ required: true, message: '请输入活动标题', trigger: 'blur' }],
  slogan: [{ required: true, message: '请输入活动口号', trigger: 'blur' }]
};

const loadData = async () => {
  try {
    const res = await getActivities(queryParams);
    if (res.code === 200) {
      dataList.value = res.data.list;
      total.value = res.data.total;
    }
  } catch (error) {
    console.error('加载数据失败:', error);
  }
};

const handleQuery = () => {
  queryParams.page = 1;
  loadData();
};

const handleReset = () => {
  queryParams.keyword = '';
  queryParams.status = '';
  handleQuery();
};

const handleCoverUploadSuccess = (response) => {
  if (response.code === 200) {
    if (!Array.isArray(form.coverImages)) {
      form.coverImages = [];
    }
    form.coverImages.push(response.data.url);
    coverFileList.value = form.coverImages.map(url => ({ url }));
    ElMessage.success('封面上传成功');
  } else {
    ElMessage.error(response.message || '封面上传失败');
  }
};

const handleCoverRemove = (file, fileList) => {
  const url = file.response?.data?.url || file.url;
  if (url && Array.isArray(form.coverImages)) {
    const index = form.coverImages.indexOf(url);
    if (index > -1) {
      form.coverImages.splice(index, 1);
    }
  }
};

const handleCoverUploadError = () => {
  ElMessage.error('封面上传失败');
};

const handleSizeChange = () => {
  loadData();
};

const handleCurrentChange = () => {
  loadData();
};

const handleCreate = () => {
  dialogTitle.value = '新建活动';
  resetForm();
  dialogVisible.value = true;
};

const handleEdit = (row) => {
  dialogTitle.value = '编辑活动';
  Object.assign(form, row);
  if (row.coverImages && Array.isArray(row.coverImages)) {
    form.coverImages = [...row.coverImages];
    coverFileList.value = row.coverImages.map(url => ({ url }));
  } else if (row.coverImage) {
    form.coverImages = [row.coverImage];
    coverFileList.value = [{ url: row.coverImage }];
  } else {
    form.coverImages = [];
    coverFileList.value = [];
  }
  dialogVisible.value = true;
};

const handleView = async (row) => {
  currentActivity.value = row;
  viewDialogVisible.value = true;
};

const handleToggleStatus = async (row) => {
  try {
    if (row.status === 1) {
      await ElMessageBox.confirm('确定要下架该活动吗？', '提示', { type: 'warning' });
      await unpublishActivity(row.id);
      ElMessage.success('下架成功');
    } else {
      await ElMessageBox.confirm('确定要发布该活动吗？', '提示', { type: 'warning' });
      await publishActivity(row.id);
      ElMessage.success('发布成功');
    }
    loadData();
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败');
    }
  }
};

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除该活动吗？', '警告', { type: 'warning' });
    await deleteActivity(row.id);
    ElMessage.success('删除成功');
    loadData();
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败');
    }
  }
};

const handleBatchDelete = async () => {
  try {
    await ElMessageBox.confirm(`确定要删除选中的 ${selectedItems.value.length} 个活动吗？`, '警告', { type: 'warning' });
    const ids = selectedItems.value.map(item => item.id).join(',');
    await deleteActivity(ids);
    ElMessage.success('批量删除成功');
    selectedItems.value = [];
    loadData();
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败');
    }
  }
};

const handleSubmit = async () => {
  try {
    await formRef.value.validate();
    submitting.value = true;
    if (form.id) {
      await updateActivity(form.id, form);
      ElMessage.success('更新成功');
    } else {
      await createActivity(form);
      ElMessage.success('创建成功');
    }
    dialogVisible.value = false;
    loadData();
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败');
    }
  } finally {
    submitting.value = false;
  }
};

const handleExport = () => {
  const link = document.createElement('a');
  link.href = '/api/export/activities';
  link.download = `旧物活动记录_${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

const handleImportSuccess = (response) => {
  if (response.code === 200) {
    ElMessage.success(`导入成功，共导入 ${response.data.count} 条数据`);
    loadData();
  } else {
    ElMessage.error(response.message || '导入失败');
  }
};

const handleImportError = (error) => {
  ElMessage.error('导入失败，请检查文件格式');
  console.error(error);
};

const loadInventory = async () => {
  loadingInventory.value = true;
  try {
    const res = await getInventoryList(inventoryQuery);
    if (res.code === 200) {
      inventoryList.value = res.data.list.map(item => ({
        ...item,
        assigned: item.activityId !== null && item.activityId !== undefined && item.activityId !== currentActivityForItems.value?.id
      }));
      inventoryTotal.value = res.data.total;
    }
  } catch (error) {
    console.error('加载库存失败:', error);
  } finally {
    loadingInventory.value = false;
  }
};

const handleAddItems = async (row) => {
  currentActivityForItems.value = row;
  selectedInventoryItems.value = [];
  inventoryQuery.page = 1;
  inventoryQuery.keyword = '';
  inventoryQuery.category = '';
  await loadInventory();
  addItemsDialogVisible.value = true;
};

const handleInventorySelectionChange = (val) => {
  selectedInventoryItems.value = val.filter(item => !item.assigned);
};

const handleConfirmAddItems = async () => {
  if (selectedInventoryItems.value.length === 0) {
    ElMessage.warning('请选择要添加的物品');
    return;
  }
  
  try {
    const itemIds = selectedInventoryItems.value.map(item => item.id);
    await assignToActivity(currentActivityForItems.value.id, { itemIds });
    ElMessage.success(`成功添加 ${selectedInventoryItems.value.length} 件物品`);
    addItemsDialogVisible.value = false;
    selectedInventoryItems.value = [];
    loadData();
  } catch (error) {
    ElMessage.error('添加失败');
    console.error(error);
  }
};

const resetForm = () => {
  Object.assign(form, {
    id: null,
    title: '',
    slogan: '',
    activityTime: '',
    tags: '',
    coverImage: '',
    concept: '',
    summary: '',
    status: 0
  });
};

const handleDialogClose = () => {
  formRef.value?.resetFields();
};

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.activity-list {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.upload-btn {
  display: inline-block;
}

.filter-container {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.cover-preview {
  margin-top: 10px;
}

.cover-preview img {
  max-width: 300px;
  max-height: 200px;
  border-radius: 8px;
}

.activity-detail {
  padding: 20px;
}

.activity-detail .cover-images {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 20px;
}

.activity-detail .cover-images img {
  width: calc(50% - 6px);
  max-height: 300px;
  object-fit: cover;
  border-radius: 8px;
}

.activity-detail h2 {
  text-align: center;
  margin: 20px 0 10px;
}

.activity-detail .slogan {
  text-align: center;
  color: #666;
  font-size: 16px;
  margin-bottom: 20px;
}

.activity-detail .info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
  margin-bottom: 20px;
  padding: 15px;
  background: #f5f5f5;
  border-radius: 8px;
}

.activity-detail .info-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.activity-detail .info-item .label {
  font-weight: bold;
  color: #333;
}

.activity-detail .section {
  margin-top: 20px;
}

.activity-detail .section h3 {
  margin-bottom: 10px;
  color: #333;
}

.activity-detail .section p {
  color: #666;
  line-height: 1.8;
}
</style>