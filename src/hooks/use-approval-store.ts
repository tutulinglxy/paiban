import { useCallback, useEffect, useState } from 'react';
import { MOCK_APPROVALS, type IApproval } from '@/data/approvals';

const STORAGE_KEY = '__global_police_approvals';
const EVENT_NAME = 'police-approvals-change';

function readStorage(): IApproval[] {
  if (typeof window === 'undefined') return MOCK_APPROVALS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return MOCK_APPROVALS;
    const parsed = JSON.parse(raw) as IApproval[];
    if (!Array.isArray(parsed)) return MOCK_APPROVALS;
    return parsed;
  } catch {
    return MOCK_APPROVALS;
  }
}

function writeStorage(list: IApproval[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    window.dispatchEvent(new CustomEvent(EVENT_NAME));
  } catch {}
}

export function useApprovalStore() {
  const [approvals, setApprovals] = useState<IApproval[]>(() => readStorage());

  useEffect(() => {
    const sync = () => setApprovals(readStorage());
    window.addEventListener(EVENT_NAME, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT_NAME, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  // 组员端：新建审批申请
  const addApproval = useCallback(
    (input: {
      applicantId: string;
      applicantName: string;
      type: IApproval['type'];
      reason: string;
      originalSchedule?: { date: string; shift: string };
      targetSchedule?: { date: string; shift: string; swapWith?: string };
      startDate?: string;
      endDate?: string;
      detail?: string;
    }) => {
      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      const submitDate = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
      const next: IApproval = {
        id: `a-${Date.now()}`,
        applicantId: input.applicantId,
        applicantName: input.applicantName,
        type: input.type,
        status: 'pending',
        submitDate,
        reason: input.reason.trim(),
        originalSchedule: input.originalSchedule,
        targetSchedule: input.targetSchedule,
        startDate: input.startDate,
        endDate: input.endDate,
        detail: input.detail,
      };
      const list = readStorage();
      writeStorage([next, ...list]);
      return next;
    },
    [],
  );

  // 管理端：通过审批
  const approve = useCallback((id: string, approver: string, remark?: string) => {
    const list = readStorage();
    const idx = list.findIndex((a) => a.id === id);
    if (idx === -1) return;
    list[idx] = {
      ...list[idx],
      status: 'approved',
      approver,
      approvalDate: new Date().toISOString().slice(0, 10),
      approvalRemark: remark || '同意申请，请做好工作交接',
    };
    writeStorage(list);
  }, []);

  // 管理端：驳回审批
  const reject = useCallback((id: string, approver: string, reason: string) => {
    const list = readStorage();
    const idx = list.findIndex((a) => a.id === id);
    if (idx === -1) return;
    list[idx] = {
      ...list[idx],
      status: 'rejected',
      approver,
      approvalDate: new Date().toISOString().slice(0, 10),
      approvalRemark: reason || '申请不符合要求',
    };
    writeStorage(list);
  }, []);

  // 组员端：撤回本人未审核审批
  const withdraw = useCallback((id: string) => {
    const list = readStorage();
    writeStorage(list.filter((a) => a.id !== id));
  }, []);

  return { approvals, addApproval, approve, reject, withdraw, setApprovals };
}
