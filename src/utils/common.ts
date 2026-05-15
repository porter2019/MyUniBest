import dayjs from 'dayjs'

/**
 * 日历快捷选项
 * import { calendarBetweenShortcuts, onCalendarBetweenShortcutsClick } from '@/utils/common'
 * :shortcuts="calendarBetweenShortcuts " :on-shortcuts-click="onCalendarBetweenShortcutsClick"
 */
export const calendarBetweenShortcuts = ref<Record<string, any>[]>([
  {
    text: '今天',
    id: 1,
  },
  {
    text: '近7天',
    id: 7,
  },
  {
    text: '近15天',
    id: 15,
  },
  {
    text: '近30天',
    id: 30,
  },
])

/**
 * 日历快捷选项点击事件
 * @param param
 * @returns
 */
export function onCalendarBetweenShortcutsClick({ item }) {
  const dayDiff = item.id
  const endDate = Date.now()
  if (dayDiff === 1) {
    return [endDate, endDate]
  }
  else {
    const startDate = endDate - dayDiff * 24 * 60 * 60 * 1000
    return [startDate, endDate]
  }
}

interface EnumItem {
  Name: string
  Options: any[]
}
/**
 * 获取枚举列表
 * @param data 服务器返回的列表
 * @param name 名称
 */
export function getEnumOptions(data: EnumItem[], name: string): any[] {
  const search = (data || []).filter((item: EnumItem) => item.Name === name)
  if (search.length === 0 || !search[0]) {
    return []
  }
  return search[0].Options
}

/**
 * 获取预约时间的颜色
 * @param time 预约时间
 * @returns 返回对应的颜色值
 */
export function getAppointmentTimeColor(time: any) {
  const targetTime = dayjs(time)
  const today = dayjs().startOf('day') // 今天的开始时间（00:00:00）
  // const yesterday = today.subtract(1, 'day') // 昨天的开始时间
  const dayBeforeYesterday = today.subtract(2, 'day') // 前天的开始时间

  // 如果目标时间在前天（含）之前，则显示红色
  if (targetTime.isBefore(dayBeforeYesterday, 'day')) {
    return '#F56C6C' // 红色
  }
  else {
    return '#67C23A' // 绿色
  }
}

/**
 * 获取预约时间的颜色BtnType
 * @param time 预约时间
 * @returns 返回对应的颜色值
 */
export function getAppointmentTimeBtnType(time: any) {
  const targetTime = dayjs(time)
  const today = dayjs().startOf('day') // 今天的开始时间（00:00:00）
  // const yesterday = today.subtract(1, 'day') // 昨天的开始时间
  const dayBeforeYesterday = today.subtract(2, 'day') // 前天的开始时间

  // 如果目标时间在前天（含）之前，则显示红色
  if (targetTime.isBefore(dayBeforeYesterday, 'day')) {
    return 'error' // 红色
  }
  else {
    return 'success' // 绿色
  }
}
