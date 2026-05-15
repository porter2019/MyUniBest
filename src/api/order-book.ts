import { http } from '@/http/http'

/**
 * 获取预约订单分页列表
 * @param postData
 */
export function getOrderBookPageList(postData: any) {
  return http.post<IResData>('/api/OrderBook/get/pagelist', postData)
}

/**
 * 获取预约订单详情
 * @param id
 * @returns
 */
export function getOrderBookInfo(id: number, bridgeCode?: string) {
  return http.get<IResData>(`/api/OrderBook/get/info`, { id, bridgeCode })
}

/**
 * 切换预约单是否需要审批
 * @returns
 */
export function switchOrderBookNeedReview() {
  return http.get<IResData>('/api/OrderBook/switch/review')
}

/**
 * 获取预约单是否需要审批
 * @returns
 */
export function getOrderBookNeedReview() {
  return http.get<IResData>('/api/OrderBook/check/review')
}

/**
 * 派车单模板检查车牌号是否已存在
 * @param id
 * @returns
 */
export function checkOrderBookPlateNum(id: number, plateNum: string) {
  return http.get<IResData>(`/api/OrderBook/check/platnum`, { id, plateNum })
}

/**
 * 添加预约单
 * @param postData
 * @returns
 */
export function addOrderBook(postData: any) {
  return http.post<IResData>('/api/OrderBook/add', postData)
}

/**
 * 审批预约订单
 * @param postData
 */
export function setOrderBookApprove(postData: any) {
  return http.post<IResData>('/api/OrderBook/approve', postData)
}

/**
 * 取消预约订单
 * @param ids 多个逗号分割
 */
export function setOrderBookVoided(ids: string) {
  return http.delete<IResData>('/api/OrderBook/Delete', { ids })
}

/**
 * 获取扫码过磅的二维码内容
 * @param id
 * @returns
 */
export function getOrderBookQRContent(id: number) {
  return http.get<IResData>('/api/OrderBook/get/qr/content', { id })
}
