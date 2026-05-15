<script lang="ts" setup>
import { isMp } from '@uni-helper/uni-env'
import mainPage from './components/index.vue'

defineOptions({
  name: 'Home',
})
definePage({
  // 使用 type: "home" 属性设置首页，其他页面不需要设置，默认为page
  type: 'home',
  style: {
    // 'custom' 表示开启自定义导航栏，默认 'default'
    // navigationStyle: 'custom',
    navigationBarTitleText: '预约过磅',
  },
})
// 测试地磅 5
// http://192.168.2.6:9000/#/pages/scan/index?scene=2@00000000$757755725566021
// 2号磅 6
// http://192.168.2.6:9000/#/pages/scan/index?scene=2@00000000$757760032297029
// 企业名称:三硕，租户Id：1，
// http://192.168.2.6:9000/#/pages/scan/index?scene=1@00000000

function openScan() {
  uni.scanCode({
    success(res) {
      console.log('扫码结果', res)
      if (res.path && res.path.includes('/scan')) {
        let path = decodeURIComponent(res.path) // 解码整个路径
        if (path.startsWith('page')) {
          // navigateTo跳转需要以/pages这样开头，不能少了斜杠
          path = `/${path}`
        }
        uni.navigateTo({
          url: path,
          success() {
            console.log('跳转成功')
          },
          fail(err) {
            console.log('跳转失败，', err)
            uni.showToast({
              title: '跳转失败',
              icon: 'error',
              duration: 3000,
            })
          },
        })
      }
      else {
        uni.showToast({
          title: '小程序码不正确！',
          icon: 'error',
          duration: 3000,
        })
      }
    },
    fail(error) {
      console.log('扫码失败', error)
    },
  })
}

const isLoading = ref(false)

onLoad((options) => {
  //
})
</script>

<template>
  <view v-if="isLoading" class="h-page">
    <wd-loading />
  </view>
  <template v-else>
    <wd-fab v-if="isMp" :draggable="true" :expandable="false" inactive-icon="scan" :z-index="10000000" :gap="{ top: 16, left: 16, right: 30, bottom: 120 }" @click="openScan" />
    <mainPage />
  </template>
</template>

<style lang="scss" scoped>
.h-page {
  display: flex;
  height: 100vh;
  align-items: center;
  justify-content: center;
}
</style>
