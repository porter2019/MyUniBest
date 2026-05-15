import { defineStore } from 'pinia'
import { ref } from 'vue'
import {
  getUserPermissions,
} from '@/api/login'
import { useUserStore } from '@/store/user'

const userPermissionState: string[] = []

export const useUserPermission = defineStore(
  'permission',
  () => {
    const userPermissions = ref<string[]>([...userPermissionState])

    const setUserPermission = (val: string[]) => {
      console.log('设置用户权限', val)
      userPermissions.value = val
    }
    const clearUserPermission = () => {
      userPermissions.value = [...userPermissionState]
      uni.removeStorageSync('permission')
    }

    const fetchUserPermission = async () => {
      const res = await getUserPermissions()
      setUserPermission(res.Data)
      return res
    }

    function hasPermission(permission: string) {
    // 检查是否为超级租户专属权限
      const isSuperTenantOnly = permission.includes('SUPER_TENANT_ONLY') || permission.startsWith('super:')
      const userStore = useUserStore()
      // 如果是超级租户专属权限，但当前不是超级租户，则无权限
      if (isSuperTenantOnly && !userStore.userInfo?.TenantIsSuper) {
        return false
      }

      if (userPermissions.value.includes('ALL')) {
        return true
      }
      return userPermissions.value.includes(permission)
    }

    function auth(value: string | string[]) {
      let auth
      if (typeof value === 'string') {
      // 检查单个权限时也要考虑超级租户限制
        if (value !== '') {
          auth = hasPermission(value)
        }
        else {
          auth = true
        }
      }
      else {
        auth = value.length > 0 ? value.some(item => hasPermission(item)) : true
      }
      return auth
    }

    function authAll(value: string[]) {
      return value.length > 0 ? value.every(item => hasPermission(item)) : true
    }

    return {
      auth,
      authAll,
      hasPermission,
      userPermissions,
      setUserPermission,
      clearUserPermission,
      fetchUserPermission,
    }
  },
  {
    persist: true,
  },
)
