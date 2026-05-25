<template>
  <div class="exchange-inventory">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>置换库存管理</span>
          <el-button type="warning" @click="refreshInventory">刷新</el-button>
        </div>
      </template>

      <el-table :data="inventoryList" style="width: 100%" v-loading="loading">
        <el-table-column prop="itemCode" label="物品编号" width="120" />
        <el-table-column prop="itemName" label="物品名称" width="150" />
        <el-table-column prop="category" label="分类" width="120" />
        <el-table-column label="状态" width="120">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">{{ getStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="入库时间" width="180" />
        <el-table-column label="关联活动" width="150">
          <template #default="{ row }">
            <span v-if="row.activityId">{{ getActivityName(row.activityId) }}</span>
            <span v-else class="text-gray">未分配</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button v-if="row.status === 'pending'" type="primary" size="small" link @click="handleAssign(row)">分配活动</el-button>
            <el-button v-if="row.status === 'assigned'" type="success" size="small" link @click="handleUnassign(row)">取消分配</el-button>
            <el-button type="danger" size="small" link @click="handleRemove(row)">移出库存</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div v-if="inventoryList.length === 0" class="empty-state">
        <el-empty description="暂无置换库存物品" />
      </div>
    </el-card>

    <el-dialog v-model="assignDialogVisible" title="分配到活动" width="450px">
      <el-form ref="assignFormRef" :model="assignForm" label-width="80px">
        <el-form-item label="选择活动" prop="activityId">
          <el-select v-model="assignForm.activityId" placeholder="请选择旧物活动" style="width: 100%">
            <el-option v-for="activity in availableActivities" :key="activity.id" :label="activity.title" :value="activity.id" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="assignDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleConfirmAssign">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>import { ref, reactive, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getInventoryList, assignToActivity, unassignFromActivity, removeFromInventory, getActivities } from '@/api/exchange';
const inventoryList = ref([]);
const availableActivities = ref([]);
const loading = ref(false);
const assignDialogVisible = ref(false);
const assignFormRef = ref(null);
const currentItem = ref(null);
const assignForm = reactive({
 activityId: null
});
const getStatusType = (status) => {
 const types = {
 pending: 'warning',
 assigned: 'success',
 exchanged: 'info'
 };
 return types[status] || 'default';
};
const getStatusText = (status) => {
 const texts = {
 pending: '待分配',
 assigned: '已分配',
 exchanged: '已置换'
 };
 return texts[status] || status;
};
const getActivityName = (activityId) => {
 const activity = availableActivities.value.find(a => a.id === activityId);
 return activity ? activity.title : '未知活动';
};
const loadInventory = async () => {
 loading.value = true;
 try {
 const res = await getInventoryList();
 inventoryList.value = res.data.list;
 }
 catch (err) {
 console.error(err);
 }
 finally {
 loading.value = false;
 }
};
const loadActivities = async () => {
 try {
 const res = await getActivities({ status: 1 });
 availableActivities.value = res.data.list;
 }
 catch (err) {
 console.error(err);
 }
};
const handleAssign = (item) => {
 currentItem.value = item;
 assignForm.activityId = null;
 assignDialogVisible.value = true;
};
const handleConfirmAssign = async () => {
 if (!assignForm.activityId) {
 ElMessage.warning('请选择活动');
 return;
 }
 try {
 await assignToActivity(assignForm.activityId, { itemIds: [currentItem.value.itemId] });
 ElMessage.success('分配成功');
 assignDialogVisible.value = false;
 loadInventory();
 }
 catch (err) {
 console.error(err);
 }
};
const handleUnassign = async (item) => {
 try {
 await unassignFromActivity(item.id);
 ElMessage.success('取消分配成功');
 loadInventory();
 }
 catch (err) {
 console.error(err);
 }
};
const handleRemove = async (item) => {
 try {
 await ElMessageBox.confirm(`确定要将「${item.itemName}」移出置换库存吗？`, '提示', {
 confirmButtonText: '确定',
 cancelButtonText: '取消',
 type: 'warning'
 });
 await removeFromInventory(item.id);
 ElMessage.success('移出成功');
 loadInventory();
 }
 catch (err) {
 if (err !== 'cancel') {
 console.error(err);
 }
 }
};
const refreshInventory = () => {
 loadInventory();
};
onMounted(() => {
 loadInventory();
 loadActivities();
});
</script>

<style scoped lang="scss">
.exchange-inventory {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .empty-state {
    padding: 40px;
  }
  
  .text-gray {
    color: #999;
  }
}
</style>