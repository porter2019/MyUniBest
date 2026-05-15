<script setup lang="ts">
import { onHide, onLaunch, onShow } from '@dcloudio/uni-app'
import { navigateToInterceptor } from '@/router/interceptor'
import { useUserStore } from '@/store'
import { useUserPermission } from '@/store/permission'
import { useTokenStore } from '@/store/token'

const userStore = useUserStore()
const tokenStore = useTokenStore()
const permissionStore = useUserPermission()

async function checkUserState() {
  if (tokenStore.hasLogin) {
    // 1. 拉取用户基本信息
    await userStore.fetchUserInfo()
    // 2. 拉取用户权限
    await permissionStore.fetchUserPermission()
  }
}

onLaunch(async (options) => {
  console.log('App.vue onLaunch', options)

  // #ifdef MP-WEIXIN

  const updateManager = uni.getUpdateManager() // 小程序版本更新管理器
  updateManager.onCheckForUpdate((res) => { // 检测新版本后的回调
    if (res.hasUpdate) { // 如果有新版本提醒并进行强制升级
      uni.showModal({
        content: '新版本已经准备好，是否重启应用？',
        showCancel: false,
        confirmText: '确定',
        success: (res) => {
          if (res.confirm) {
            updateManager.onUpdateReady((res) => { // 新版本下载完成的回调
              updateManager.applyUpdate() // 强制当前小程序应用上新版本并重启
            })

            updateManager.onUpdateFailed((res) => { // 新版本下载失败的回调
              // 新版本下载失败，提示用户删除后通过冷启动重新打开
              uni.showModal({
                content: '下载失败，请删除当前小程序后重新打开',
                showCancel: false,
                confirmText: '知道了',
              })
            })
          }
        },
      })
    }
  })

  // #endif

  // #ifndef MP-WEIXIN
  console.log('非小程序环境')
  // #endif

  await checkUserState()
})
onShow((options) => {
  const platform = uni.getSystemInfoSync().platform
  console.log(`App.vue onShow，平台：${platform}`, options)
  // 处理直接进入页面路由的情况：如h5直接输入路由、微信小程序分享后进入等
  // https://github.com/unibest-tech/unibest/issues/192
  if (options?.path) {
    navigateToInterceptor.invoke({ url: `/${options.path}`, query: options.query })
  }
  else {
    navigateToInterceptor.invoke({ url: '/' })
  }
})
onHide(() => {
  console.log('App Hide')
})
</script>

<style lang="scss">

</style>
