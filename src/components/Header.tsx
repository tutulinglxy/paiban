import { useState, useRef, useEffect } from 'react';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ChevronDown, LogOut, Shield, User } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useNavigate } from 'react-router-dom';

export default function Header() {
  const today = new Date();
  const dateStr = `${today.getFullYear()}年${today.getMonth() + 1}月${today.getDate()}日`;
  const weekDays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
  const weekStr = weekDays[today.getDay()];

  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/login');
  };

  const isAdmin = user?.role === 'admin';

  return (
    <header className="sticky top-0 z-40 w-full h-14 bg-card/90 backdrop-blur-md border-b border-border/60 flex items-center">
      <div className="flex items-center gap-3 px-4 md:px-6 w-full">
        <SidebarTrigger className="md:hidden" />
        <div className="flex-1 flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 text-sm text-muted-foreground">
            <span>{dateStr}</span>
            <span className="text-border">|</span>
            <span>{weekStr}</span>
          </div>
        </div>

        {/* User Menu */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center gap-2 p-1 pr-2 rounded-full hover:bg-muted transition-colors"
          >
            <Avatar className="size-8 border border-border">
              <AvatarImage src="" />
              <AvatarFallback className="text-xs">
                {user?.name?.[0] || '?'}
              </AvatarFallback>
            </Avatar>
            <div className="hidden sm:block text-left">
              <div className="text-sm font-medium text-foreground leading-tight">{user?.name}</div>
              <div className="text-[11px] text-muted-foreground leading-tight flex items-center gap-1">
                {isAdmin ? <Shield className="size-2.5" /> : <User className="size-2.5" />}
                {isAdmin ? '警长' : '组员'}
              </div>
            </div>
            <ChevronDown className={`size-3.5 text-muted-foreground transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-full mt-2 w-48 bg-card border border-border rounded-lg shadow-lg overflow-hidden">
              <div className="px-4 py-3 border-b border-border/60 bg-muted/30">
                <div className="text-sm font-medium text-foreground truncate">{user?.name}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{user?.position}</div>
                <div className={`text-[11px] mt-1 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md ${isAdmin ? 'bg-primary/10 text-primary' : 'bg-info/10 text-info'}`}>
                  {isAdmin ? <Shield className="size-2.5" /> : <User className="size-2.5" />}
                  {isAdmin ? '管理端' : '普通端'}
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-foreground hover:bg-muted transition-colors"
              >
                <LogOut className="size-4" />
                退出登录
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
