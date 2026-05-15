<script lang="ts" setup>
import { isH5, isMp } from '@uni-helper/uni-env'
// import { useMessage, useToast } from 'wot-design-uni'
import { http } from '@/http/http'
import { useTenantStore } from '@/store/tenant'
import { useTokenStore } from '@/store/token'
import { RegEx_CellPhone } from '@/utils/const'
import { debounce } from '@/utils/debounce'

definePage({
  style: {
    navigationStyle: 'custom',
  },
})

// const toast = useToast()
// const message = useMessage()

const tenantStore = useTenantStore()

// ---------- 登录 ----------
const formRef = ref()
const formData = reactive<{
  CellPhone: string
  CellPhone2: string
}>({
  CellPhone: '', // '14000000001',
  CellPhone2: '', // '14000000001',
})

const tokenStore = useTokenStore()

const onSubmit = debounce(() => {
  if (tokenStore.hasLogin) {
    uni.navigateBack()
    return
  }

  try {
    formRef.value
      .validate()
      .then(async ({ valid, errors }) => {
        if (valid) {
          // 调用登录接口
          await tokenStore.login({
            CellPhone: formData.CellPhone,
            TenantShortId: tenantStore.tenantShortId,
            Password: '***',
          })
          uni.navigateBack()
        }
      })
      .catch((error) => {
        console.log(error, 'error')
      })
  }
  catch (error) {
    console.log('登录失败', error)
  }
}, 300)

// async function doLogin() {
//   if (tokenStore.hasLogin) {
//     uni.navigateBack()
//     return
//   }

//   try {
//     formRef.value
//       .validate()
//       .then(async ({ valid, errors }) => {
//         if (valid) {
//           // 调用登录接口
//           await tokenStore.login({
//             CellPhone: formData.CellPhone,
//             TenantShortId: tenantStore.tenantShortId,
//             Password: '***',
//           })
//           uni.navigateBack()
//         }
//       })
//       .catch((error) => {
//         console.log(error, 'error')
//       })
//   }
//   catch (error) {
//     console.log('登录失败', error)
//   }
// }

// 验证手机号2
function validatorCellPhone2(val) {
  if (String(val) === formData.CellPhone) {
    return Promise.resolve()
  }
  else {
    return Promise.reject(new Error('手机号不一致'))
  }
}

// ---------- 登录 end ----------

const tenantName = ref('')
function getTenantName() {
  http.get<IResData>('/api/Account/GetTenantName', { tenantShortId: `${tenantStore.tenantShortId}` }).then((res) => {
    if (res.Succeeded) {
      tenantName.value = res.Data
    }
    else {
      uni.showModal({
        title: '提示',
        content: '缺少企业信息，请通过扫码进入',
        showCancel: false,
      })
    }
  })
}

onLoad(async (options) => {
  if (import.meta.env.MODE === 'development') {
    formData.CellPhone = '14000000001'
    formData.CellPhone2 = '14000000001'
  }

  if (!tenantStore.hasTenantShortId) {
    uni.showModal({
      title: '提示',
      content: '缺少企业信息，请通过扫码进入',
      showCancel: false,
    })
  }
  else {
    // #ifdef MP-WEIXIN
    const res = await tokenStore.wxLogin()
    console.log('微信登录页面返回', res)
    if (res.Succeeded) {
      uni.navigateBack()
    }

    // #endif
    // #ifndef MP-WEIXIN
    getTenantName()
    // #endif
  }
})
</script>

<template>
  <view v-if="isMp" class="login" style="background: inherit !important;">
    <wd-loading />
  </view>
  <view v-if="isH5" class="login">
    <view class="title">
      <view>无人值守预约过磅</view>
      <wd-divider color="#FFFFFF">
        <!-- 欢迎使用 -->
        {{ tenantName }}
      </wd-divider>
    </view>
    <view class="content">
      <view class="form">
        <wd-form ref="formRef" :model="formData">
          <wd-input v-model="formData.CellPhone" prop="CellPhone" clearable placeholder="请输入手机号" :rules="[{ required: true, pattern: RegEx_CellPhone, message: '请输入正确的手机号' }]" size="large" prefix-icon="call" :maxlength="11" />
          <wd-gap />
          <wd-input v-model="formData.CellPhone2" prop="CellPhone2" clearable placeholder="请再次输入手机号" :rules="[{ required: true, validator: validatorCellPhone2, message: '请输入正确的手机号' }]" size="large" prefix-icon="call" :maxlength="11" />
          <view class="footer">
            <wd-button type="primary" :disabled="tenantStore.tenantShortId.length === 0" block size="large" :round="false" @click="onSubmit">
              开始使用
              <!--  {{ tenantStore.tenantShortId }} -->
            </wd-button>
          </view>
        </wd-form>
      </view>
    </view>
    <!-- <wd-button @click="setTenantInfo">
      设置租户短Id
    </wd-button>
    <wd-text :text="tenantStore.tenantShortId" /> -->
  </view>
</template>

<style lang="scss" scoped>
.login {
  background: linear-gradient(43deg, #4da6fc, #517dfb) !important;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 100vh;
}

.title {
  display: flex;
  flex-direction: column;
  align-items: center;
  font-size: 24px;
  font-weight: 700;
  color: #ffffff;
}

.content {
  background-color: rgba(255, 255, 255, 0.5);
  display: flex;
  flex-direction: column;
  align-items: center;
  border-radius: 20rpx;
  width: 90%;
  position: relative;

  .form {
    width: 90%;
    padding: 60rpx;
  }
}

.btn-login {
  margin-top: 30rpx;
  color: #fff;
  background-color: #177ad2;
  border: none;
}

.thrid-login {
  margin: 0 auto;
  margin-top: 40rpx;
}

.footer {
  margin-top: 30rpx;
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
}

:deep(.wd-input__prefix) {
  display: flex;
}
:deep(.wd-input__icon) {
  font-size: 22px !important;
}
:deep(.wd-input) {
  border-radius: 4px;
}
</style>
