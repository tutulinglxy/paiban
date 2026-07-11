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
  User,
  FileText,
  ChevronRight,
  AlertCircle,
  Search,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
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
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { toast } from 'sonner';
import { type IApproval } from '@/data/approvals';
import { useApprovalStore } from '@/hooks/use-approval-store';
import { useScheduleStore } from '@/hooks/use-schedule-store';

const typeConfig = {
  swap: { label: '换班申请', icon: RefreshCw, color: 'bg-blue-50 text-blue-700 border-blue-200', bg: 'bg-blue-50', textColor: 'text-blue-700' },
  change: { label: '调班申请', icon: CalendarClock, color: 'bg-purple-50 text-purple-700 border-purple-200', bg: 'bg-purple-50', textColor: 'text-purple-700' },
  leave: { label: '请假申请', icon: UserX, color: 'bg-amber-50 text-amber-700 border-amber-200', bg: 'bg-amber-50', textColor: 'text-amber-700' },
};

const statusConfig = {
  pending: { label: '待审批', color: 'bg-amber-100 text-amber-700 border-amber-200' },
  approved: { label: '已通过', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  rejected: { label: '已驳回', color: 'bg-rose-100 text-rose-700 border-rose-200' },
};

export default function ApprovalPage() {
  const { approvals, approve, reject } = useApprovalStore();
  const { applyApprovalToSchedule } = useScheduleStore();
  const [activeTab, setActiveTab] = useState<string>('pending');
  const [selectedApproval, setSelectedApproval] = useState<IApproval | null>(null);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');

  const filteredApprovals = useMemo(() => {
    let result = approvals;
    if (activeTab !== 'all') {
      result = result.filter((a) => a.status === activeTab);
    }
    if (searchKeyword) {
      const keyword = searchKeyword.trim().toLowerCase();
      result = result.filter((a) => a.applicantName.toLowerCase().includes(keyword));
    }
    return result;
  }, [approvals, activeTab, searchKeyword]);

  const pendingCount = approvals.filter((a) => a.status === 'pending').length;
  const approvedCount = approvals.filter((a) => a.status === 'approved').length;
  const rejectedCount = approvals.filter((a) => a.status === 'rejected').length;

  const handleApprove = (id: string) => {
    const target = approvals.find((a) => a.id === id);
    approve(id, '张建国');
    // 审批通过后自动同步排班数据
    if (target) {
      applyApprovalToSchedule(target);
      const typeLabel =
        target.type === 'leave' ? '请假' : target.type === 'change' ? '调班' : '换班';
      toast.success('审批已通过', {
        description: `${typeLabel}申请已生效，排班数据已自动同步`,
      });
    } else {
      toast.success('审批已通过', { description: '申请人将收到通知' });
    }
    setSelectedApproval(null);
  };

  const handleReject = () => {
    if (!selectedApproval) return;
    reject(selectedApproval.id, '张建国', rejectReason || '申请不符合要求');
    setSelectedApproval(null);
    setShowRejectDialog(false);
    setRejectReason('');
    toast.error('已驳回申请', { description: '申请人将收到驳回通知' });
  };

  const stats = [
    { label: '待审批', value: pendingCount, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: '已通过', value: approvedCount, icon: Check, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: '已驳回', value: rejectedCount, icon: X, color: 'text-rose-600', bg: 'bg-rose-50' },
    { label: '全部申请', value: approvals.length, icon: FileText, color: 'text-primary', bg: 'bg-primary/10' },
  ];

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
          <h1 className="text-2xl font-bold text-foreground mb-1">审批中心</h1>
          <p className="text-sm text-muted-foreground">调班、换班、请假等异动申请的审批管理</p>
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
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <ClipboardCheck className="size-4 text-primary" />
                申请列表
              </CardTitle>
              <div className="relative w-52">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="search"
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  placeholder="搜索申请人姓名..."
                  className="h-9 w-full rounded-md border border-input bg-background pl-8 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring/30 transition-all"
                />
              </div>
            </div>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-2">
              <TabsList>
                <TabsTrigger value="pending" className="text-sm">
                  待审批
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
                              {approval.applicantName} · {typeConfig[approval.type].label}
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
                              <User className="size-3" />
                              {approval.applicantName}
                            </span>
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
                <SheetTitle className="text-lg font-bold">{selectedApproval.applicantName} 的申请</SheetTitle>
                <SheetDescription>提交时间：{selectedApproval.submitDate}</SheetDescription>
              </SheetHeader>

              <div className="space-y-5">
                {/* Applicant Info */}
                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                  <Avatar className="size-10">
                    <AvatarImage src="" />
                    <AvatarFallback className="text-sm">
                      {selectedApproval.applicantName[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-semibold text-foreground">{selectedApproval.applicantName}</div>
                    <div className="text-xs text-muted-foreground">一级警员 · 第一执勤班组</div>
                  </div>
                </div>

                {/* Original Schedule */}
                {selectedApproval.originalSchedule && (
                  <div className="space-y-2">
                    <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                      <span className="size-1 rounded-full bg-primary" />
                      原排班
                    </h4>
                    <div className="p-3 rounded-lg border border-border/60 bg-card">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">日期</span>
                        <span className="text-sm font-medium">{selectedApproval.originalSchedule.date}</span>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-sm text-muted-foreground">班次</span>
                        <Badge variant="outline" className="text-xs">
                          {selectedApproval.originalSchedule.shift}
                        </Badge>
                      </div>
                    </div>
                  </div>
                )}

                {/* Target Schedule */}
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
                        <Badge variant="outline" className="text-xs">
                          {selectedApproval.targetSchedule.shift}
                        </Badge>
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
                  <>
                    <Button
                      variant="outline"
                      className="flex-1 text-rose-600 border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                      onClick={() => setShowRejectDialog(true)}
                    >
                      <X className="size-4 mr-1.5" />
                      驳回
                    </Button>
                    <Button className="flex-1" onClick={() => handleApprove(selectedApproval.id)}>
                      <Check className="size-4 mr-1.5" />
                      通过
                    </Button>
                  </>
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

      {/* Reject Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">驳回申请</DialogTitle>
            <DialogDescription>请填写驳回理由，以便申请人了解原因</DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="请输入驳回理由..."
              className="min-h-[100px] resize-none"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRejectDialog(false)}>
              取消
            </Button>
            <Button
              variant="destructive"
              onClick={handleReject}
              disabled={!rejectReason.trim()}
            >
              确认驳回
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
