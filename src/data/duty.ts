// EXPORTS: IDuty, MOCK_TODAY_DUTY
export interface IDuty {
  id: string
  date: string
  leaderName: string
  leaderPosition: string
  leaderAvatar: string
  teamName: string
  shifts: {
    type: 'day' | 'afternoon' | 'night'
    time: string
    staff: { id: string; name: string; position: string; avatar: string }[]
  }[]
  notice: string
}

export const MOCK_TODAY_DUTY: IDuty = {
  id: '1',
  date: '2024-01-15',
  leaderName: '张建国',
  leaderPosition: '值班警长',
  leaderAvatar: 'https://lf3-static.bytednsdoc.com/obj/eden-cn/ylcylz_fsph_ryhs/ljhwZthlaukjlkulzlp/feisuda/avatar/base/1.jpg',
  teamName: '第一执勤班组',
  shifts: [
    {
      type: 'day',
      time: '08:00 - 12:00',
      staff: [
        { id: '1', name: '张建国', position: '值班警长', avatar: '' },
        { id: '4', name: '赵明辉', position: '值班警长', avatar: '' },
      ],
    },
    {
      type: 'afternoon',
      time: '12:00 - 20:00',
      staff: [
        { id: '2', name: '李卫东', position: '一级警员', avatar: '' },
        { id: '5', name: '陈志强', position: '一级警员', avatar: '' },
      ],
    },
    {
      type: 'night',
      time: '20:00 - 次日08:00',
      staff: [
        { id: '3', name: '王海燕', position: '二级警员', avatar: '' },
        { id: '6', name: '刘婷婷', position: '二级警员', avatar: '' },
      ],
    },
  ],
  notice: '今日重点：加强春运期间站区巡逻防控，确保旅客出行安全。',
}
