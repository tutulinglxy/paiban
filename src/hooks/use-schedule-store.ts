import { useCallback, useEffect, useState } from 'react';
import { MOCK_SCHEDULES, type IScheduleRecord } from '@/data/schedule';
import type { IApproval } from '@/data/approvals';

const STORAGE_KEY = '__global_police_schedule';
const EVENT_NAME = 'police-schedule-change';

// 班次中文标签 → shift 字段映射
const shiftLabelToKey: Record<string, IScheduleRecord['shift']> = {
  '白班': 'day',
  '下午班': 'afternoon',
  '夜班': 'night',
  '休息': 'rest',
  '加班': 'overtime',
};

const shiftTimeMap: Record<IScheduleRecord['shift'], string> = {
  day: '08:00-18:00',
  afternoon: '12:00-20:00',
  night: '18:00-08:00',
  rest: '休息',
  overtime: '08:00-20:00',
};

function readStorage(): IScheduleRecord[] {
  if (typeof window === 'undefined') return MOCK_SCHEDULES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return MOCK_SCHEDULES;
    const parsed = JSON.parse(raw) as IScheduleRecord[];
    if (!Array.isArray(parsed)) return MOCK_SCHEDULES;
    return parsed;
  } catch {
    return MOCK_SCHEDULES;
  }
}

function writeStorage(list: IScheduleRecord[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    window.dispatchEvent(new CustomEvent(EVENT_NAME));
  } catch {}
}

export function useScheduleStore() {
  const [schedules, setSchedules] = useState<IScheduleRecord[]>(() => readStorage());

  useEffect(() => {
    const sync = () => setSchedules(readStorage());
    window.addEventListener(EVENT_NAME, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT_NAME, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  // 新增排班条目（管理端录入，未发布前仅本端可见）
  const addSchedule = useCallback((record: IScheduleRecord) => {
    const list = readStorage();
    writeStorage([...list, record]);
  }, []);

  // 发布排班：将当前排班列表下发至组员端（已通过 writeStorage 实时同步）
  const publishSchedules = useCallback(() => {
    const list = readStorage();
    writeStorage(list);
  }, []);

  // 审批通过后自动同步排班数据
  // - leave 请假：发起人日期范围内班次标记为 rest
  // - change 调班：发起人指定日期班次替换为申请的新班次
  // - swap 换班：发起人与对方指定日期班次互换
  const applyApprovalToSchedule = useCallback((approval: IApproval) => {
    const list = readStorage();
    let updated = list;
    let changedCount = 0;

    console.log('[排班同步] 收到审批:', {
      type: approval.type,
      applicantName: approval.applicantName,
      startDate: approval.startDate,
      endDate: approval.endDate,
      originalSchedule: approval.originalSchedule,
      targetSchedule: approval.targetSchedule,
    });
    console.log('[排班同步] 当前排班数据中该成员的记录:',
      list.filter((s) => s.staffName === approval.applicantName).map((s) => ({ date: s.date, shift: s.shift }))
    );

    if (approval.type === 'leave') {
      // 请假：发起人日期范围标记为休息
      const start = approval.startDate || approval.originalSchedule?.date;
      const end = approval.endDate || approval.originalSchedule?.date;
      if (!start || !end) {
        console.log('[排班同步] 请假缺失起止日期，跳过');
        return;
      }
      console.log('[排班同步] 请假日期范围:', start, '~', end);
      // 使用字符串比较避免时区问题（YYYY-MM-DD 格式可直接比较）
      updated = list.map((s) => {
        if (s.staffName !== approval.applicantName) return s;
        if (s.date >= start && s.date <= end) {
          changedCount++;
          return { ...s, shift: 'rest', shiftTime: '休息', duties: '' };
        }
        return s;
      });
    } else if (approval.type === 'change' && approval.targetSchedule) {
      // 调班：发起人指定日期班次替换为新班次
      const targetDate = approval.targetSchedule.date;
      const newShiftKey = shiftLabelToKey[approval.targetSchedule.shift] || 'day';
      console.log('[排班同步] 调班目标日期:', targetDate, '新班次:', newShiftKey);
      updated = list.map((s) => {
        if (s.staffName === approval.applicantName && s.date === targetDate) {
          changedCount++;
          return {
            ...s,
            shift: newShiftKey,
            shiftTime: shiftTimeMap[newShiftKey],
            duties: newShiftKey === 'rest' ? '' : '站区巡逻执勤',
          };
        }
        return s;
      });
    } else if (approval.type === 'swap' && approval.originalSchedule && approval.targetSchedule) {
      // 换班：发起人与对方指定日期班次互换
      const applicantDate = approval.originalSchedule.date;
      const targetDate = approval.targetSchedule.date;
      const swapWith = approval.targetSchedule.swapWith;

      // 找到发起人原班次和对方原班次
      const applicantRecord = list.find(
        (s) => s.staffName === approval.applicantName && s.date === applicantDate,
      );
      const targetRecord = swapWith
        ? list.find((s) => s.staffName === swapWith && s.date === targetDate)
        : undefined;

      console.log('[排班同步] 换班:', {
        applicantDate,
        targetDate,
        swapWith,
        applicantRecord: applicantRecord ? { date: applicantRecord.date, shift: applicantRecord.shift } : null,
        targetRecord: targetRecord ? { date: targetRecord.date, shift: targetRecord.shift } : null,
      });

      if (applicantRecord) {
        const applicantNewShift = targetRecord
          ? targetRecord.shift
          : shiftLabelToKey[approval.targetSchedule.shift] || 'day';
        const targetNewShift = applicantRecord.shift;

        updated = list.map((s) => {
          // 发起人班次改为对方的班次
          if (s.staffName === approval.applicantName && s.date === applicantDate) {
            changedCount++;
            return {
              ...s,
              shift: applicantNewShift,
              shiftTime: shiftTimeMap[applicantNewShift],
              duties: applicantNewShift === 'rest' ? '' : '站区巡逻执勤',
            };
          }
          // 对方班次改为发起人的班次
          if (swapWith && s.staffName === swapWith && s.date === targetDate) {
            changedCount++;
            return {
              ...s,
              shift: targetNewShift,
              shiftTime: shiftTimeMap[targetNewShift],
              duties: targetNewShift === 'rest' ? '' : '站区巡逻执勤',
            };
          }
          return s;
        });
      } else {
        console.log('[排班同步] 未找到发起人排班记录，无法换班');
      }
    }

    console.log('[排班同步] 实际修改记录数:', changedCount);
    writeStorage(updated);
  }, []);

  return { schedules, addSchedule, publishSchedules, applyApprovalToSchedule, setSchedules };
}
