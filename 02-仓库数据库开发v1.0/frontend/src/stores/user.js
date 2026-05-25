import { defineStore } from 'pinia'
import { ref } from 'vue'
import { login as loginApi, logout as logoutApi, getCurrentUser } from '@/api/sys/auth'

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem('token') || '')
  const userInfo = ref(localStorage.getItem('userInfo') ? JSON.parse(localStorage.getItem('userInfo')) : null)

  const login = async (loginForm) => {
    const res = await loginApi(loginForm)
    token.value = res.data.token
    userInfo.value = res.data.user
    localStorage.setItem('token', res.data.token)
    localStorage.setItem('userInfo', JSON.stringify(res.data.user))
    return res
  }

  const logout = async () => {
    try {
      await logoutApi()
    } catch (e) {
      console.log(e)
    } finally {
      token.value = ''
      userInfo.value = null
      localStorage.removeItem('token')
      localStorage.removeItem('userInfo')
    }
  }

  const getUserInfo = async () => {
    const res = await getCurrentUser()
    userInfo.value = res.data
    localStorage.setItem('userInfo', JSON.stringify(res.data))
    return res
  }

  const hasPermission = (permission) => {
    if (!userInfo.value?.role?.permissions) return false
    if (userInfo.value.role.roleCode === 'super_admin') return true
    return userInfo.value.role.permissions.includes(permission)
  }

  return {
    token,
    userInfo,
    login,
    logout,
    getUserInfo,
    hasPermission
  }
})