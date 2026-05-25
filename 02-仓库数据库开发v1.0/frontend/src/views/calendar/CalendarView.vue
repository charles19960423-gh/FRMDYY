<template>
  <div class="calendar-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <div class="month-nav">
            <el-button @click="prevMonth">
              <el-icon><ChevronLeft /></el-icon>
            </el-button>
            <span class="month-title">{{ currentYear }}年{{ currentMonth }}月</span>
            <el-button @click="nextMonth">
              <el-icon><ChevronRight /></el-icon>
            </el-button>
          </div>
          <div class="header-actions">
            <el-button type="success" @click="handleExport">
              <el-icon><Download /></el-icon>
              导出
            </el-button>
            <el-upload
              class="upload-btn"
              action="/api/calendar/batch-import"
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
            <div class="quick-actions">
              <el-button @click="createWeeklyMeeting" type="primary" size="small">
                <el-icon><Calendar /></el-icon>
                全年周例会
              </el-button>
              <el-button @click="createMonthlyReport" type="success" size="small">
                <el-icon><Document /></el-icon>
                全年月报
              </el-button>
              <el-button @click="createMonthlyMaintenance" type="warning" size="small">
                <el-icon><Wrench /></el-icon>
                全年维护
              </el-button>
              <el-button @click="clearWeeklyTasks" type="danger" size="small">
                <el-icon><Trash /></el-icon>
                清除每周任务
              </el-button>
              <el-button @click="clearMonthlyTasks" type="danger" size="small">
                <el-icon><Delete /></el-icon>
                清除每月任务
              </el-button>
              <el-button @click="clearYearlyTasks" type="danger" size="small">
                <el-icon><Delete /></el-icon>
                一键清除全年日历
              </el-button>
            </div>
            <el-button v-if="selectedTasksIds.length > 0" type="danger" @click="handleBatchDelete">
              <el-icon><Delete /></el-icon>
              批量删除 ({{ selectedTasksIds.length }})
            </el-button>
            <el-button type="primary" @click="handleCreate">新建任务</el-button>
          </div>
        </div>
      </template>

      <div class="calendar-container">
        <div class="week-header">
          <div v-for="day in weekDays" :key="day" class="day-header">{{ day }}</div>
        </div>
        <div class="calendar-grid">
          <div
            v-for="(day, index) in calendarDays"
            :key="index"
            :class="['calendar-day', { 'other-month': !day.currentMonth, 'today': day.isToday, 'selected': day.selected }]"
            @click="selectDate(day)"
          >
            <span class="day-number">{{ day.date }}</span>
            <div class="day-tasks">
              <div
                v-for="(task, idx) in getDayTasks(day).slice(0, 3)"
                :key="task.id"
                :class="['task-item', task.taskType, { 'completed': task.completed === 1 }]"
                @mouseenter="showTaskTooltip(task, $event)"
                @mouseleave="hideTaskTooltip"
              >
                <el-checkbox 
                  :checked="selectedTasksIds.includes(task.id)"
                  @change="(e) => handleTaskSelect(task.id, e)"
                  class="task-checkbox"
                />
                <span class="task-title" @click.stop="handleEdit(task)">{{ truncateTitle(task.title) }}</span>
              </div>
              <div v-if="getDayTasks(day).length > 3" class="more-tasks">
                +{{ getDayTasks(day).length - 3 }} 更多
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="tasks-section">
        <div class="section-header">
          <h3>{{ selectedDateText }}</h3>
          <div class="legend">
            <span><span class="legend-dot normal"></span> 常规任务</span>
            <span><span class="legend-dot maintenance"></span> 维护任务</span>
            <span><span class="legend-dot event"></span> 活动任务</span>
            <span><span class="legend-dot urgent"></span> 紧急任务</span>
          </div>
        </div>

        <div class="tasks-list-container">
          <div v-if="selectedTasks.length === 0" class="empty-tip">
            <el-empty description="该日期暂无任务" :image-size="60" />
          </div>

          <div v-else class="modern-task-list">
            <div
              v-for="task in selectedTasks"
              :key="task.id"
              :class="['modern-task-card', task.taskType, { completed: task.completed }]"
            >
              <div class="task-left-bar"></div>
              <div class="task-main-content">
                <div class="task-info-row">
                  <div class="task-time-type">
                    <span class="task-time-text">
                      <el-icon><Clock /></el-icon>
                      {{ task.time || '全天' }}
                    </span>
                    <span :class="['task-type-badge', task.taskType]">
                      {{ getTaskTypeText(task.taskType) }}
                    </span>
                  </div>
                  <div class="task-actions">
                    <el-checkbox 
                      :model-value="selectedTasksIds.includes(task.id)"
                      @change="(val) => handleTaskSelect(task.id, val)"
                    />
                    <el-dropdown trigger="click">
                      <span class="more-actions">
                        <el-icon><MoreFilled /></el-icon>
                      </span>
                      <template #header></template>
                      <template #dropdown>
                        <el-dropdown-menu>
                          <el-dropdown-item @click="toggleTaskComplete(task)">
                            {{ task.completed ? '标记未完成' : '标记已完成' }}
                          </el-dropdown-item>
                          <el-dropdown-item @click="handleEdit(task)">编辑任务</el-dropdown-item>
                          <el-dropdown-item divided @click="handleDelete(task)" style="color: #f56c6c">删除任务</el-dropdown-item>
                        </el-dropdown-menu>
                      </template>
                    </el-dropdown>
                  </div>
                </div>
                <div class="task-title-row">
                  <h4 class="task-title-text">{{ task.title }}</h4>
                  <el-tag v-if="task.completed" type="success" size="small" effect="dark">已完成</el-tag>
                </div>
                <div v-if="task.description" class="task-description">
                  {{ task.description }}
                </div>
                <div v-if="task.assignee" class="task-footer">
                  <span class="assignee-info">
                    <el-icon><User /></el-icon>
                    负责人：{{ task.assignee }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px" @close="handleDialogClose">
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="100px">
        <el-form-item label="任务标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入任务标题" />
        </el-form-item>
        <el-form-item label="任务日期" prop="date">
          <el-date-picker v-model="form.date" type="date" placeholder="选择日期" value-format="YYYY-MM-DD" />
        </el-form-item>
        <el-form-item label="任务时间" prop="time">
          <el-time-picker v-model="form.time" placeholder="选择时间" value-format="HH:mm" />
        </el-form-item>
        <el-form-item label="任务类型" prop="taskType">
          <el-select v-model="form.taskType" placeholder="请选择任务类型">
            <el-option label="常规任务" value="normal" />
            <el-option label="维护任务" value="maintenance" />
            <el-option label="活动任务" value="event" />
            <el-option label="紧急任务" value="urgent" />
          </el-select>
        </el-form-item>
        <el-form-item label="负责人" prop="assignee">
          <el-input v-model="form.assignee" placeholder="请输入负责人" />
        </el-form-item>
        <el-form-item label="任务描述" prop="description">
          <el-input v-model="form.description" type="textarea" :rows="3" placeholder="请输入任务描述" />
        </el-form-item>
        <el-form-item label="重复类型" prop="recurrence">
          <el-select v-model="form.recurrence" placeholder="请选择重复类型">
            <el-option label="不重复" value="none" />
            <el-option label="每周" value="weekly" />
            <el-option label="每月" value="monthly" />
          </el-select>
        </el-form-item>
        <el-form-item label="重复范围" prop="recurrenceScope">
          <el-select v-model="form.recurrenceScope" placeholder="请选择重复范围" :disabled="form.recurrence === 'none'">
            <el-option label="当前仅" value="single" />
            <el-option label="本月" value="month" />
            <el-option label="全年" value="year" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="form.id && form.groupId" label="关联修改">
          <el-checkbox v-model="form.updateFollowing">同步修改后续所有序列任务</el-checkbox>
          <div class="form-tip">开启后，将同时更新同组中当前及以后的所有任务内容</div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>

  <!-- 任务详情提示框 -->
  <div 
    v-if="tooltipTask" 
    class="task-tooltip"
    :style="{ left: tooltipPosition.x + 'px', top: tooltipPosition.y + 'px' }"
  >
    <div class="task-tooltip-title">{{ tooltipTask.title }}</div>
    <div class="task-tooltip-info">
      <div><span class="label">时间：</span>{{ tooltipTask.time || '全天' }}</div>
      <div><span class="label">负责人：</span>{{ tooltipTask.assignee || '未分配' }}</div>
      <div><span class="label">类型：</span>{{ getTaskTypeText(tooltipTask.taskType) }}</div>
      <div v-if="tooltipTask.description" class="description">
        <span class="label">描述：</span>{{ tooltipTask.description }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { 
  Clock, 
  User, 
  MoreFilled, 
  Plus, 
  ArrowLeft, 
  ArrowRight, 
  Delete, 
  Download
} from '@element-plus/icons-vue';
import { getTasksByMonth, createTask, updateTask, deleteTask, toggleComplete, clearAllYearTasks } from '@/api/calendar';

const currentYear = ref(new Date().getFullYear());
const currentMonth = ref(new Date().getMonth() + 1);
const selectedDate = ref(null);
const allTasks = ref([]);
const dialogVisible = ref(false);
const dialogTitle = ref('新建任务');
const formRef = ref(null);
const submitting = ref(false);
const selectedTasksIds = ref([]);

const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

const form = reactive({
  id: null,
  title: '',
  date: '',
  time: '',
  taskType: 'normal',
  assignee: '',
  description: '',
  recurrence: 'none',
  recurrenceScope: 'single',
  groupId: null,
  updateFollowing: false
});

const tooltipTask = ref(null);
const tooltipPosition = ref({ x: 0, y: 0 });

const formRules = {
  title: [{ required: true, message: '请输入任务标题', trigger: 'blur' }],
  date: [{ required: true, message: '请选择任务日期', trigger: 'change' }]
};

const calendarDays = computed(() => {
  const days = [];
  const firstDay = new Date(currentYear.value, currentMonth.value - 1, 1);
  const lastDay = new Date(currentYear.value, currentMonth.value, 0);
  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];

  const startDay = firstDay.getDay();
  const prevMonthLastDay = new Date(currentYear.value, currentMonth.value - 1, 0).getDate();

  for (let i = startDay - 1; i >= 0; i--) {
    days.push({
      date: prevMonthLastDay - i,
      fullDate: formatDate(currentYear.value, currentMonth.value - 1, prevMonthLastDay - i),
      currentMonth: false,
      isToday: false,
      selected: false
    });
  }

  for (let i = 1; i <= lastDay.getDate(); i++) {
    const fullDate = formatDate(currentYear.value, currentMonth.value, i);
    days.push({
      date: i,
      fullDate,
      currentMonth: true,
      isToday: fullDate === todayStr,
      selected: selectedDate.value === fullDate
    });
  }

  const remainingDays = 42 - days.length;
  for (let i = 1; i <= remainingDays; i++) {
    days.push({
      date: i,
      fullDate: formatDate(currentYear.value, currentMonth.value + 1, i),
      currentMonth: false,
      isToday: false,
      selected: false
    });
  }

  return days;
});

const selectedDateText = computed(() => {
  if (!selectedDate.value) {
    return '请选择日期查看任务';
  }
  return `${selectedDate.value} 的任务`;
});

const selectedTasks = computed(() => {
  if (!selectedDate.value) return [];
  return allTasks.value
    .filter(task => task.date === selectedDate.value)
    .sort((a, b) => {
      if (a.completed !== b.completed) return a.completed - b.completed;
      return (a.time || '24:00').localeCompare(b.time || '24:00');
    });
});

function formatDate(year, month, day) {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function getDayTasks(day) {
  return allTasks.value.filter(task => task.date === day.fullDate);
}

function truncateTitle(title) {
  if (!title) return '';
  return title.length > 10 ? title.slice(0, 10) + '...' : title;
}

const showTaskTooltip = (task, event) => {
  tooltipTask.value = task;
  tooltipPosition.value = { 
    x: event.clientX + 10, 
    y: event.clientY + 10 
  };
};

const hideTaskTooltip = () => {
  tooltipTask.value = null;
};

function getTaskTypeText(type) {
  const map = {
    normal: '常规',
    maintenance: '维护',
    event: '活动',
    urgent: '紧急'
  };
  return map[type] || type;
}

const prevMonth = () => {
  if (currentMonth.value === 1) {
    currentYear.value--;
    currentMonth.value = 12;
  } else {
    currentMonth.value--;
  }
  loadTasks();
};

const nextMonth = () => {
  if (currentMonth.value === 12) {
    currentYear.value++;
    currentMonth.value = 1;
  } else {
    currentMonth.value++;
  }
  loadTasks();
};

const selectDate = (day) => {
  selectedDate.value = day.fullDate;
  selectedTasksIds.value = [];
};

const loadTasks = async () => {
  try {
    const res = await getTasksByMonth({ year: currentYear.value, month: currentMonth.value });
    allTasks.value = res.data;
  } catch (error) {
    console.error('加载任务失败:', error);
  }
};

const handleCreate = () => {
  dialogTitle.value = '新建任务';
  resetForm();
  form.date = selectedDate.value || new Date().toISOString().split('T')[0];
  dialogVisible.value = true;
};

const createWeeklyMeeting = () => {
  dialogTitle.value = '新建全年周例会';
  resetForm();
  form.title = '周例会';
  form.date = new Date().toISOString().split('T')[0];
  form.time = '10:00';
  form.taskType = 'normal';
  form.assignee = '全员';
  form.description = '每周工作汇报和计划讨论';
  form.recurrence = 'weekly';
  form.recurrenceScope = 'year';
  dialogVisible.value = true;
};

const createMonthlyReport = () => {
  dialogTitle.value = '新建全年月度报告';
  resetForm();
  form.title = '月度报告';
  form.date = new Date().toISOString().split('T')[0];
  form.time = '09:00';
  form.taskType = 'normal';
  form.assignee = '各部门负责人';
  form.description = '月度工作总结报告提交';
  form.recurrence = 'monthly';
  form.recurrenceScope = 'year';
  dialogVisible.value = true;
};

const createMonthlyMaintenance = () => {
  dialogTitle.value = '新建全年设备维护';
  resetForm();
  form.title = '设备维护';
  form.date = new Date().toISOString().split('T')[0];
  form.time = '09:00';
  form.taskType = 'maintenance';
  form.assignee = '运维人员';
  form.description = '设备例行检查和维护';
  form.recurrence = 'monthly';
  form.recurrenceScope = 'year';
  dialogVisible.value = true;
};

const handleEdit = (task) => {
  dialogTitle.value = '编辑任务';
  resetForm();
  Object.assign(form, task);
  form.updateFollowing = false; // 每次打开编辑时默认不勾选同步
  dialogVisible.value = true;
};

const handleDelete = async (task) => {
  try {
    await ElMessageBox.confirm('确定要删除该任务吗？', '警告', { type: 'warning' });
    await deleteTask(task.id);
    ElMessage.success('删除成功');
    loadTasks();
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败');
    }
  }
};

const handleTaskSelect = (taskId, event) => {
  if (event) {
    const index = selectedTasksIds.value.indexOf(taskId);
    if (index > -1) {
      selectedTasksIds.value.splice(index, 1);
    } else {
      selectedTasksIds.value.push(taskId);
    }
  }
};

const clearSelection = () => {
  selectedTasksIds.value = [];
};

const handleBatchDelete = async () => {
  try {
    await ElMessageBox.confirm(`确定删除选中的 ${selectedTasksIds.value.length} 个任务？`, '警告', { type: 'warning' });
    for (const id of selectedTasksIds.value) {
      await deleteTask(id);
    }
    ElMessage.success(`成功删除 ${selectedTasksIds.value.length} 个任务`);
    selectedTasksIds.value = [];
    loadTasks();
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败');
    }
  }
};

const clearWeeklyTasks = async () => {
  const weeklyTasks = allTasks.value.filter(t => t.recurrence === 'weekly');
  if (weeklyTasks.length === 0) {
    ElMessage.info('没有每周重复任务');
    return;
  }
  
  try {
    await ElMessageBox.confirm(`确定删除所有 ${weeklyTasks.length} 个每周重复任务？`, '警告', { type: 'warning' });
    for (const task of weeklyTasks) {
      await deleteTask(task.id);
    }
    ElMessage.success(`成功删除 ${weeklyTasks.length} 个每周任务`);
    loadTasks();
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败');
    }
  }
};

const clearMonthlyTasks = async () => {
  const monthlyTasks = allTasks.value.filter(t => t.recurrence === 'monthly');
  if (monthlyTasks.length === 0) {
    ElMessage.info('没有每月重复任务');
    return;
  }
  
  try {
    await ElMessageBox.confirm(`确定删除所有 ${monthlyTasks.length} 个每月重复任务？`, '警告', { type: 'warning' });
    for (const task of monthlyTasks) {
      await deleteTask(task.id);
    }
    ElMessage.success(`成功删除 ${monthlyTasks.length} 个每月任务`);
    loadTasks();
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败');
    }
  }
};

const clearYearlyTasks = async () => {
  try {
    await ElMessageBox.confirm(`确定要清除 ${currentYear.value} 年的所有日历内容吗？此操作不可撤销！`, '极其重要提示', {
      confirmButtonText: '确定清除',
      cancelButtonText: '取消',
      type: 'error'
    });
    
    const res = await clearAllYearTasks(currentYear.value);
    ElMessage.success(res.message);
    loadTasks();
  } catch (error) {
    if (error !== 'cancel') {
      console.error('清除全年任务失败:', error);
      ElMessage.error('清除失败');
    }
  }
};

const toggleTaskComplete = async (task) => {
  try {
    const res = await toggleComplete(task.id);
    task.completed = res.data.completed;
    ElMessage.success(task.completed === 1 ? '已标记为完成' : '已标记为未完成');
    loadTasks();
  } catch (error) {
    console.error('更新任务状态失败:', error);
    ElMessage.error('更新状态失败');
  }
};

const handleSubmit = async () => {
  try {
    await formRef.value.validate();
    submitting.value = true;
    if (form.id) {
      await updateTask(form.id, form);
      ElMessage.success('更新成功');
    } else {
      await createTask(form);
      ElMessage.success('创建成功');
    }
    dialogVisible.value = false;
    loadTasks();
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
  link.href = `/api/export/tasks?year=${currentYear.value}&month=${currentMonth.value}`;
  link.download = `日历任务_${currentYear.value}年${currentMonth.value}月.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

const handleImportSuccess = (response) => {
  if (response.code === 200) {
    ElMessage.success(`导入成功，共导入 ${response.data.count} 条数据`);
    loadTasks();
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
    title: '',
    date: '',
    time: '',
    taskType: 'normal',
    assignee: '',
    description: '',
    recurrence: 'none',
    recurrenceScope: 'single',
    groupId: null,
    updateFollowing: false
  });
};

const handleDialogClose = () => {
  formRef.value?.resetFields();
};

onMounted(() => {
  selectedDate.value = new Date().toISOString().split('T')[0];
  loadTasks();
});
</script>

<style scoped>
.calendar-page {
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

.month-nav {
  display: flex;
  align-items: center;
  gap: 15px;
}

.month-title {
  font-size: 18px;
  font-weight: bold;
}

.calendar-container {
  margin-top: 20px;
}

.week-header {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  background: #f5f5f5;
  padding: 10px;
  border-radius: 8px 8px 0 0;
}

.day-header {
  text-align: center;
  font-weight: bold;
  color: #666;
}

.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
  background: #eee;
  padding: 2px;
  border-radius: 0 0 8px 8px;
}

.calendar-day {
  background: #fff;
  aspect-ratio: 1;
  display: flex;
  flex-direction: column;
  padding: 8px;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
}

.calendar-day:hover {
  background: #f0f5ff;
}

.calendar-day.other-month {
  color: #ccc;
}

.calendar-day.today {
  background: #e94560;
  color: #fff;
}

.calendar-day.selected {
  background: #409eff;
  color: #fff;
}

.day-number {
  font-size: 16px;
}

.tasks-section {
  margin-top: 30px;
}

/* 现代任务列表样式 */
.modern-task-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-top: 10px;
}

.modern-task-card {
  display: flex;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
  overflow: hidden;
  transition: transform 0.2s, box-shadow 0.2s;
  border: 1px solid #ebeef5;
}

.modern-task-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px 0 rgba(0, 0, 0, 0.1);
}

.task-left-bar {
  width: 6px;
  flex-shrink: 0;
}

.modern-task-card.normal .task-left-bar { background: #67c23a; }
.modern-task-card.maintenance .task-left-bar { background: #409eff; }
.modern-task-card.event .task-left-bar { background: #e6a23c; }
.modern-task-card.urgent .task-left-bar { background: #f56c6c; }

.task-main-content {
  flex: 1;
  padding: 15px 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.task-info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.task-time-type {
  display: flex;
  align-items: center;
  gap: 12px;
}

.task-time-text {
  font-size: 13px;
  color: #909399;
  display: flex;
  align-items: center;
  gap: 4px;
}

.task-type-badge {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 10px;
  font-weight: 500;
}

.task-type-badge.normal { background: #f0f9eb; color: #67c23a; border: 1px solid #e1f3d8; }
.task-type-badge.maintenance { background: #ecf5ff; color: #409eff; border: 1px solid #d9ecff; }
.task-type-badge.event { background: #fdf6ec; color: #e6a23c; border: 1px solid #faecd8; }
.task-type-badge.urgent { background: #fef0f0; color: #f56c6c; border: 1px solid #fde2e2; }

.task-actions {
  display: flex;
  align-items: center;
  gap: 15px;
}

.more-actions {
  cursor: pointer;
  color: #909399;
  font-size: 18px;
  padding: 4px;
  border-radius: 4px;
  transition: background 0.2s;
}

.more-actions:hover {
  background: #f5f7fa;
  color: #409eff;
}

.task-title-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.task-title-text {
  margin: 0;
  font-size: 16px;
  color: #303133;
  font-weight: 600;
}

.modern-task-card.completed {
  opacity: 0.7;
}

.modern-task-card.completed .task-title-text {
  text-decoration: line-through;
  color: #909399;
}

.task-description {
  font-size: 13px;
  color: #606266;
  line-height: 1.6;
  background: #f8f9fa;
  padding: 8px 12px;
  border-radius: 4px;
}

.task-footer {
  margin-top: 4px;
}

.assignee-info {
  font-size: 12px;
  color: #909399;
  display: flex;
  align-items: center;
  gap: 4px;
}

/* 优化日历格子内的小标签 */
.day-tasks {
  display: flex;
  flex-direction: column;
  gap: 3px;
  margin-top: 6px;
  overflow: hidden;
}

.task-item {
  padding: 2px 6px;
  border-radius: 12px;
  font-size: 11px;
  border: 1px solid transparent;
  display: flex;
  align-items: center;
  gap: 4px;
}

.task-item.normal { background: #f0f9eb; color: #67c23a; border-color: #e1f3d8; }
.task-item.maintenance { background: #ecf5ff; color: #409eff; border-color: #d9ecff; }
.task-item.event { background: #fdf6ec; color: #e6a23c; border-color: #faecd8; }
.task-item.urgent { background: #fef0f0; color: #f56c6c; border-color: #fde2e2; }

.task-item.completed {
  opacity: 0.5;
  text-decoration: line-through;
}

.task-checkbox {
  transform: scale(0.8);
}

.more-tasks {
  font-size: 10px;
  color: #999;
  padding: 1px 4px;
}

.form-tip {
  font-size: 12px;
  color: #f56c6c;
  line-height: 1.4;
  margin-top: 4px;
}

/* 任务提示框 */
.task-tooltip {
  position: fixed;
  background: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  padding: 12px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  z-index: 9999;
  min-width: 200px;
  max-width: 300px;
}

.task-tooltip-title {
  font-weight: bold;
  margin-bottom: 8px;
  font-size: 14px;
  color: #333;
}

.task-tooltip-info {
  font-size: 12px;
  color: #666;
  line-height: 1.6;
}

.task-tooltip-info .label {
  color: #999;
}

.task-tooltip-info .description {
  margin-top: 4px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.section-header h3 {
  margin: 0;
  font-size: 16px;
}

.legend {
  display: flex;
  gap: 20px;
  font-size: 14px;
}

.legend-dot {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  margin-right: 5px;
}

/* 优化图例样式 */
.legend-dot.normal { background: #67c23a; }
.legend-dot.maintenance { background: #409eff; }
.legend-dot.event { background: #e6a23c; }
.legend-dot.urgent { background: #f56c6c; }

.empty-tip {
  text-align: center;
  color: #999;
  padding: 20px;
}
</style>