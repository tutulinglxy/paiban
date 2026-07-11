import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, User, Lock, ChevronRight, ArrowLeft, Users, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth, type UserRole } from '@/hooks/use-auth';
import { toast } from 'sonner';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = () => {
    if (!selectedRole) return;
    if (!account.trim() || !password.trim()) {
      setError('请输入账号和密码');
      return;
    }
    const ok = login(selectedRole, account.trim(), password.trim());
    if (!ok) {
      setError('账号或密码错误');
      return;
    }
    toast.success('登录成功');
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary via-primary to-secondary flex items-center justify-center p-4">
      {/* 背景装饰 */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full -translate-y-1/3 translate-x-1/3" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-info/10 rounded-full translate-y-1/3 -translate-x-1/3" />

      <div className="relative z-10 w-full max-w-md">
        {/* Logo & Title */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center size-16 rounded-2xl bg-white/10 backdrop-blur-sm mb-4 shadow-lg">
            <Shield className="size-9 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-wide">平安值守</h1>
          <p className="text-white/60 text-sm mt-1">安全知识与排班管理系统</p>
        </motion.div>

        <AnimatePresence mode="wait">
          {!selectedRole ? (
            /* 角色选择 */
            <motion.div
              key="role-select"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="bg-card rounded-2xl shadow-xl p-6 space-y-4">
                <h2 className="text-lg font-semibold text-center text-foreground mb-2">选择登录端</h2>

                <button
                  onClick={() => { setSelectedRole('admin'); setError(''); }}
                  className="w-full group flex items-center gap-4 p-4 rounded-xl border border-border hover:border-primary hover:shadow-md transition-all text-left"
                >
                  <div className="p-3 rounded-lg bg-primary/10 group-hover:bg-primary/15 transition-colors shrink-0">
                    <ShieldCheck className="size-6 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-foreground">管理端（警长使用）</div>
                    <div className="text-xs text-muted-foreground mt-0.5">全功能开放，知识库管理、排班编辑、审批处理</div>
                  </div>
                  <ChevronRight className="size-5 text-muted-foreground group-hover:text-primary transition-colors" />
                </button>

                <button
                  onClick={() => { setSelectedRole('member'); setError(''); }}
                  className="w-full group flex items-center gap-4 p-4 rounded-xl border border-border hover:border-primary hover:shadow-md transition-all text-left"
                >
                  <div className="p-3 rounded-lg bg-info/10 group-hover:bg-info/15 transition-colors shrink-0">
                    <Users className="size-6 text-info" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-foreground">普通端（班组人员使用）</div>
                    <div className="text-xs text-muted-foreground mt-0.5">查看排班、浏览知识库、发起审批申请</div>
                  </div>
                  <ChevronRight className="size-5 text-muted-foreground group-hover:text-primary transition-colors" />
                </button>
              </div>
            </motion.div>
          ) : (
            /* 登录表单 */
            <motion.div
              key="login-form"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="bg-card rounded-2xl shadow-xl p-6 space-y-5">
                <button
                  onClick={() => { setSelectedRole(null); setAccount(''); setPassword(''); setError(''); }}
                  className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  <ArrowLeft className="size-4" />
                  返回选择
                </button>

                <div className="flex items-center gap-3 pb-2">
                  <div className="p-2.5 rounded-lg bg-primary/10">
                    {selectedRole === 'admin' ? (
                      <ShieldCheck className="size-6 text-primary" />
                    ) : (
                      <Users className="size-6 text-info" />
                    )}
                  </div>
                  <div>
                    <div className="font-semibold text-foreground">
                      {selectedRole === 'admin' ? '管理端登录' : '普通端登录'}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {selectedRole === 'admin' ? '警长后台管理系统' : '班组人员值守端'}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">账号</label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <Input
                      value={account}
                      onChange={(e) => { setAccount(e.target.value); setError(''); }}
                      placeholder="请输入账号"
                      className="h-11 pl-10"
                      onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">密码</label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <Input
                      type="password"
                      value={password}
                      onChange={(e) => { setPassword(e.target.value); setError(''); }}
                      placeholder="请输入密码"
                      className="h-11 pl-10"
                      onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                    />
                  </div>
                </div>

                {error && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-sm text-destructive text-center"
                  >
                    {error}
                  </motion.p>
                )}

                <Button className="w-full h-11" onClick={handleLogin}>
                  登录
                </Button>

                <p className="text-xs text-muted-foreground text-center">
                  {selectedRole === 'admin' ? '默认账号：111 / 密码：111' : '默认账号：123456 / 密码：123456'}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
