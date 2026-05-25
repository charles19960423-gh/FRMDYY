<template>
  <div class="role-list">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>角色列表</span>
          <div class="header-actions">
            <el-button type="primary" @click="handleCreate">
              <el-icon><Plus /></el-icon>
              新增角色
            </el-button>
          </div>
        </div>
      </template>

      <el-table :data="roleList" style="width: 100%">
        <el-table-column prop="roleName" label="角色名称" width="150" />
        <el-table-column prop="roleCode" label="角色编码" width="150" />
        <el-table-column prop="description" label="描述" />
        <el-table-column label="权限数量" width="120">
          <template #default="{ row }">{{ row.permissions?.length || 0 }}</template>
        </el-table-column>
        <el-table-column label="创建时间" width="180">
          <template #default="{ row }">{{ row.createTime }}</template>
        </el-table-column>
        <el-table-column label="操作" width="180">
          <template #default="{ row }">
            <el-button type="primary" size="small" link @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" size="small" link @click="handleDelete(row)" :disabled="row.roleCode === 'super_admin'">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑角色' : '新增角色'"
      width="600px"
      @close="resetForm"
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-form-item label="角色名称" prop="roleName">
          <el-input v-model="formData.roleName" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="角色编码" prop="roleCode">
          <el-input v-model="formData.roleCode" placeholder="请输入角色编码" :disabled="isEdit" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="formData.description" placeholder="请输入角色描述" />
        </el-form-item>
        <el-form-item label="权限分配">
          <div class="permission-group">
            <div v-for="(group, module) in groupedPermissions" :key="module" class="permission-module">
              <div class="module-header">
                <el-checkbox 
                  :indeterminate="isModuleIndeterminate(module)" 
                  :checked="isModuleChecked(module)"
                  @change="toggleModule(module)"
                >
                  {{ module }}
                </el-checkbox>
              </div>
              <div class="permission-items">
                <el-checkbox 
                  v-for="perm in group" 
                  :key="perm.code" 
                  :label="perm.code"
                  v-model="formData.permissions"
                >
                  {{ perm.name.replace(module + '-', '') }}
                </el-checkbox>
              </div>
            </div>
          </div>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { Plus } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getRoleList, getPermissions, createRole, updateRole, deleteRole } from '@/api/sys/role'

const roleList = ref([])
const permissionList = ref([])
const dialogVisible = ref(false)
const isEdit = ref(false)
const submitting = ref(false)
const formRef = ref(null)

const formData = ref({
  id: null,
  roleName: '',
  roleCode: '',
  description: '',
  permissions: []
})

const formRules = {
  roleName: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
  roleCode: [{ required: true, message: '请输入角色编码', trigger: 'blur' }]
}

const groupedPermissions = computed(() => {
  const groups = {}
  permissionList.value.forEach(perm => {
    if (!groups[perm.module]) {
      groups[perm.module] = []
    }
    groups[perm.module].push(perm)
  })
  return groups
})

const isModuleChecked = (module) => {
  const modulePermissions = permissionList.value.filter(p => p.module === module)
  return modulePermissions.every(p => formData.value.permissions.includes(p.code))
}

const isModuleIndeterminate = (module) => {
  const modulePermissions = permissionList.value.filter(p => p.module === module)
  const checkedCount = modulePermissions.filter(p => formData.value.permissions.includes(p.code)).length
  return checkedCount > 0 && checkedCount < modulePermissions.length
}

const toggleModule = (module) => {
  const modulePermissions = permissionList.value.filter(p => p.module === module).map(p => p.code)
  if (isModuleChecked(module)) {
    formData.value.permissions = formData.value.permissions.filter(p => !modulePermissions.includes(p))
  } else {
    formData.value.permissions = [...new Set([...formData.value.permissions, ...modulePermissions])]
  }
}

const fetchRoles = async () => {
  try {
    const res = await getRoleList()
    roleList.value = res.data
  } catch (err) {
    console.error(err)
  }
}

const fetchPermissions = async () => {
  try {
    const res = await getPermissions()
    permissionList.value = res.data
  } catch (err) {
    console.error(err)
  }
}

const handleCreate = () => {
  isEdit.value = false
  resetForm()
  dialogVisible.value = true
}

const handleEdit = (role) => {
  isEdit.value = true
  formData.value = {
    id: role.id,
    roleName: role.roleName,
    roleCode: role.roleCode,
    description: role.description,
    permissions: role.permissions || []
  }
  dialogVisible.value = true
}

const handleDelete = async (role) => {
  try {
    await ElMessageBox.confirm(`确定要删除角色「${role.roleName}」吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteRole(role.id)
    ElMessage.success('删除成功')
    fetchRoles()
  } catch (err) {
    if (err !== 'cancel') {
      console.error(err)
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
          await updateRole(formData.value.id, formData.value)
          ElMessage.success('更新成功')
        } else {
          await createRole(formData.value)
          ElMessage.success('创建成功')
        }
        dialogVisible.value = false
        fetchRoles()
      } catch (err) {
        console.error(err)
        ElMessage.error(err.response?.data?.message || '操作失败')
      } finally {
        submitting.value = false
      }
    }
  })
}

const resetForm = () => {
  formRef.value?.resetFields()
  formData.value = {
    id: null,
    roleName: '',
    roleCode: '',
    description: '',
    permissions: []
  }
}

onMounted(() => {
  fetchRoles()
  fetchPermissions()
})
</script>

<style scoped lang="scss">
.role-list {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .header-actions {
    display: flex;
    gap: 10px;
  }

  .permission-group {
    max-height: 300px;
    overflow-y: auto;
  }

  .permission-module {
    margin-bottom: 16px;
    padding: 12px;
    background: #fafafa;
    border-radius: 8px;

    .module-header {
      font-weight: bold;
      margin-bottom: 8px;
    }

    .permission-items {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      padding-left: 24px;
    }
  }
}
</style>
