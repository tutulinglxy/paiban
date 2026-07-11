import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ClipboardCheck,
  RefreshCw,
  CalendarClock,
  UserX,
  Check,
  X,
  Clock,
  ChevronRight,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from '@/components/ui/sheet';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { toast } from 'sonner';
import { type IApproval } from '@/data/approvals';
import { MOCK_STAFF } from '@/data/staff';
import { useAuth } from '@/hooks/use-auth';
import { useApprovalStore } from '@/hooks/use-approval-store';

const typeConfig = {
  swap: { label: '换班申请', icon: RefreshCw, color: 'bg-blue-50 text-blue-700 border-blue-200', bg: 'bg-blue-50', textColor: 'text-blue-700' },
  change: { label: '调班申请', icon: CalendarClock, color: 'bg-purple-50 text-purple-700 border-purple-200', bg: 'bg-purple-50', textColor: 'text-purple-700' },
  leave: { label: '请假申请', icon: UserX, color: 'bg-amber-50 text-amber-700 border-amber-200', bg: 'bg-amber-50', textColor: 'text-amber-700' },
};

const statusConfig = {
  pending: { label: '待警长审核', color: 'bg-amber-100 text-amber-700 border-amber-200' },
  approved: { label: '已通过', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  rejected: { label: '已驳回', color: 'bg-rose-100 text-rose-700 border-rose-200' },
};

export default function MemberApprovalPage() {
  const { user } = useAuth();
  const applicantId = user?.account || '123456';
  const { approvals: storeApprovals, addApproval, withdraw } = useApprovalStore();
  // 组员端：仅展示当前登录组员自己发起的审批单据
  const approvals = useMemo(
    () => storeApprovals.filter((a) => a.applicantId === applicantId),
    [storeApprovals, applicantId]
  );
  const [activeTab, setActiveTab] = useState<string>('pending');
  const [selectedApproval, setSelectedApproval] = useState<IApproval | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);

  // 新建审批表单
  const [formType, setFormType] = useState<string>('leave');
  const [formStartDate, setFormStartDate] = useState('');
  const [formEndDate, setFormEndDate] = useState('');
  const [formReason, setFormReason] = useState('');
  const [formDetail, setFormDetail] = useState('');
  // 调班/换班扩展字段
  const [formApplicantDate, setFormApplicantDate] = useState(''); // 发起人要调换的日期
  const [formTargetShift, setFormTargetShift] = useState<string>(''); // 调班目标班次
  const [formSwapWith, setFormSwapWith] = useState<string>(''); // 换班对象
  const [formSwapDate, setFormSwapDate] = useState<string>(''); // 对方日期

  const filteredApprovals = useMemo(() => {
    let result = approvals;
    if (activeTab !== 'all') {
      result = result.filter((a) => a.status === activeTab);
    }
    return result;
  }, [approvals, activeTab]);

  const pendingCount = approvals.filter((a) => a.status === 'pending').length;
  const approvedCount = approvals.filter((a) => a.status === 'approved').length;
  const rejectedCount = approvals.filter((a) => a.status === 'rejected').length;

  const handleWithdraw = (id: string) => {
    withdraw(id);
    setSelectedApproval(null);
    toast.success('已撤回申请');
  };

  const handleSubmit = () => {
    if (!formType) {
      toast.error('请选择审批类型');
      return;
    }
    if (!formReason.trim()) {
      toast.error('请输入申请事由');
      return;
    }

    const applicantName = user?.name || '李卫东';

    if (formType === 'leave') {
      // 请假：起止日期必填
      if (!formStartDate || !formEndDate) {
        toast.error('请选择请假起止时间');
        return;
      }
      addApproval({
        applicantId,
        applicantName,
        type: 'leave',
        reason: formReason.trim(),
        startDate: formStartDate,
        endDate: formEndDate,
        detail: formDetail.trim(),
      });
    } else if (formType === 'change') {
      // 调班：申请日期 + 目标班次必填
      if (!formApplicantDate) {
        toast.error('请选择需要调班的日期');
        return;
      }
      if (!formTargetShift) {
        toast.error('请选择希望调换到的新班次');
        return;
      }
      addApproval({
        applicantId,
        applicantName,
        type: 'change',
        reason: formReason.trim(),
        originalSchedule: { date: formApplicantDate, shift: '原班次' },
        targetSchedule: { date: formApplicantDate, shift: formTargetShift },
        detail: formDetail.trim(),
      });
    } else if (formType === 'swap') {
      // 换班：申请日期 + 换班对象 + 对方日期必填
      if (!formApplicantDate) {
        toast.error('请选择本人的换班日期');
        return;
      }
      if (!formSwapWith) {
        toast.error('请选择换班对象');
        return;
      }
      if (!formSwapDate) {
        toast.error('请选择对方的换班日期');
        return;
      }
      addApproval({
        applicantId,
        applicantName,
        type: 'swap',
        reason: formReason.trim(),
        originalSchedule: { date: formApplicantDate, shift: '本人原班次' },
        targetSchedule: { date: formSwapDate, shift: '对方原班次', swapWith: formSwapWith },
        detail: formDetail.trim(),
      });
    }

    setShowAddDialog(false);
    // 重置所有表单字段
    setFormType('leave');
    setFormStartDate('');
    setFormEndDate('');
    setFormReason('');
    setFormDetail('');
    setFormApplicantDate('');
    setFormTargetShift('');
    setFormSwapWith('');
    setFormSwapDate('');
    toast.success('申请已提交', { description: '请等待警长审核' });
  };

  const stats = [
    { label: '待审核', value: pendingCount, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: '已通过', value: approvedCount, icon: Check, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: '已驳回', value: rejectedCount, icon: X, color: 'text-rose-600', bg: 'bg-rose-50' },
    { label: '全部申请', value: approvals.length, icon: ClipboardCheck, color: 'text-primary', bg: 'bg-primary/10' },
  ];

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold text-foreground mb-1">审批中心</h1>
          <p className="text-sm text-muted-foreground">提交调班、换班、请假等申请，查看审批进度</p>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-4"
      >
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 + idx * 0.05 }}
            >
              <Card className="border-border/60 hover:shadow-sm transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-lg ${stat.bg}`}>
                      <Icon className={`size-5 ${stat.color}`} />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-foreground tabular-nums">{stat.value}</div>
                      <div className="text-xs text-muted-foreground">{stat.label}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Tabs + List */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        <Card className="border-border/60">
          <CardHeader className="pb-0">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <ClipboardCheck className="size-4 text-primary" />
              我的申请
            </CardTitle>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-2">
              <TabsList>
                <TabsTrigger value="pending" className="text-sm">
                  待审核
                  {pendingCount > 0 && (
                    <Badge variant="destructive" className="ml-1.5 text-[10px] h-4 px-1">
                      {pendingCount}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="approved" className="text-sm">已通过</TabsTrigger>
                <TabsTrigger value="rejected" className="text-sm">已驳回</TabsTrigger>
                <TabsTrigger value="all" className="text-sm">全部</TabsTrigger>
              </TabsList>
            </Tabs>
          </CardHeader>
          <CardContent className="pt-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="space-y-3"
              >
                {filteredApprovals.length === 0 ? (
                  <div className="py-16 text-center">
                    <div className="size-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                      <ClipboardCheck className="size-8 text-muted-foreground" />
                    </div>
                    <p className="text-muted-foreground">暂无{statusConfig[activeTab as keyof typeof statusConfig]?.label || '申请'}</p>
                  </div>
                ) : (
                  filteredApprovals.map((approval, idx) => {
                    const TypeIcon = typeConfig[approval.type].icon;
                    return (
                      <motion.div
                        key={approval.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: idx * 0.05 }}
                        whileHover={{ y: -1 }}
                        onClick={() => setSelectedApproval(approval)}
                        className="flex items-center gap-4 p-4 rounded-xl border border-border/60 hover:border-primary/30 hover:shadow-sm transition-all cursor-pointer group bg-card"
                      >
                        <div className={`p-3 rounded-lg ${typeConfig[approval.type].bg}`}>
                          <TypeIcon className={`size-5 ${typeConfig[approval.type].textColor}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-foreground truncate">
                              {typeConfig[approval.type].label}
                            </h3>
                            <Badge
                              variant="outline"
                              className={`text-[10px] h-5 border ${statusConfig[approval.status].color}`}
                            >
                              {statusConfig[approval.status].label}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground line-clamp-1">{approval.reason}</p>
                          <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Clock className="size-3" />
                              {approval.submitDate} 提交
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="size-5 text-muted-foreground/40 group-hover:text-primary group-hover:translate-x-1 transition-all shrink-0" />
                      </motion.div>
                    );
                  })
                )}
              </motion.div>
            </AnimatePresence>
          </CardContent>
        </Card>
      </motion.div>

      {/* 悬浮新建审批按钮 */}
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.3 }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        onClick={() => setShowAddDialog(true)}
        className="fixed bottom-8 right-8 z-40 size-14 rounded-full bg-primary text-primary-foreground shadow-lg hover:bg-primary/90 flex items-center justify-center group"
        aria-label="新建审批"
      >
        <Plus className="size-6" />
        <span className="absolute right-16 whitespace-nowrap bg-foreground text-background text-xs px-2.5 py-1.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          新建审批
        </span>
      </motion.button>

      {/* Detail Sheet */}
      <Sheet open={!!selectedApproval} onOpenChange={(open) => !open && setSelectedApproval(null)}>
        <SheetContent className="w-full sm:max-w-md overflow-y-auto">
          {selectedApproval && (
            <>
              <SheetHeader className="text-left pb-4">
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline" className={`text-xs border ${typeConfig[selectedApproval.type].color}`}>
                    {typeConfig[selectedApproval.type].label}
                  </Badge>
                  <Badge variant="outline" className={`text-xs border ${statusConfig[selectedApproval.status].color}`}>
                    {statusConfig[selectedApproval.status].label}
                  </Badge>
                </div>
                <SheetTitle className="text-lg font-bold">申请详情</SheetTitle>
                <SheetDescription>提交时间：{selectedApproval.submitDate}</SheetDescription>
              </SheetHeader>

              <div className="space-y-5">
                {/* Applicant */}
                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                  <Avatar className="size-10">
                    <AvatarImage src="" />
                    <AvatarFallback className="text-sm">
                      {selectedApproval.applicantName[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-semibold text-foreground">{selectedApproval.applicantName}</div>
                    <div className="text-xs text-muted-foreground">{user?.position} · 第一执勤班组</div>
                  </div>
                </div>

                {/* Time range */}
                {(selectedApproval.startDate || selectedApproval.originalSchedule) && (
                  <div className="space-y-2">
                    <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                      <span className="size-1 rounded-full bg-primary" />
                      申请时间
                    </h4>
                    <div className="p-3 rounded-lg border border-border/60 bg-card">
                      {selectedApproval.startDate ? (
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">起止时间</span>
                          <span className="text-sm font-medium">{selectedApproval.startDate} ~ {selectedApproval.endDate}</span>
                        </div>
                      ) : selectedApproval.originalSchedule ? (
                        <>
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">日期</span>
                            <span className="text-sm font-medium">{selectedApproval.originalSchedule.date}</span>
                          </div>
                          <div className="flex items-center justify-between mt-2">
                            <span className="text-sm text-muted-foreground">班次</span>
                            <Badge variant="outline" className="text-xs">{selectedApproval.originalSchedule.shift}</Badge>
                          </div>
                        </>
                      ) : null}
                    </div>
                  </div>
                )}

                {/* Target */}
                {selectedApproval.targetSchedule && (
                  <div className="space-y-2">
                    <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                      <span className="size-1 rounded-full bg-primary" />
                      申请调整为
                    </h4>
                    <div className="p-3 rounded-lg border border-border/60 bg-card">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">日期</span>
                        <span className="text-sm font-medium">{selectedApproval.targetSchedule.date}</span>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-sm text-muted-foreground">班次</span>
                        <Badge variant="outline" className="text-xs">{selectedApproval.targetSchedule.shift}</Badge>
                      </div>
                      {selectedApproval.targetSchedule.swapWith && (
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-sm text-muted-foreground">对调人员</span>
                          <span className="text-sm font-medium">{selectedApproval.targetSchedule.swapWith}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Reason */}
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                    <span className="size-1 rounded-full bg-primary" />
                    申请事由
                  </h4>
                  <p className="text-sm text-foreground/80 leading-relaxed p-3 rounded-lg bg-muted/50">
                    {selectedApproval.reason}
                  </p>
                </div>

                {/* Detail */}
                {selectedApproval.detail && (
                  <div className="space-y-2">
                    <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                      <span className="size-1 rounded-full bg-primary" />
                      详细说明
                    </h4>
                    <p className="text-sm text-foreground/80 leading-relaxed p-3 rounded-lg bg-muted/50">
                      {selectedApproval.detail}
                    </p>
                  </div>
                )}

                {/* Approval Result */}
                {selectedApproval.status !== 'pending' && (
                  <div className="space-y-2">
                    <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                      <span className="size-1 rounded-full bg-primary" />
                      审批结果
                    </h4>
                    <div className="p-3 rounded-lg border border-border/60 bg-card space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">审批人</span>
                        <span className="text-sm font-medium">{selectedApproval.approver}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">审批时间</span>
                        <span className="text-sm">{selectedApproval.approvalDate}</span>
                      </div>
                      <div className="pt-2 border-t border-border/60">
                        <span className="text-sm text-muted-foreground block mb-1">审批意见</span>
                        <p className="text-sm text-foreground/80">{selectedApproval.approvalRemark}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <SheetFooter className="mt-6 flex-row gap-2">
                {selectedApproval.status === 'pending' ? (
                  <Button
                    variant="outline"
                    className="w-full text-amber-600 border-amber-200 hover:bg-amber-50 hover:text-amber-700"
                    onClick={() => handleWithdraw(selectedApproval.id)}
                  >
                    <RotateCcw className="size-4 mr-1.5" />
                    撤回申请
                  </Button>
                ) : (
                  <Button variant="outline" className="w-full" onClick={() => setSelectedApproval(null)}>
                    关闭
                  </Button>
                )}
              </SheetFooter>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* 新建审批弹窗 */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-md p-0 overflow-hidden h-[70vh] flex flex-col">
          <DialogHeader className="px-6 py-5 border-b border-border/60 shrink-0">
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <Plus className="size-5 text-primary" />
              新建审批
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground mt-1">
              填写审批类型与申请内容，提交后等待警长审核
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto overflow-x-hidden">
            <div className="px-6 py-5 space-y-5">
              {/* 审批类型 */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">
                  审批类型<span className="text-destructive ml-0.5">*</span>
                </label>
                <Select value={formType} onValueChange={setFormType}>
                  <SelectTrigger className="w-full h-11">
                    <SelectValue placeholder="请选择审批类型" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="swap">换班申请</SelectItem>
                    <SelectItem value="change">调班申请</SelectItem>
                    <SelectItem value="leave">请假申请</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* 起止时间 - 仅请假显示 */}
              {formType === 'leave' && (
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">
                    请假起止时间<span className="text-destructive ml-0.5">*</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="date"
                      value={formStartDate}
                      onChange={(e) => setFormStartDate(e.target.value)}
                      className="flex-1 h-11 px-3 rounded-md border border-input bg-background text-sm outline-none focus:ring-2 focus:ring-ring/30"
                    />
                    <span className="text-muted-foreground">~</span>
                    <input
                      type="date"
                      value={formEndDate}
                      onChange={(e) => setFormEndDate(e.target.value)}
                      className="flex-1 h-11 px-3 rounded-md border border-input bg-background text-sm outline-none focus:ring-2 focus:ring-ring/30"
                    />
                  </div>
                </div>
              )}

              {/* 调班：申请日期 + 目标班次 */}
              {formType === 'change' && (
                <>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-foreground">
                      需要调班的日期<span className="text-destructive ml-0.5">*</span>
                    </label>
                    <input
                      type="date"
                      value={formApplicantDate}
                      onChange={(e) => setFormApplicantDate(e.target.value)}
                      className="w-full h-11 px-3 rounded-md border border-input bg-background text-sm outline-none focus:ring-2 focus:ring-ring/30"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-foreground">
                      希望调换到的新班次<span className="text-destructive ml-0.5">*</span>
                    </label>
                    <Select value={formTargetShift} onValueChange={setFormTargetShift}>
                      <SelectTrigger className="w-full h-11">
                        <SelectValue placeholder="请选择目标班次" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="白班">白班 (08:00-18:00)</SelectItem>
                        <SelectItem value="下午班">下午班 (12:00-20:00)</SelectItem>
                        <SelectItem value="夜班">夜班 (18:00-08:00)</SelectItem>
                        <SelectItem value="休息">休息</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}

              {/* 换班：本人日期 + 换班对象 + 对方日期 */}
              {formType === 'swap' && (
                <>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-foreground">
                      本人换班日期<span className="text-destructive ml-0.5">*</span>
                    </label>
                    <input
                      type="date"
                      value={formApplicantDate}
                      onChange={(e) => setFormApplicantDate(e.target.value)}
                      className="w-full h-11 px-3 rounded-md border border-input bg-background text-sm outline-none focus:ring-2 focus:ring-ring/30"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-foreground">
                      换班对象<span className="text-destructive ml-0.5">*</span>
                    </label>
                    <Select value={formSwapWith} onValueChange={setFormSwapWith}>
                      <SelectTrigger className="w-full h-11">
                        <SelectValue placeholder="请选择换班对象" />
                      </SelectTrigger>
                      <SelectContent>
                        {MOCK_STAFF.filter((s) => s.name !== (user?.name || '李卫东')).map((s) => (
                          <SelectItem key={s.id} value={s.name}>
                            {s.name} · {s.position}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-foreground">
                      对方换班日期<span className="text-destructive ml-0.5">*</span>
                    </label>
                    <input
                      type="date"
                      value={formSwapDate}
                      onChange={(e) => setFormSwapDate(e.target.value)}
                      className="w-full h-11 px-3 rounded-md border border-input bg-background text-sm outline-none focus:ring-2 focus:ring-ring/30"
                    />
                  </div>
                </>
              )}

              {/* 申请事由 */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">
                  申请事由<span className="text-destructive ml-0.5">*</span>
                </label>
                <Input
                  value={formReason}
                  onChange={(e) => setFormReason(e.target.value)}
                  placeholder="请简要说明申请事由"
                  className="h-11"
                  maxLength={50}
                />
              </div>

              {/* 详细说明 */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">
                  详细说明
                </label>
                <Textarea
                  value={formDetail}
                  onChange={(e) => setFormDetail(e.target.value)}
                  placeholder="请详细描述申请原因、工作交接安排等"
                  className="h-28 resize-none leading-relaxed"
                  style={{ lineHeight: '1.8' }}
                />
              </div>
            </div>
          </div>

          <div className="px-6 py-4 border-t border-border/60 flex justify-end gap-2 bg-muted/30 shrink-0">
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>
              取消
            </Button>
            <Button onClick={handleSubmit}>
              提交申请
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
