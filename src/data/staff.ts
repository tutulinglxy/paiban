// EXPORTS: IStaff, MOCK_STAFF
export interface IStaff {
  id: string
  name: string
  position: string
  team: string
  phone: string
  avatar: string
}

export const MOCK_STAFF: IStaff[] = [
  {
    id: '1',
    name: '张建国',
    position: '值班警长',
    team: '一班',
    phone: '138****1001',
    avatar: '',
  },
  {
    id: '2',
    name: '李卫东',
    position: '一级警员',
    team: '一班',
    phone: '138****1002',
    avatar: '',
  },
  {
    id: '3',
    name: '王海燕',
    position: '二级警员',
    team: '二班',
    phone: '138****1003',
    avatar: '',
  },
  {
    id: '4',
    name: '赵明辉',
    position: '值班警长',
    team: '二班',
    phone: '138****1004',
    avatar: '',
  },
  {
    id: '5',
    name: '陈志强',
    position: '一级警员',
    team: '三班',
    phone: '138****1005',
    avatar: '',
  },
  {
    id: '6',
    name: '刘婷婷',
    position: '二级警员',
    team: '三班',
    phone: '138****1006',
    avatar: '',
  },
]
