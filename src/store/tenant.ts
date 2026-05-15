import { defineStore } from 'pinia'
import { ref } from 'vue'

const tenantInfoState: any = {
  Id: 1,
  Name: '河南三硕智能科技有限公司',
  ShortId: '00000000',
}

export const useTenantStore = defineStore(
  'tenant',
  () => {
    const tenantShortId = ref<string>('00000000')

    const tenantInfo = ref<any>({ ...tenantInfoState })

    // 设置企业信息
    const setTenantInfo = (val: any) => {
      tenantInfo.value = val
    }

    const clearTenantInfo = () => {
      tenantInfo.value = { ...tenantInfoState }
      uni.removeStorageSync('tenant')
    }

    // 设置租户短Id
    const setTenantShortId = (val: string) => {
      console.log('设置租户短Id', val)
      tenantShortId.value = val
    }

    const hasTenantShortId = () => {
      return tenantShortId.value.length > 0
    }

    return {
      tenantInfo,
      tenantShortId,
      setTenantInfo,
      clearTenantInfo,
      setTenantShortId,
      hasTenantShortId,
    }
  },
  {
    persist: true,
  },
)
