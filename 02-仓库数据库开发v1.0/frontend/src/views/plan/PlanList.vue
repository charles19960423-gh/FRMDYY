<template>
  <div class="plan-list">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>空间方案管理</span>
          <div class="header-actions">
            <el-button type="success" @click="handleExport">
              <el-icon><Download /></el-icon>
              导出
            </el-button>
            <el-upload
              class="upload-btn"
              action="/api/plan/batch-import"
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
            <el-button type="primary" @click="handleCreate">新建方案</el-button>
          </div>
        </div>
      </template>

      <div class="filter-container">
        <el-input
          v-model="queryParams.keyword"
          placeholder="搜索方案名称"
          style="width: 200px"
          @keyup.enter="handleQuery"
        />
        <el-select v-model="queryParams.category" placeholder="方案类型" style="width: 140px">
          <el-option label="全部" value="" />
          <el-option label="固定方案" value="fixed" />
          <el-option label="临时方案" value="temporary" />
        </el-select>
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
        <el-table-column prop="planName" label="方案名称" min-width="200" />
        <el-table-column prop="space.spaceName" label="关联空间" width="140" />
        <el-table-column prop="category" label="类型" width="120">
          <template #default="{ row }">
            <el-tag :type="row.category === 'fixed' ? 'success' : 'warning'">
              {{ row.category === 'fixed' ? '固定方案' : '临时方案' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="designTime" label="设计时间" width="120" />
        <el-table-column prop="isTop" label="置顶" width="80">
          <template #default="{ row }">
            <el-tag :type="row.isTop === 1 ? 'danger' : 'info'" size="small">
              {{ row.isTop === 1 ? '已置顶' : '-' }}
            </el-tag>
          </template>
        </el-table-column>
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
            <el-button link type="warning" @click="handleToggleTop(row)">
              {{ row.isTop === 1 ? '取消置顶' : '置顶' }}
            </el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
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
        <el-form-item label="方案名称" prop="planName">
          <el-input v-model="form.planName" placeholder="请输入方案名称" />
        </el-form-item>
        <el-form-item label="关联空间" prop="spaceId">
          <el-select v-model="form.spaceId" placeholder="请选择关联空间">
            <el-option v-for="space in spaceList" :key="space.id" :label="space.spaceName" :value="space.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="方案类型" prop="category">
          <el-radio-group v-model="form.category">
            <el-radio label="fixed">固定方案</el-radio>
            <el-radio label="temporary">临时方案</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="设计时间" prop="designTime">
          <el-date-picker v-model="form.designTime" type="date" placeholder="选择设计时间" value-format="YYYY-MM-DD" />
        </el-form-item>
        <el-form-item label="方案图片" prop="images">
          <el-upload
            :action="'/api/upload/image'"
            :on-success="handleImageUploadSuccess"
            :on-error="handleImageUploadError"
            :file-list="imageFileList"
            multiple
            accept="image/*"
            list-type="picture-card"
          >
            <el-icon size="24"><Plus /></el-icon>
          </el-upload>
          <div v-if="form.images && form.images.length > 0" class="image-preview">
            <img v-for="(img, idx) in form.images" :key="idx" :src="img" alt="预览" />
          </div>
        </el-form-item>
        <el-form-item label="布局描述" prop="layoutDesc">
          <el-input v-model="form.layoutDesc" type="textarea" :rows="3" placeholder="请输入布局描述" />
        </el-form-item>
        <el-form-item label="软装搭配" prop="softMatch">
          <el-input v-model="form.softMatch" type="textarea" :rows="2" placeholder="请输入软装搭配建议" />
        </el-form-item>
        <el-form-item label="设计理念" prop="designIdea">
          <el-input v-model="form.designIdea" type="textarea" :rows="3" placeholder="请输入设计理念" />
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
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="viewDialogVisible" title="方案详情" width="800px">
      <div v-if="currentPlan" class="plan-detail">
        <div class="image-gallery">
          <img v-for="(img, idx) in (currentPlan.images || [])" :key="idx" :src="img" alt="方案图片" />
        </div>
        <h2>{{ currentPlan.planName }}</h2>
        <div class="info-grid">
          <div class="info-item">
            <span class="label">关联空间：</span>
            <span>{{ currentPlan.space?.spaceName }}</span>
          </div>
          <div class="info-item">
            <span class="label">方案类型：</span>
            <el-tag :type="currentPlan.category === 'fixed' ? 'success' : 'warning'">
              {{ currentPlan.category === 'fixed' ? '固定方案' : '临时方案' }}
            </el-tag>
          </div>
          <div class="info-item">
            <span class="label">设计时间：</span>
            <span>{{ currentPlan.designTime }}</span>
          </div>
        </div>
        <div class="section">
          <h3>布局描述</h3>
          <p>{{ currentPlan.layoutDesc }}</p>
        </div>
        <div class="section">
          <h3>软装搭配</h3>
          <p>{{ currentPlan.softMatch }}</p>
        </div>
        <div class="section">
          <h3>设计理念</h3>
          <p>{{ currentPlan.designIdea }}</p>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Plus } from '@element-plus/icons-vue';
import { getPlans, createPlan, updatePlan, deletePlan, togglePlanTop } from '@/api/plan';
import { getSpaceList } from '@/api/space';

const queryParams = reactive({
  page: 1,
  pageSize: 10,
  keyword: '',
  category: '',
  status: ''
});

const dataList = ref([]);
const total = ref(0);
const spaceList = ref([]);
const dialogVisible = ref(false);
const viewDialogVisible = ref(false);
const currentPlan = ref(null);
const dialogTitle = ref('新建方案');
const formRef = ref(null);
const selectedItems = ref([]);

const form = reactive({
  id: null,
  planName: '',
  spaceId: null,
  category: 'fixed',
  designTime: '',
  images: [],
  layoutDesc: '',
  softMatch: '',
  designIdea: '',
  status: 1
});

const imageFileList = ref([]);

const formRules = {
  planName: [{ required: true, message: '请输入方案名称', trigger: 'blur' }],
  spaceId: [{ required: true, message: '请选择关联空间', trigger: 'change' }]
};

const handleImageUploadSuccess = (response) => {
  if (response.code === 200) {
    form.images.push(response.data.url);
    ElMessage.success('图片上传成功');
  } else {
    ElMessage.error(response.message || '图片上传失败');
  }
};

const handleImageUploadError = (error) => {
  ElMessage.error('图片上传失败：' + error.message);
};

const loadData = async () => {
  try {
    const res = await getPlans(queryParams);
    if (res.code === 200) {
      dataList.value = res.data.list;
      total.value = res.data.total;
    }
  } catch (error) {
    console.error('加载数据失败:', error);
  }
};

const loadSpaces = async () => {
  try {
    const res = await getSpaceList({ page: 1, pageSize: 100 });
    if (res.code === 200) {
      spaceList.value = res.data.list;
    }
  } catch (error) {
    console.error('加载空间列表失败:', error);
  }
};

const handleQuery = () => {
  queryParams.page = 1;
  loadData();
};

const handleReset = () => {
  queryParams.keyword = '';
  queryParams.category = '';
  queryParams.status = '';
  handleQuery();
};

const handleSizeChange = () => {
  loadData();
};

const handleCurrentChange = () => {
  loadData();
};

const handleCreate = () => {
  dialogTitle.value = '新建方案';
  resetForm();
  dialogVisible.value = true;
};

const handleEdit = (row) => {
  dialogTitle.value = '编辑方案';
  Object.assign(form, row);
  if (typeof form.images === 'string') {
    form.images = form.images ? form.images.split(',') : [];
  } else if (!Array.isArray(form.images)) {
    form.images = [];
  }
  dialogVisible.value = true;
};

const handleView = (row) => {
  currentPlan.value = row;
  viewDialogVisible.value = true;
};

const handleToggleTop = async (row) => {
  try {
    await ElMessageBox.confirm(
      row.isTop === 1 ? '确定要取消置顶吗？' : '确定要置顶该方案吗？',
      '提示',
      { type: 'warning' }
    );
    await togglePlanTop(row.id);
    ElMessage.success('操作成功');
    loadData();
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败');
    }
  }
};

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除该方案吗？', '警告', { type: 'warning' });
    await deletePlan(row.id);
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
    await ElMessageBox.confirm(`确定要删除选中的 ${selectedItems.value.length} 个方案吗？`, '警告', { type: 'warning' });
    const ids = selectedItems.value.map(item => item.id).join(',');
    await deletePlan(ids);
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
    const submitData = { ...form };
    if (submitData.id) {
      await updatePlan(submitData.id, submitData);
      ElMessage.success('更新成功');
    } else {
      await createPlan(submitData);
      ElMessage.success('创建成功');
    }
    dialogVisible.value = false;
    loadData();
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败');
    }
  }
};

const handleExport = () => {
  const link = document.createElement('a');
  link.href = '/api/export/plans?_t=' + Date.now();
  link.download = `空间方案记录_${new Date().toISOString().split('T')[0]}.xlsx`;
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

const resetForm = () => {
  Object.assign(form, {
    id: null,
    planName: '',
    spaceId: null,
    category: 'fixed',
    designTime: '',
    images: [],
    layoutDesc: '',
    softMatch: '',
    designIdea: '',
    status: 1
  });
  imageFileList.value = [];
};

const handleDialogClose = () => {
  formRef.value?.resetFields();
};

onMounted(() => {
  loadData();
  loadSpaces();
});
</script>

<style scoped>
.plan-list {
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

.image-preview {
  display: flex;
  gap: 10px;
  margin-top: 10px;
  flex-wrap: wrap;
}

.image-preview img {
  width: 100px;
  height: 100px;
  object-fit: cover;
  border-radius: 8px;
}

.plan-detail {
  padding: 20px;
}

.plan-detail .image-gallery {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
  margin-bottom: 20px;
}

.plan-detail .image-gallery img {
  width: 100%;
  height: 200px;
  object-fit: cover;
  border-radius: 8px;
}

.plan-detail h2 {
  text-align: center;
  margin: 20px 0;
}

.plan-detail .info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
  margin-bottom: 20px;
  padding: 15px;
  background: #f5f5f5;
  border-radius: 8px;
}

.plan-detail .info-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.plan-detail .info-item .label {
  font-weight: bold;
  color: #333;
}

.plan-detail .section {
  margin-top: 20px;
}

.plan-detail .section h3 {
  margin-bottom: 10px;
  color: #333;
}

.plan-detail .section p {
  color: #666;
  line-height: 1.8;
}
</style>