import { Home, BookOpen, Calendar, ClipboardCheck, Shield, User } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/hooks/use-auth';

const ADMIN_NAV = [
  { path: '/', label: '工作台', icon: Home },
  { path: '/knowledge', label: '安全知识库', icon: BookOpen },
  { path: '/schedule', label: '排班管理', icon: Calendar },
  { path: '/approval', label: '审批中心', icon: ClipboardCheck },
];

const MEMBER_NAV = [
  { path: '/', label: '工作台', icon: Home },
  { path: '/knowledge', label: '安全知识库', icon: BookOpen },
  { path: '/schedule', label: '排班表', icon: Calendar },
  { path: '/approval', label: '审批中心', icon: ClipboardCheck },
];

export default function AppSidebar() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const NAV_ITEMS = isAdmin ? ADMIN_NAV : MEMBER_NAV;

  return (
    <Sidebar collapsible="icon" className="border-r-0">
      <SidebarHeader className="px-2 py-4">
        <div className="flex items-center gap-3 px-2 group-data-[state=collapsed]:px-0 group-data-[state=collapsed]:justify-center">
          <div className={`size-9 shrink-0 rounded-lg flex items-center justify-center shadow-md ${isAdmin ? 'bg-gradient-to-br from-info to-primary' : 'bg-gradient-to-br from-info to-info/80'}`}>
            <Shield className="size-5 text-white" />
          </div>
          <div className="flex-1 min-w-0 group-data-[state=collapsed]:hidden">
            <div className="text-sm font-bold text-sidebar-foreground tracking-wide">平安值守</div>
            <div className="text-[11px] text-sidebar-foreground/60">
              {isAdmin ? '警长后台管理系统' : '组员值守端'}
            </div>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup className="p-2">
          <SidebarMenu>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = item.path === '/' ? pathname === '/' : pathname.startsWith(item.path);
              return (
                <SidebarMenuItem key={item.path}>
                  <SidebarMenuButton asChild tooltip={item.label} isActive={isActive}>
                    <NavLink
                      to={item.path}
                      end={item.path === '/'}
                      className="flex items-center gap-3 h-10"
                    >
                      <Icon className="size-4 shrink-0" />
                      <span className="group-data-[state=collapsed]:hidden text-sm">{item.label}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-2 border-t border-sidebar-border">
        <div className="flex items-center gap-3 px-2 py-2 group-data-[state=collapsed]:px-0 group-data-[state=collapsed]:justify-center">
          <Avatar className="size-8 shrink-0 border border-sidebar-border">
            <AvatarImage src="" />
            <AvatarFallback className="text-xs">{user?.name?.[0] || '?'}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0 group-data-[state=collapsed]:hidden">
            <div className="text-sm font-medium text-sidebar-foreground truncate">{user?.name || '未登录'}</div>
            <div className="text-[11px] text-sidebar-foreground/60 truncate flex items-center gap-1">
              {isAdmin ? <Shield className="size-2.5" /> : <User className="size-2.5" />}
              {user?.position || ''}
            </div>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
