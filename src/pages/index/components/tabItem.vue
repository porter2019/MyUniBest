<script lang="ts" setup>
import dayjs from 'dayjs'
import { getOrderBookPageList, setOrderBookVoided } from '@/api/order-book'

const props = defineProps({
  tabIndex: {
    type: Number,
    default: 0,
  },
  currentIndex: {
    type: Number,
    default: 0,
  },
  searchParams: {
    type: Object,
  },
})
const emits = defineEmits(['reload-stat', 'heightChanged', 'display-qr'])

const pageQuery = ref({
  PageInfo: {
    PageIndex: 1,
    PageSize: 3,
    OrderBy: 'Id DESC',
  },
  Tab: 0,
})
const paging = ref(null)

const dataList = ref([])
const height = ref(0)
const hideEmptyView = ref(true)
const completeFunc = ref(null)

watch(() => props.currentIndex, (newVal) => {
  if (newVal === props.tabIndex) {
    setTimeout(() => {
      paging.value.reload()
    }, 100)
  }
}, {
  immediate: true,
})

function getDataList(pageNo, pageSize) {
  pageQuery.value.PageInfo.PageSize = pageSize
  pageQuery.value.PageInfo.PageIndex = pageNo
  pageQuery.value.Tab = props.tabIndex
  const postData = { ...pageQuery.value, ...props.searchParams }

  getOrderBookPageList(postData).then((res) => {
    if (res.Succeeded) {
      paging.value.complete(res.Data.Items)
    }
    else {
      paging.value.complete(false)
    }

    hideEmptyView.value = false
    // 请求结束，调用父组件的下拉刷新结束回调函数，使得父组件中的z-paging下拉刷新结束
    if (completeFunc.value) {
      completeFunc.value()
    }
  }).catch((res) => {
    paging.value.complete(false)
    // 请求结束，调用父组件的下拉刷新结束回调函数，使得父组件中的z-paging下拉刷新结束
    if (completeFunc.value) {
      completeFunc.value()
    }
  })
}
function onItemClick(item) {
  uni.navigateTo({
    url: `/pages/order/show?id=${item.Id}`,
  })
}

// 作废
function onVoided(item) {
  let msg = '确定取消预约吗？'
  if (item.ReFlag === 1) {
    msg = '已经过一次磅了，继续取消将无法进行二次过磅(除非重新进行扫码预约)，确定取消吗？'
  }
  uni.showModal({
    title: '提示',
    showCancel: true,
    content: msg,
    confirmText: '确定',
    success: (res) => {
      if (res.confirm) {
        uni.showLoading({
          title: '取消中...',
        })
        setOrderBookVoided(`${item.Id}`).then((res) => {
          console.log(res)
          uni.hideLoading()
          if (res.Succeeded) {
            reload(() => {})
            emits('reload-stat')
            uni.showToast({ title: '取消成功', icon: 'success' })
          }
          else {
            uni.showToast({ title: '取消失败', icon: 'error' })
          }
        }).catch((res) => {
          uni.hideLoading()
        })
      }
      else {
        uni.hideLoading()
      }
    },
  })
}

// 页面通知当前子组件刷新列表
function reload(tempCompleteFunc) {
  // 先把父组件下拉刷新的回调函数存起来
  completeFunc.value = tempCompleteFunc
  emits('reload-stat')
  // 调用z-paging的reload方法
  paging.value.reload()
}

// 当列表高度改变时，通知页面的swiper同步更改高度
function contentHeightChanged(height) {
  const finalHeight = dataList.value.length ? height : 0
  // 限制内容最小高度为屏幕可见高度减z-tabs高度。注意，页面中有使用slot="top"插入的view，则此处的minHeight还应该减去slot="top"插入的view的高度
  const minHeight = uni.getSystemInfoSync().windowHeight - uni.upx2px(80)
  emits('heightChanged', Math.max(finalHeight, minHeight))
}

// 页面通知当前子组件加载更多数据
function doLoadMore() {
  paging.value.doLoadMore()
}

// 页面通知当前子组件清除数据
function clear() {
  paging.value.clear()
  hideEmptyView.value = true
}

defineExpose({ reload, doLoadMore, clear })
</script>

<template>
  <view class="content">
    <!-- 这里设置了z-paging加载时禁止自动调用reload方法，自行控制何时reload（懒加载） -->
    <z-paging
      ref="paging" v-model="dataList" use-page-scroll :scrollable="false" :hide-empty-view="hideEmptyView" :refresher-enabled="false"
      :auto="false" :auto-clean-list-when-reload="false" @query="getDataList" @content-height-changed="contentHeightChanged"
    >
      <!-- 如果希望其他view跟着页面滚动，可以放在z-paging标签内 -->
      <order-book-item :book-data="dataList" @item-click="onItemClick" @reload="reload(null)">
        <template #foot="{ item: row }">
          <view v-if="[0, 1, 2].includes(row.ApplyFlag) && row.VoidedFlag && row.ReFlag !== 2" class="flex justify-between">
            <wd-button type="warning" icon="close-normal" plain size="small" @tap.stop="onVoided(row)">
              取消预约
            </wd-button>
            <wd-button v-if="[0, 2].includes(row.ApplyFlag)" type="primary" icon="qrcode" size="small" plain @tap.stop="emits('display-qr', row)">
              {{ row.ReFlag === 2 ? '扫码打印磅单' : '扫码过磅' }}
            </wd-button>
          </view>
          <view v-if="!row.VoidedFlag" class="flex">
            <wd-text type="error" :text="`取消时间：${row.VoidedTime ? dayjs(row.VoidedTime).format('YYYY-MM-DD HH:mm') : '-'}`" />
          </view>
          <view v-if="row.ApplyFlag === 3" class="flex text-align-left">
            <wd-text type="error" :text="`审核未通过原因：${row.ApplyRemark}`" />
          </view>
        </template>
      </order-book-item>
    </z-paging>
  </view>
</template>

<style lang="scss" scoped>
/* 注意，1、父节点需要固定高度，z-paging的height:100%才会生效 */
/* 注意，2、请确保z-paging与同级的其他view的总高度不得超过屏幕宽度，以避免超出屏幕高度时页面的滚动与z-paging内部的滚动冲突 */
.content {
  height: 100%;
  // background: #fff;
  /* padding: 40rpx; */
  margin: 0 20rpx 20rpx 20rpx;
}
</style>
