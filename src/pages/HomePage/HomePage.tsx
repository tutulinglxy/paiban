import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Calendar,
  ClipboardCheck,
  Shield,
  Users,
  FileText,
  AlertTriangle,
  ChevronRight,
  Sun,
  CloudSun,
  Moon,
  TrendingUp,
  Clock,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MOCK_TODAY_DUTY } from '@/data/duty';
import { useKnowledgeStore } from '@/hooks/use-knowledge-store';
import { useApprovalStore } from '@/hooks/use-approval-store';

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const quickEntries = [
  {
    title: '安全知识库',
    desc: '反诈宣传、安全知识、应急处置',
    icon: BookOpen,
    path: '/knowledge',
    color: 'from-blue-500 to-blue-600',
    bgColor: 'bg-blue-50',
    textColor: 'text-blue-600',
  },
  {
    title: '排班管理',
    desc: '班组排班、日历视图、人员调度',
    icon: Calendar,
    path: '/schedule',
    color: 'from-indigo-500 to-indigo-600',
    bgColor: 'bg-indigo-50',
    textColor: 'text-indigo-600',
  },
  {
    title: '审批中心',
    desc: '调班换班、请假申请、审批流程',
    icon: ClipboardCheck,
    path: '/approval',
    color: 'from-emerald-500 to-emerald-600',
    bgColor: 'bg-emerald-50',
    textColor: 'text-emerald-600',
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { knowledges } = useKnowledgeStore();
  const { approvals } = useApprovalStore();
  const pendingCount = approvals.filter((a) => a.status === 'pending').length;

  const stats = [
    { label: '知识库条目', value: `${knowledges.length}`, unit: '条', icon: FileText, trend: '+3', trendUp: true },
    { label: '待审批事项', value: `${pendingCount}`, unit: '项', icon: ClipboardCheck, trend: '待处理', trendUp: false },
    { label: '班组在岗人数', value: '6', unit: '人', icon: Users, trend: '在岗', trendUp: true },
  ];

  return (
    <div className="space-y-6">
      {/* 1. Hero Banner */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary via-secondary to-primary p-6 md:p-8 text-white shadow-lg"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-1/3 w-48 h-48 bg-info/20 rounded-full translate-y-1/2" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Shield className="size-6 text-info" />
              <span className="text-info text-sm font-medium">铁路公安基层警务系统</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-wide mb-2">平安值守管理端</h1>
            <p className="text-white/70 text-sm md:text-base">
              守护平安出行 · 规范警务管理 · 提升执勤效能
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-3xl font-bold text-info">{MOCK_TODAY_DUTY.teamName}</div>
              <div className="text-sm text-white/70">今日值班班组</div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* 2. Stats - 三等分 */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <motion.div key={stat.label} variants={item}>
              <Card className="hover:shadow-md transition-shadow border-border/60">
                <CardContent className="p-4 md:p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className={`p-2 rounded-lg bg-primary/10`}>
                      <Icon className="size-5 text-primary" />
                    </div>
                    <span className={`text-xs font-medium flex items-center gap-0.5 ${stat.trendUp ? 'text-emerald-600' : 'text-amber-600'}`}>
                      {stat.trendUp && <TrendingUp className="size-3" />}
                      {stat.trend}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl md:text-3xl font-bold text-foreground tabular-nums">{stat.value}</span>
                    <span className="text-sm text-muted-foreground">{stat.unit}</span>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">{stat.label}</div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </motion.div>

      {/* 3. 三竖条并列：功能入口 | 今日值班 | 最新知识 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 3-① 垂直功能入口 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Card className="h-full border-border/60">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-semibold">功能快捷入口</CardTitle>
                <Button variant="ghost" size="sm" className="text-xs text-muted-foreground">
                  全部功能 <ChevronRight className="size-3 ml-1" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex flex-col gap-3">
                {quickEntries.map((entry) => {
                  const Icon = entry.icon;
                  return (
                    <motion.button
                      key={entry.title}
                      whileHover={{ x: 4 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ duration: 0.2 }}
                      onClick={() => navigate(entry.path)}
                      className="group relative flex items-center gap-3 p-3 rounded-xl border border-border/60 bg-card hover:border-primary/30 hover:shadow-md transition-all text-left w-full"
                    >
                      <div className={`p-2.5 rounded-lg ${entry.bgColor} shrink-0 group-hover:scale-110 transition-transform`}>
                        <Icon className={`size-5 ${entry.textColor}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-foreground mb-0.5">{entry.title}</div>
                        <div className="text-xs text-muted-foreground leading-relaxed truncate">{entry.desc}</div>
                      </div>
                      <ChevronRight className="size-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                      {entry.title === '审批中心' && pendingCount > 0 && (
                        <Badge variant="destructive" className="absolute top-2 right-2 text-[10px] h-5 px-1.5">
                          {pendingCount}待办
                        </Badge>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* 3-② 今日值班 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <Card className="h-full border-border/60">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <Clock className="size-4 text-primary" />
                  今日值班
                </CardTitle>
                <Badge variant="outline" className="text-xs">
                  {MOCK_TODAY_DUTY.date}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-0 space-y-4">
              {/* Leader */}
              <div className="flex items-center gap-3 p-3 rounded-lg bg-primary/5 border border-primary/10">
                <Avatar className="size-10 border-2 border-primary/30">
                  <AvatarImage src={MOCK_TODAY_DUTY.leaderAvatar} />
                  <AvatarFallback className="text-sm">
                    {MOCK_TODAY_DUTY.leaderName[0]}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-foreground text-sm">{MOCK_TODAY_DUTY.leaderName}</div>
                  <div className="text-xs text-muted-foreground">{MOCK_TODAY_DUTY.leaderPosition}</div>
                </div>
                <Badge className="bg-primary/10 text-primary border-0 text-xs">值班领导</Badge>
              </div>

              {/* Shifts - 多人员垂直列表 */}
              {MOCK_TODAY_DUTY.shifts.map((shift) => (
                <div key={shift.type} className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                    {shift.type === 'day' ? (
                      <Sun className="size-3.5 text-amber-500" />
                    ) : shift.type === 'afternoon' ? (
                      <CloudSun className="size-3.5 text-orange-500" />
                    ) : (
                      <Moon className="size-3.5 text-indigo-500" />
                    )}
                    <span>{shift.type === 'day' ? '白班' : shift.type === 'afternoon' ? '下午班' : '夜班'}</span>
                    <span className="text-border">·</span>
                    <span>{shift.time}</span>
                  </div>
                  <div className="space-y-1.5">
                    {shift.staff.map((s) => (
                      <div
                        key={s.id}
                        className="flex items-center gap-2.5 p-1.5 rounded-md hover:bg-muted/40 transition-colors"
                      >
                        <Avatar className="size-8 border border-border shrink-0">
                          <AvatarImage src={s.avatar} />
                          <AvatarFallback className="text-xs">
                            {s.name[0]}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm font-medium text-foreground truncate">{s.name}</span>
                        <span className="text-xs text-muted-foreground truncate ml-auto">{s.position}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              {/* Notice */}
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-100">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="size-4 text-amber-600 shrink-0 mt-0.5" />
                  <div className="text-xs text-amber-800 leading-relaxed">
                    <span className="font-semibold">今日重点：</span>
                    {MOCK_TODAY_DUTY.notice}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* 3-③ 最新安全知识 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <Card className="h-full border-border/60">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <BookOpen className="size-4 text-primary" />
                  最新知识
                </CardTitle>
                <Button variant="ghost" size="sm" className="text-xs text-muted-foreground" onClick={() => navigate('/knowledge')}>
                  去学习 <ChevronRight className="size-3 ml-1" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex flex-col gap-2">
                {knowledges.slice(0, 5).map((k) => (
                  <div
                    key={k.id}
                    onClick={() => navigate('/knowledge')}
                    className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors group"
                  >
                    <div className="p-1.5 rounded-md bg-primary/10 shrink-0 mt-0.5">
                      <FileText className="size-3.5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-foreground group-hover:text-primary transition-colors truncate">
                        {k.title}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{k.summary}</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
