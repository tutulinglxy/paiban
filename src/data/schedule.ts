// EXPORTS: IScheduleRecord, MOCK_SCHEDULES
export interface IScheduleRecord {
  id: string
  date: string
  staffId: string
  staffName: string
  shift: 'day' | 'afternoon' | 'night' | 'rest' | 'overtime'
  shiftTime: string
  duties?: string
}

const today = new Date()
// 使用本地日期格式，避免 toISOString() 的 UTC 时区偏差
const fmt = (d: Date) => {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}
const dayOffset = (n: number) => {
  const d = new Date(today)
  d.setDate(d.getDate() + n)
  return fmt(d)
}

export const MOCK_SCHEDULES: IScheduleRecord[] = [
  { id: '1', date: dayOffset(0), staffId: '1', staffName: '张建国', shift: 'day', shiftTime: '08:00-18:00', duties: '站区巡逻执勤' },
  { id: '2', date: dayOffset(0), staffId: '2', staffName: '李卫东', shift: 'night', shiftTime: '18:00-08:00', duties: '夜间值守巡查' },
  { id: '3', date: dayOffset(0), staffId: '3', staffName: '王海燕', shift: 'rest', shiftTime: '休息', duties: '' },
  { id: '4', date: dayOffset(0), staffId: '4', staffName: '赵明辉', shift: 'day', shiftTime: '08:00-18:00', duties: '站区巡逻执勤' },
  { id: '5', date: dayOffset(0), staffId: '5', staffName: '陈志强', shift: 'afternoon', shiftTime: '12:00-20:00', duties: '站区巡逻执勤' },
  { id: '6', date: dayOffset(1), staffId: '1', staffName: '张建国', shift: 'night', shiftTime: '18:00-08:00', duties: '夜间值守巡查' },
  { id: '7', date: dayOffset(1), staffId: '5', staffName: '陈志强', shift: 'day', shiftTime: '08:00-18:00', duties: '站区巡逻执勤' },
  { id: '8', date: dayOffset(1), staffId: '6', staffName: '刘婷婷', shift: 'rest', shiftTime: '休息', duties: '' },
  { id: '9', date: dayOffset(1), staffId: '3', staffName: '王海燕', shift: 'afternoon', shiftTime: '12:00-20:00', duties: '站区巡逻执勤' },
  { id: '10', date: dayOffset(1), staffId: '4', staffName: '赵明辉', shift: 'night', shiftTime: '18:00-08:00', duties: '夜间值守巡查' },
  { id: '11', date: dayOffset(2), staffId: '2', staffName: '李卫东', shift: 'rest', shiftTime: '休息', duties: '' },
  { id: '12', date: dayOffset(2), staffId: '3', staffName: '王海燕', shift: 'day', shiftTime: '08:00-18:00', duties: '站区巡逻执勤' },
  { id: '13', date: dayOffset(2), staffId: '5', staffName: '陈志强', shift: 'night', shiftTime: '18:00-08:00', duties: '夜间值守巡查' },
  { id: '14', date: dayOffset(2), staffId: '6', staffName: '刘婷婷', shift: 'afternoon', shiftTime: '12:00-20:00', duties: '站区巡逻执勤' },
  { id: '15', date: dayOffset(2), staffId: '6', staffName: '刘婷婷', shift: 'overtime', shiftTime: '08:00-20:00', duties: '节假日加班值守' },
  { id: '16', date: dayOffset(3), staffId: '1', staffName: '张建国', shift: 'rest', shiftTime: '休息', duties: '' },
  { id: '17', date: dayOffset(3), staffId: '4', staffName: '赵明辉', shift: 'day', shiftTime: '08:00-18:00', duties: '站区巡逻执勤' },
  { id: '18', date: dayOffset(3), staffId: '2', staffName: '李卫东', shift: 'afternoon', shiftTime: '12:00-20:00', duties: '站区巡逻执勤' },
  { id: '19', date: dayOffset(3), staffId: '6', staffName: '刘婷婷', shift: 'night', shiftTime: '18:00-08:00', duties: '夜间值守巡查' },
  { id: '20', date: dayOffset(3), staffId: '3', staffName: '王海燕', shift: 'night', shiftTime: '18:00-08:00', duties: '夜间值守巡查' },
  { id: '21', date: dayOffset(3), staffId: '5', staffName: '陈志强', shift: 'rest', shiftTime: '休息', duties: '' },
]