<script lang="ts" setup>
import dayjs from 'dayjs'
import { getOrderBookQRContent } from '@/api/order-book'
import { http } from '@/http/http'
import comTabItem from './tabItem.vue'

// 统计
const staticsInfo = ref<any>({
  A: 0,
  B: 0,
  C: 0,
  D: 0,
})

const swiperItems = ref([])
const tabs = ref(null)
const pagePaging = ref(null)

const swiperHeight = ref(0)
const tabIndex = ref(0)

const current = ref(0)
const tabList = ref([{ name: '未开始' }, { name: '进行中' }, { name: '已完成' }])

const searchParams = ref({
  AAA: '11',
})

// tabs通知swiper切换
function tabsChange(index) {
  _setCurrent(index)
}

// 下拉刷新时，通知当前显示的列表进行reload操作
function onRefresh() {
  swiperItems.value[current.value].reload(() => {
    // 当当前显示的列表刷新结束，结束当前页面的刷新状态
    pagePaging.value.complete([])
  })
}

// 当滚动到底部时，通知当前显示的列表加载更多
function scrolltolower() {
  swiperItems.value[current.value].doLoadMore()
}

// swiper滑动中
function swiperTransition(e) {
  tabs.value.setDx(e.detail.dx)
}

// swiper滑动结束
function swiperAnimationfinish(e) {
  _setCurrent(e.detail.current)
  tabs.value.unlockDx()
}

// 设置swiper的高度
function heightChanged(height) {
  if (height === 0) {
    // 默认swiper高度为屏幕可用高度-tabsView高度-slot="top"内view的高度
    // 注意：uni.upx2px(80)不是固定的，它等于slot="top"内view的高度，如果slot="top"内view的高度不为80rpx，则需要修改这个值
    height = uni.getSystemInfoSync().windowHeight - uni.upx2px(80)
  }
  swiperHeight.value = height
}

function _setCurrent(tempCurrent) {
  if (tempCurrent !== current.value) {
    // 切换tab时，将上一个tab的数据清空
    swiperItems.value[current.value].clear()
  }
  current.value = tempCurrent
}

// ------------ 日期选择 ------------

const currDate = ref(dayjs().format('YYYY-MM-DD'))
const tempCurrDate = ref<number>(Date.now())
const calendarRef = ref()

function openCalendar() {
  calendarRef.value?.open()
}

function handleConfirm({ value }) {
  if (value) {
    currDate.value = dayjs(value).format('YYYY-MM-DD')
    getStaticsInfo()
  }
}

function getStaticsInfo() {
  http.get<IResData>('/api/OrderBook/get/statis/driver', { date: currDate.value }).then((res) => {
    staticsInfo.value = res.Data || {}
  })
}

// ------------ 日期选择 end ------------

// ------------ 过磅二维码 ------------
const qrOptions = ref({
  visible: false,
  content: '?',
})

// 显示过磅二维码
function onShowQR(row: any) {
  getOrderBookQRContent(row.Id).then((res) => {
    if (res.Succeeded) {
      qrOptions.value.content = res.Data
      qrOptions.value.visible = true
    }
    else {
      uni.showToast({ title: '获取过磅二维码失败', icon: 'error', duration: 3000 })
    }
  })
}

// ------------ 过磅二维码 end ------------

onLoad(() => {
  getStaticsInfo()
})
</script>

<template>
  <view class="h-page">
    <z-paging ref="pagePaging" refresher-only @on-refresh="onRefresh" @scrolltolower="scrolltolower">
      <view class="stat-box">
        <view class="date" @click="openCalendar">
          {{ currDate }}
        </view>
        <view class="stat">
          <view class="item">
            预约车次：{{ staticsInfo.A }}
          </view>
          <view class="item">
            完成车次：{{ staticsInfo.B }}
          </view>
          <view class="item">
            未完车次：{{ staticsInfo.C }}
          </view>
          <view class="item">
            完成数量：{{ staticsInfo.D }} 吨
          </view>
        </view>
      </view>
      <view>
        <!-- 小程序中直接修改组件style为position: sticky;无效，需要在组件外层套一层view -->
        <view class="tabs-bar">
          <z-tabs ref="tabs" :current="current" :list="tabList" bg-color="rgba(23, 122, 210, 0.8)" active-color="#FFF" inactive-color="#ebedf0" @change="tabsChange" />
        </view>
        <swiper class="swiper" :style="[{ height: `${swiperHeight}px` }]" :current="current" @transition="swiperTransition" @animationfinish="swiperAnimationfinish">
          <swiper-item v-for="(item, index) in tabList" :key="index" class="swiper-item">
            <comTabItem :ref="el => swiperItems[index] = el" :search-params="searchParams" :tab-index="index" :current-index="current" @height-changed="heightChanged" @reload-stat="getStaticsInfo" @display-qr="onShowQR" />
          </swiper-item>
        </swiper>
      </view>
    </z-paging>

    <wd-calendar ref="calendarRef" v-model="tempCurrDate" :max-date="Date.now()" :z-index="100000" :with-cell="false" @confirm="handleConfirm" />
    <wd-overlay v-if="qrOptions.visible" :show="qrOptions.visible" @click="qrOptions.visible = false">
      <view class="h-full flex items-center justify-center">
        <view @click.stop="">
          <tri-qrcode :text="qrOptions.content" :width="600" :height="600" margin="2" error-correction-level="H" />
        </view>
      </view>
    </wd-overlay>
  </view>
</template>

<style lang="scss" scoped>
.swiper {
  height: 1000px;
}
.tabs-bar {
  z-index: 100;
  position: sticky;
  top: 0;
  padding: 0 20rpx;
}
.stat-box {
  background-color: #fff;
  display: flex;
  justify-content: space-between;
  flex-direction: column;
  margin: 20rpx;
  border: 1px solid #c3c3c3;
  border-radius: 8rpx;

  .date {
    padding: 20rpx;
    background-color: rgba(23, 122, 210, 0.8);
    color: #fff;
  }

  .stat {
    padding: 20rpx;
    display: grid;
    grid-row-gap: 20rpx;
    grid-template-columns: repeat(2, 50%);
  }
}
</style>
