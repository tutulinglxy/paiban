import { Outlet } from 'react-router-dom';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { Toaster } from '@/components/ui/sonner';
import AppSidebar from '@/components/AppSidebar';
import Header from '@/components/Header';

export const Layout = () => {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="flex flex-col min-w-0 overflow-x-hidden bg-background">
        <Header />
        <main className="flex-1 w-full overflow-y-auto px-4 md:px-6 lg:px-8 py-6">
          <Outlet />
        </main>
        <Toaster position="top-right" />
      </SidebarInset>
    </SidebarProvider>
  );
};
