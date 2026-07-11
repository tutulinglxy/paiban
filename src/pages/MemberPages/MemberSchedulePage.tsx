import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar as CalendarIcon,
  List,
  ChevronLeft,
  ChevronRight,
  Users,
  User,
  Clock,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { type IScheduleRecord } from '@/data/schedule';
import { MOCK_STAFF } from '@/data/staff';
import { useAuth } from '@/hooks/use-auth';
import { useScheduleStore } from '@/hooks/use-schedule-store';

const shiftConfig = {
  day: { label: '白班', color: 'bg-blue-100 text-blue-700 border-blue-200', bg: 'bg-blue-50' },
  afternoon: { label: '下午班', color: 'bg-orange-100 text-orange-700 border-orange-200', bg: 'bg-orange-50' },
  night: { label: '夜班', color: 'bg-indigo-100 text-indigo-700 border-indigo-200', bg: 'bg-indigo-50' },
  rest: { label: '休息', color: 'bg-gray-100 text-gray-600 border-gray-200', bg: 'bg-gray-50' },
  overtime: { label: '加班', color: 'bg-amber-100 text-amber-700 border-amber-200', bg: 'bg-amber-50' },
};

function getDaysInMonth(year: number, month: number) {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startDayOfWeek = firstDay.getDay();

  // 使用本地日期格式，避免 toISOString() 的 UTC 时区偏差
  const fmtLocal = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const days: { date: string; day: number; isCurrentMonth: boolean; isToday: boolean }[] = [];
  const today = new Date();
  const todayStr = fmtLocal(today);

  const prevMonthLastDay = new Date(year, month, 0).getDate();
  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    const d = prevMonthLastDay - i;
    const date = new Date(year, month - 1, d);
    days.push({ date: fmtLocal(date), day: d, isCurrentMonth: false, isToday: false });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d);
    const dateStr = fmtLocal(date);
    days.push({ date: dateStr, day: d, isCurrentMonth: true, isToday: dateStr === todayStr });
  }

  const remaining = 42 - days.length;
  for (let d = 1; d <= remaining; d++) {
    const date = new Date(year, month + 1, d);
    days.push({ date: fmtLocal(date), day: d, isCurrentMonth: false, isToday: false });
  }

  return days;
}

const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

export default function MemberSchedulePage() {
  const { user } = useAuth();
  const currentUserName = user?.name || '';
  const { schedules } = useScheduleStore();
  const [viewMode, setViewMode] = useState<'calendar' | 'table'>('calendar');
  // 默认激活「本人排班表」：仅展示当前登录组员自己的排班
  const [staffFilter, setStaffFilter] = useState<'self' | 'all'>('self');
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [selectedSchedule, setSelectedSchedule] = useState<IScheduleRecord | null>(null);

  const calendarDays = useMemo(
    () => getDaysInMonth(currentMonth.year, currentMonth.month),
    [currentMonth]
  );

  const filteredSchedules = useMemo(() => {
    if (staffFilter === 'all') return schedules;
    return schedules.filter((s) => s.staffName === currentUserName);
  }, [schedules, staffFilter, currentUserName]);

  const getSchedulesForDate = (date: string) => {
    return filteredSchedules.filter((s) => s.date === date);
  };

  const prevMonth = () => {
    setCurrentMonth((prev) => {
      const m = prev.month - 1;
      if (m < 0) return { year: prev.year - 1, month: 11 };
      return { year: prev.year, month: m };
    });
  };

  const nextMonth = () => {
    setCurrentMonth((prev) => {
      const m = prev.month + 1;
      if (m > 11) return { year: prev.year + 1, month: 0 };
      return { year: prev.year, month: m };
    });
  };

  const monthLabel = `${currentMonth.year}年${currentMonth.month + 1}月`;

  const uniqueDates = useMemo(() => {
    const dates = new Set(filteredSchedules.map((s) => s.date));
    return Array.from(dates).sort();
  }, [filteredSchedules]);

  const tableStaff = useMemo(() => {
    if (staffFilter === 'self') return [currentUserName];
    const names = new Set(filteredSchedules.map((s) => s.staffName));
    return Array.from(names);
  }, [filteredSchedules, staffFilter, currentUserName]);

  const getShiftForDateStaff = (date: string, staffName: string) => {
    return filteredSchedules.find((s) => s.date === date && s.staffName === staffName);
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-2xl font-bold text-foreground mb-1">排班表</h1>
        <p className="text-sm text-muted-foreground">查看班组排班安排与个人排班信息</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <Card className="border-border/60">
          <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setStaffFilter('self')}
                className={`inline-flex items-center gap-1.5 h-9 px-4 rounded-md text-sm font-medium transition-all ${
                  staffFilter === 'self'
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'bg-muted text-muted-foreground hover:bg-muted/70 hover:text-foreground'
                }`}
              >
                <User className="size-3.5" />
                本人排班表
              </button>
              <button
                onClick={() => setStaffFilter('all')}
                className={`inline-flex items-center gap-1.5 h-9 px-4 rounded-md text-sm font-medium transition-all ${
                  staffFilter === 'all'
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'bg-muted text-muted-foreground hover:bg-muted/70 hover:text-foreground'
                }`}
              >
                <Users className="size-3.5" />
                全部成员排班表
              </button>
            </div>
            <div className="flex-1" />
            <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as 'calendar' | 'table')} className="w-auto">
              <TabsList className="h-9">
                <TabsTrigger value="calendar" className="h-7 text-xs px-3">
                  <CalendarIcon className="size-3.5 mr-1.5" />
                  日历视图
                </TabsTrigger>
                <TabsTrigger value="table" className="h-7 text-xs px-3">
                  <List className="size-3.5 mr-1.5" />
                  表格视图
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </CardContent>
        </Card>
      </motion.div>

      <AnimatePresence mode="wait">
        {viewMode === 'calendar' && (
          <motion.div
            key="calendar"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="border-border/60">
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <div className="flex items-center gap-3">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={prevMonth}>
                    <ChevronLeft className="size-4" />
                  </Button>
                  <CardTitle className="text-lg font-semibold">{monthLabel}</CardTitle>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={nextMonth}>
                    <ChevronRight className="size-4" />
                  </Button>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span className="size-2.5 rounded-full bg-blue-400" /> 白班
                    <span className="size-2.5 rounded-full bg-orange-400 ml-2" /> 下午班
                    <span className="size-2.5 rounded-full bg-indigo-400 ml-2" /> 夜班
                    <span className="size-2.5 rounded-full bg-gray-300 ml-2" /> 休息
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="grid grid-cols-7 mb-2">
                  {weekDays.map((d, i) => (
                    <div
                      key={d}
                      className={`text-center text-xs font-medium py-2 ${
                        i === 0 || i === 6 ? 'text-muted-foreground' : 'text-foreground/70'
                      }`}
                    >
                      周{d}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1">
                  {calendarDays.map((day, idx) => {
                    const daySchedules = getSchedulesForDate(day.date);
                    return (
                      <div
                        key={idx}
                        className={`min-h-[100px] md:min-h-[120px] rounded-lg border p-1.5 transition-all ${
                          day.isCurrentMonth
                            ? 'border-border/60 bg-card hover:border-primary/30 hover:shadow-sm'
                            : 'border-transparent bg-muted/30'
                        } ${day.isToday ? 'ring-2 ring-primary ring-offset-1' : ''}`}
                      >
                        <div
                          className={`text-xs font-medium mb-1 ${
                            day.isCurrentMonth ? 'text-foreground' : 'text-muted-foreground/40'
                          } ${day.isToday ? 'text-primary' : ''}`}
                        >
                          {day.day}
                          {day.isToday && <span className="ml-1 text-[10px] text-primary">今天</span>}
                        </div>
                        <div className="space-y-1">
                          {daySchedules.slice(0, 3).map((s) => (
                            <div
                              key={s.id}
                              onClick={() => setSelectedSchedule(s)}
                              className={`text-[11px] px-1.5 py-1 rounded border cursor-pointer truncate ${shiftConfig[s.shift].color} hover:opacity-80 transition-opacity`}
                            >
                              {s.staffName} · {shiftConfig[s.shift].label}
                            </div>
                          ))}
                          {daySchedules.length > 3 && (
                            <div className="text-[10px] text-muted-foreground px-1.5">
                              +{daySchedules.length - 3} 更多
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {viewMode === 'table' && (
          <motion.div
            key="table"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="border-border/60">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-semibold">排班明细表</CardTitle>
                <CardDescription>按日期展示人员排班安排</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="w-full overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="whitespace-nowrap font-semibold">日期</TableHead>
                        {tableStaff.map((name) => (
                          <TableHead key={name} className="whitespace-nowrap font-semibold text-center">
                            {name}
                          </TableHead>
                        ))}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {uniqueDates.map((date) => (
                        <TableRow key={date}>
                          <TableCell className="font-medium whitespace-nowrap">{date}</TableCell>
                          {tableStaff.map((name) => {
                            const s = getShiftForDateStaff(date, name);
                            return (
                              <TableCell key={name} className="text-center">
                                {s ? (
                                  <Badge
                                    variant="outline"
                                    className={`${shiftConfig[s.shift].color} cursor-pointer hover:opacity-80`}
                                    onClick={() => setSelectedSchedule(s)}
                                  >
                                    {shiftConfig[s.shift].label}
                                  </Badge>
                                ) : (
                                  <span className="text-muted-foreground/40 text-xs">—</span>
                                )}
                              </TableCell>
                            );
                          })}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Schedule Detail Dialog */}
      <Dialog open={!!selectedSchedule} onOpenChange={(open) => !open && setSelectedSchedule(null)}>
        <DialogContent className="max-w-md">
          {selectedSchedule && (
            <>
              <DialogHeader>
                <DialogTitle className="text-lg font-bold">排班详情</DialogTitle>
                <DialogDescription>{selectedSchedule.date} 排班安排</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-2">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                  <Avatar className="size-10">
                    <AvatarImage src={MOCK_STAFF.find((s) => s.name === selectedSchedule.staffName)?.avatar} />
                    <AvatarFallback className="text-sm">
                      {selectedSchedule.staffName[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="font-semibold text-foreground">{selectedSchedule.staffName}</div>
                    <div className="text-xs text-muted-foreground">
                      {MOCK_STAFF.find((s) => s.name === selectedSchedule.staffName)?.position}
                    </div>
                  </div>
                  <Badge variant="outline" className={`${shiftConfig[selectedSchedule.shift].color}`}>
                    {shiftConfig[selectedSchedule.shift].label}
                  </Badge>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-sm">
                    <CalendarIcon className="size-4 text-muted-foreground shrink-0" />
                    <span className="text-muted-foreground">日期：</span>
                    <span className="text-foreground font-medium">{selectedSchedule.date}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Clock className="size-4 text-muted-foreground shrink-0" />
                    <span className="text-muted-foreground">时段：</span>
                    <span className="text-foreground font-medium">{selectedSchedule.shiftTime}</span>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setSelectedSchedule(null)}>
                  关闭
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
