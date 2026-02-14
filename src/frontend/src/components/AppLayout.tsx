import { Link, useRouterState } from '@tanstack/react-router';
import { Activity, Package, ClipboardList, LayoutDashboard, LogIn } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;
  const isLoginPage = currentPath === '/login';

  const navItems = [
    { path: '/login', label: 'Login', icon: LogIn },
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/medicines', label: 'Medicines', icon: Activity },
    { path: '/inventory', label: 'Inventory', icon: Package },
    { path: '/transactions', label: 'Transactions', icon: ClipboardList },
  ];

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-64 border-r bg-card flex flex-col">
        <div className="p-6 border-b">
          <div className="flex items-center gap-2">
            <Activity className="h-6 w-6 text-primary" />
            <span className="font-semibold text-lg">Hospital Pharmacy</span>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPath === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )}
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        <main className={cn('flex-1', isLoginPage ? '' : 'container py-6')}>{children}</main>
        <footer className="border-t">
          <div className="container py-6 text-center text-sm text-muted-foreground">
            <p>
              © {new Date().getFullYear()} Hospital Pharmacy Management System. Built with love using{' '}
              <a
                href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
                  typeof window !== 'undefined' ? window.location.hostname : 'hospital-pharmacy'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                caffeine.ai
              </a>
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
