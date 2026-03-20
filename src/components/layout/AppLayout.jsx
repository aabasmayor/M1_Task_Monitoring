import { Outlet, Link, useLocation, Navigate } from 'react-router-dom';
import { LayoutDashboard, ListTodo, Bell, LogOut, Users, CheckSquare } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { cn } from '@/lib/utils';
import { useCurrentUser } from '@/lib/useCurrentUser';
import { Skeleton } from '@/components/ui/skeleton';

const adminNav = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard },
  { label: 'Tasks', path: '/tasks', icon: ListTodo },
  { label: 'Users', path: '/users', icon: Users },
  { label: 'Notifications', path: '/notifications', icon: Bell },
];

const userNav = [
  { label: 'My Tasks', path: '/my-tasks', icon: CheckSquare },
];

export default function AppLayout() {
  const location = useLocation();
  const { user, loading, isAdmin } = useCurrentUser();

  if (loading) {
    return (
      <div className="flex h-screen">
        <div className="w-64 border-r border-border p-6 space-y-4 hidden md:block">
          <Skeleton className="h-10 w-40" />
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-9 rounded-lg" />)}
        </div>
        <div className="flex-1 p-8 space-y-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-32 rounded-xl" />
        </div>
      </div>
    );
  }

  // Redirect based on role
  if (user) {
    if (!isAdmin && location.pathname === '/') {
      return <Navigate to="/my-tasks" replace />;
    }
    if (isAdmin && location.pathname === '/my-tasks') {
      return <Navigate to="/" replace />;
    }
  }

  const navItems = isAdmin ? adminNav : userNav;

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r border-border bg-card fixed h-full">
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
              <LayoutDashboard className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-semibold text-foreground text-lg leading-tight">TaskMonitor</h1>
              <p className="text-xs text-muted-foreground capitalize">{user?.role || 'user'} Portal</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent"
                )}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border space-y-1">
          <div className="px-3 py-2 text-xs text-muted-foreground truncate">
            {user?.full_name || user?.email}
          </div>
          <button
            onClick={() => base44.auth.logout()}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent w-full transition-all duration-200"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50 px-2 py-1">
        <div className="flex justify-around">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex flex-col items-center gap-1 py-2 px-3 rounded-lg text-xs font-medium transition-all",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Main content */}
      <main className="flex-1 md:ml-64 pb-20 md:pb-0">
        <Outlet />
      </main>
    </div>
  );
}