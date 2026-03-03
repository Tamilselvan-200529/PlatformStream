import { getSession } from '@/app/lib/auth';
import { redirect } from 'next/navigation';
import { SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarFooter, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { LayoutDashboard, FileText, PlusCircle, Settings, LogOut, User, Home } from 'lucide-react';
import Link from 'next/link';
import { signOutAction } from '@/app/lib/actions';
import { Button } from '@/components/ui/button';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getSession();

  if (!user) {
    redirect('/login');
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-slate-50">
        <Sidebar className="border-r border-slate-200">
          <SidebarHeader className="h-16 flex items-center px-6 border-b border-slate-200">
            <Link href="/" className="flex items-center gap-2 font-headline text-lg font-bold text-primary">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                P
              </div>
              <span>PlatformStream</span>
            </Link>
          </SidebarHeader>
          <SidebarContent className="p-4">
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Overview">
                  <Link href="/dashboard" className="flex items-center gap-3">
                    <LayoutDashboard className="h-4 w-4" />
                    <span>Overview</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="My Blogs">
                  <Link href="/dashboard/blogs" className="flex items-center gap-3">
                    <FileText className="h-4 w-4" />
                    <span>My Blogs</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Create Blog">
                  <Link href="/dashboard/blogs/new" className="flex items-center gap-3">
                    <PlusCircle className="h-4 w-4" />
                    <span>New Post</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>

            <div className="mt-8">
              <p className="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Explore</p>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <Link href="/feed" className="flex items-center gap-3">
                      <Home className="h-4 w-4" />
                      <span>Public Feed</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </div>
          </SidebarContent>
          <SidebarFooter className="p-4 border-t border-slate-200">
            <div className="flex items-center gap-3 px-2 mb-4">
              <div className="h-9 w-9 rounded-full bg-accent flex items-center justify-center text-accent-foreground font-bold">
                {user.name.charAt(0)}
              </div>
              <div className="flex flex-col min-w-0">
                <p className="text-sm font-semibold truncate">{user.name}</p>
                <p className="text-xs text-slate-400 truncate">{user.email}</p>
              </div>
            </div>
            <form action={signOutAction}>
              <button className="flex w-full items-center gap-3 px-2 py-2 text-sm font-medium text-slate-600 hover:text-destructive transition-colors rounded-lg hover:bg-destructive/5">
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </form>
          </SidebarFooter>
        </Sidebar>
        
        <SidebarInset className="flex-1 flex flex-col">
          <header className="h-16 flex items-center justify-between px-8 border-b bg-white sticky top-0 z-30">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="md:hidden" />
              <h2 className="text-lg font-bold">Dashboard</h2>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/dashboard/blogs/new">
                <Button size="sm" className="gap-2">
                  <PlusCircle className="h-4 w-4" />
                  <span className="hidden sm:inline">Create New</span>
                </Button>
              </Link>
            </div>
          </header>
          <main className="flex-1 overflow-auto p-8">
            {children}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
