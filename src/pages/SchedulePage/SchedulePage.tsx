import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar as CalendarIcon,
  LayoutGrid,
  List,
  ChevronLeft,
  ChevronRight,
  Plus,
  Users,
  Clock,
  X,
  Check,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
import { toast } from 'sonner';
import { type IScheduleRecord } from '@/data/schedule';
import { useScheduleStore } from '@/hooks/use-schedule-store';
import { MOCK_STAFF } from '@/data/staff';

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

  // Previous month days
  const prevMonthLastDay = new Date(year, month, 0).getDate();
  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    const d = prevMonthLastDay - i;
    const date = new Date(year, month - 1, d);
    days.push({
      date: fmtLocal(date),
      day: d,
      isCurrentMonth: false,
      isToday: false,
    });
  }

  // Current month days
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d);
    const dateStr = fmtLocal(date);
    days.push({
      date: dateStr,
      day: d,
      isCurrentMonth: true,
      isToday: dateStr === todayStr,
    });
  }

  // Next month days to fill 42 cells (6 weeks)
  const remaining = 42 - days.length;
  for (let d = 1; d <= remaining; d++) {
    const date = new Date(year, month + 1, d);
    days.push({
      date: fmtLocal(date),
      day: d,
      isCurrentMonth: false,
      isToday: false,
    });
  }

  return days;
}

const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

export default function SchedulePage() {
  const [viewMode, setViewMode] = useState<'calendar' | 'table'>('calendar');
  const [selectedStaff, setSelectedStaff] = useState<string>('all');
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [selectedSchedule, setSelectedSchedule] = useState<IScheduleRecord | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const { schedules, addSchedule, publishSchedules } = useScheduleStore();
  const [newStaff, setNewStaff] = useState<string>('');
  const [newShift, setNewShift] = useState<string>('day');
  const [newDate, setNewDate] = useState<string>(() => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  });

  const calendarDays = useMemo(
    () => getDaysInMonth(currentMonth.year, currentMonth.month),
    [currentMonth]
  );

  const filteredSchedules = useMemo(() => {
    return schedules.filter((s) => selectedStaff === 'all' || s.staffName === selectedStaff);
  }, [schedules, selectedStaff]);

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

  const handlePublish = () => {
    publishSchedules();
    toast.success('排班已发布公示', { description: '所有人员将收到排班通知' });
  };

  const monthLabel = `${currentMonth.year}年${currentMonth.month + 1}月`;

  // Table view: group by date, staff as columns
  const uniqueDates = useMemo(() => {
    const dates = new Set(filteredSchedules.map((s) => s.date));
    return Array.from(dates).sort();
  }, [filteredSchedules]);

  const tableStaff = useMemo(() => {
    if (selectedStaff !== 'all') return [selectedStaff];
    const names = new Set(filteredSchedules.map((s) => s.staffName));
    return Array.from(names);
  }, [filteredSchedules, selectedStaff]);

  const getShiftForDateStaff = (date: string, staffName: string) => {
    return filteredSchedules.find((s) => s.date === date && s.staffName === staffName);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold text-foreground mb-1">排班管理</h1>
          <p className="text-sm text-muted-foreground">班组排班总览与个人排班查询管理</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handlePublish}>
            <Check className="size-4 mr-1.5" />
            发布排班
          </Button>
          <Button size="sm" onClick={() => setShowAddDialog(true)}>
            <Plus className="size-4 mr-1.5" />
            新增排班
          </Button>
        </div>
      </motion.div>

      {/* Toolbar */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <Card className="border-border/60">
          <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex items-center gap-3">
              <Users className="size-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground shrink-0">人员筛选：</span>
              <Select value={selectedStaff} onValueChange={setSelectedStaff}>
                <SelectTrigger className="w-40 h-9">
                  <SelectValue placeholder="全部人员" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部人员</SelectItem>
                  {MOCK_STAFF.map((s) => (
                    <SelectItem key={s.id} value={s.name}>
                      {s.name} · {s.position}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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

      {/* Calendar View */}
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
                {/* Week day headers */}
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

                {/* Calendar grid */}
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
                          {day.isToday && (
                            <span className="ml-1 text-[10px] text-primary">今天</span>
                          )}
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

        {/* Table View */}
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

      {/* Add Schedule Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">新增排班</DialogTitle>
            <DialogDescription>录入新的排班安排</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">选择人员</label>
              <Select value={newStaff} onValueChange={setNewStaff}>
                <SelectTrigger>
                  <SelectValue placeholder="选择人员" />
                </SelectTrigger>
                <SelectContent>
                  {MOCK_STAFF.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name} · {s.position}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">班次类型</label>
              <Select value={newShift} onValueChange={setNewShift}>
                <SelectTrigger>
                  <SelectValue placeholder="选择班次" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="day">白班</SelectItem>
                  <SelectItem value="afternoon">下午班</SelectItem>
                  <SelectItem value="night">夜班</SelectItem>
                  <SelectItem value="rest">休息</SelectItem>
                  <SelectItem value="overtime">加班</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">排班日期</label>
              <input
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm outline-none focus:ring-2 focus:ring-ring/30"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>
              取消
            </Button>
            <Button
              onClick={() => {
                if (!newStaff) {
                  toast.error('请选择人员');
                  return;
                }
                const staff = MOCK_STAFF.find((s) => s.id === newStaff);
                const shiftKey = newShift as keyof typeof shiftConfig;
                const shiftTimeMap: Record<string, string> = {
                  day: '08:00-18:00',
                  afternoon: '12:00-20:00',
                  night: '18:00-08:00',
                  rest: '休息',
                  overtime: '08:00-20:00',
                };
                const newRecord: IScheduleRecord = {
                  id: `s-${Date.now()}`,
                  date: newDate,
                  staffId: newStaff,
                  staffName: staff?.name || '',
                  shift: shiftKey,
                  shiftTime: shiftTimeMap[newShift] || '',
                  duties: shiftKey === 'rest' ? '' : '站区巡逻执勤',
                };
                addSchedule(newRecord);
                setShowAddDialog(false);
                setNewStaff('');
                setNewShift('day');
                setNewDate(() => {
                  const d = new Date();
                  const y = d.getFullYear();
                  const m = String(d.getMonth() + 1).padStart(2, '0');
                  const day = String(d.getDate()).padStart(2, '0');
                  return `${y}-${m}-${day}`;
                });
                toast.success('排班已添加', {
                  description: `${staff?.name || ''} ${newDate} ${shiftConfig[shiftKey]?.label || ''} 已录入，请在发布后正式生效`,
                });
              }}
            >
              确认添加
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
