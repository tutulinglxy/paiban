// EXPORTS: IApproval, MOCK_APPROVALS
export interface IApproval {
  id: string
  applicantId: string
  applicantName: string
  type: 'swap' | 'change' | 'leave'
  status: 'pending' | 'approved' | 'rejected'
  submitDate: string
  reason: string
  originalSchedule?: { date: string; shift: string }
  targetSchedule?: { date: string; shift: string; swapWith?: string }
  approver?: string
  approvalDate?: string
  approvalRemark?: string
  startDate?: string
  endDate?: string
  detail?: string
}

export const MOCK_APPROVALS: IApproval[] = [
  {
    id: '1',
    applicantId: '123456',
    applicantName: '李卫东',
    type: 'swap',
    status: 'pending',
    submitDate: '2025-01-10',
    reason: '家中有事需处理，与王海燕协商一致换班',
    originalSchedule: { date: '2025-01-15', shift: '下午班' },
    targetSchedule: { date: '2025-01-16', shift: '夜班', swapWith: '王海燕' },
  },
  {
    id: '2',
    applicantId: '123456',
    applicantName: '李卫东',
    type: 'leave',
    status: 'approved',
    submitDate: '2025-01-08',
    reason: '因病请假一天，已安排好工作交接',
    originalSchedule: { date: '2025-01-12', shift: '白班' },
    approver: '张建国',
    approvalDate: '2025-01-09',
    approvalRemark: '同意，请做好交接工作',
  },
  {
    id: '3',
    applicantId: 's003',
    applicantName: '陈刚',
    type: 'change',
    status: 'rejected',
    submitDate: '2025-01-07',
    reason: '申请将1月14日夜班调整为白班',
    originalSchedule: { date: '2025-01-14', shift: '夜班' },
    targetSchedule: { date: '2025-01-14', shift: '白班' },
    approver: '张建国',
    approvalDate: '2025-01-08',
    approvalRemark: '当日白班人员已满，不予调整',
  },
  {
    id: '4',
    applicantId: '123456',
    applicantName: '李卫东',
    type: 'leave',
    status: 'rejected',
    submitDate: '2025-01-05',
    reason: '申请事假一天处理个人事务',
    originalSchedule: { date: '2025-01-09', shift: '下午班' },
    approver: '张建国',
    approvalDate: '2025-01-06',
    approvalRemark: '当日人手不足，请调整时间',
  },
]