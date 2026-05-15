// 是不是有效的手机号
const RegEx_CellPhone = /^1[3-9,]\d{9}$/
// 是不是有效的金额，不允许为负，支持小数点两位
const RegEx_Money = /((^[1-9]\d*)|^0)(\.\d{0,2})?$/
// 是不是有效的金额，不允许为负，支持小数点三位
const RegEx_Money3 = /((^[1-9]\d*)|^0)(\.\d{0,3})?$/
// 是不是有效的金额，不允许为负，支持小数点四位
const RegEx_Money4 = /((^[1-9]\d*)|^0)(\.\d{0,4})?$/
// 车牌号
// eslint-disable-next-line unicorn/escape-case
const RegEx_CarPlatNum = /^[\u4e00-\u9fa5][A-Z][A-Z0-9]{5,6}$/

// 文件上传的地址
const FileUploadActionUrl = `${import.meta.env.VITE_SERVER_BASEURL}/api/File/Upload`

export { FileUploadActionUrl, RegEx_CarPlatNum, RegEx_CellPhone, RegEx_Money, RegEx_Money3, RegEx_Money4 }
