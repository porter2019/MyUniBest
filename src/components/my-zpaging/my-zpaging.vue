<script lang="ts" setup>
import { ref, watch } from 'vue'

const props = defineProps({
  // 用于接收父组件v-model所绑定的list的值
  value: {
    type: Array,
    default() {
      return []
    },
  },
  // 添加 modelValue 属性定义
  modelValue: {
    type: Array,
    default() {
      return []
    },
  },
  // 是否使用虚拟列表，默认为否
  useVirtualList: {
    type: Boolean,
    default: false,
  },
  // 是否在z-paging内部循环渲染列表(内置列表)，默认为否。若use-virtual-list为true，则此项恒为true
  useInnerList: {
    type: Boolean,
    default: false,
  },
  // 内置列表cell的key名称，仅nvue有效，在nvue中开启use-inner-list时必须填此项
  cellKeyName: {
    type: String,
    default: '',
  },
  // innerList样式
  innerListStyle: {
    type: Object,
    default() {
      return {}
    },
  },
  // 预加载的列表可视范围(列表高度)页数，默认为7，即预加载当前页及上下各7页的cell。此数值越大，则虚拟列表中加载的dom越多，内存消耗越大(会维持在一个稳定值)，但增加预加载页面数量可缓解快速滚动短暂白屏问题
  preloadPage: {
    type: [Number, String],
    default: 7,
  },
  cellHeightMode: {
    type: String as () => 'fixed' | 'dynamic',
    default: 'fixed',
  },
  // 虚拟列表scroll取样帧率，默认为60，过高可能出现卡顿等问题
  virtualScrollFps: {
    type: [Number, String],
    default: 60,
  },
  auto: {
    type: Boolean,
    default: true,
  },
  showLoading: {
    type: Boolean,
    default: true,
  },
  defaultPageSize: {
    type: Number,
    default: 10,
  },
})

// 定义事件
const emits = defineEmits(['input', 'query', 'update:modelValue'])

defineComponent({
  name: 'Myzpaging',
})

const paging = ref(null)
const list = ref([])

watch(() => props.value, (newVal) => {
  list.value = newVal
})

// #ifdef VUE3
watch(() => props.modelValue, (newVal) => {
  list.value = newVal
})
// #endif

watch(() => list.value, (newVal) => {
  emits('input', newVal)
  // #ifdef VUE3
  emits('update:modelValue', newVal)
  // #endif
})

// 监听z-paging的@query事件，通过emit传递给页面
function queryList(pageNo, pageSize) {
  emits('query', pageNo, pageSize)
}

// 接收页面触发的reload方法，传给z-paging
function reload(data) {
  paging.value.reload(data)
}

// 接收页面触发的complete方法，传给z-paging
function complete(data) {
  paging.value.complete(data)
}

defineExpose({ reload, complete })
</script>

<template>
  <!-- 这边统一设置z-paging，在页面中使用时就不用重复写 -->
  <!-- 如果要在这里设置极简写法，这里的ref不能设置为paging，设置为其他名即可，因为极简写法会修改/调用第一个包含了ref="paging"的付view中的list和query -->
  <!-- 极简写法在下方设置autowire-list-name="xxx" autowire-query-name="xxx"即可，与minimalism-demo.vue中的一致，并且不用再从这个组件转发到页面，只要遵循上一行的规则即可 -->
  <z-paging
    ref="paging"
    v-model="list"
    auto-show-back-to-top
    fixed
    refresher-threshold="160rpx"
    :use-virtual-list="useVirtualList"
    :use-inner-list="useInnerList"
    :cell-key-name="cellKeyName"
    :inner-list-style="innerListStyle"
    :auto="auto"
    :auto-show-system-loading="showLoading"
    :default-page-size="defaultPageSize"
    :preload-page="preloadPage"
    :cell-height-mode="cellHeightMode"
    :virtual-scroll-fps="virtualScrollFps"
    :loading-more-loading-text="{ 'en': '英文的加载中', 'zh-Hans': '中文的加载中', 'zh-Hant': '繁体的加载中' }"
    @query="queryList"
  >
    <!-- 这里插入一个view到z-paging中，并且这个view会被z-paging标记为top固定在顶部 -->
    <template #top>
      <!-- 这里接收页面传进来的slot，这样相当于将页面传进来的slot传给z-paging的slot="top"了 -->
      <slot name="top" />
    </template>

    <!-- 这里插入一个view到z-paging中，并且这个view会被z-paging标记为bottom固定在顶部 -->
    <!-- vue3中用v-slot:bottom -->
    <template #bottom>
      <!-- 这里接收页面传进来的slot，这样相当于将页面传进来的slot传给z-paging的slot="bottom"了 -->
      <slot name="bottom" />
    </template>

    <!-- 这个是插入虚拟列表/内置列表的cell -->
    <template #cell="{ item, index }">
      <slot name="cell" :item="item" :index="index" />
    </template>

    <!-- 这里通过slot统一自定义了下拉刷新view和没有更多数据view，页面那边就不用再写下面两行了 -->
    <!-- 自定义下拉刷新view(如果use-custom-refresher为true且不设置下面的slot="refresher"，此时不用获取refresherStatus，会自动使用z-paging自带的下拉刷新view) -->
    <!-- <template #refresher="{refresherStatus}">
<custom-refresher :status="refresherStatus" />
</template>
自定义没有更多数据view -->
    <!-- <template #loadingMoreNoMore>
<custom-nomore></custom-nomore>
</template> -->

    <!-- 这里接收页面传进来的普通slot，如列表数据等 -->
    <slot />
  </z-paging>
</template>

<style lang="scss" scoped>
//
</style>
