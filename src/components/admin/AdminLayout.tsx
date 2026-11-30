import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  FileText,
  PlusCircle,
  FolderTree,
  Users,
  Image as ImageIcon,
  Inbox,
  Settings,
  ExternalLink,
  LogOut,
  Menu,
  X,
  Eye,
  Plus,
  UserCog,
} from 'lucide-react';
import { UNIVERSITY_BRAND } from '../../utils/universityConfig';
import { useAdminAuth } from './AdminAuthContext';

interface AdminLayoutProps {
  currentPath: string;
  pageTitle: string;
  breadcrumb: string;
  onNavigate: (to: string) => void;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  currentPath,
  pageTitle,
  onNavigate,
  children,
}) => {
  const { user, logout } = useAdminAuth();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  useEffect(() => {
    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.appendChild(robots);
    }
    robots.content = 'noindex, nofollow';
    document.title = `${pageTitle} | ${UNIVERSITY_BRAND.shortName} Admin CMS`;
  }, [pageTitle]);

  const navItems = [
    { label: 'Dashboard', path: '/admin/', icon: LayoutDashboard, exact: true },
    { label: 'All Blogs', path: '/admin/blogs', icon: FileText, exact: true },
    { label: 'New Blog', path: '/admin/blog-editor', icon: PlusCircle, exact: false },
    { label: 'Categories', path: '/admin/categories', icon: FolderTree, exact: true },
    { label: 'Authors', path: '/admin/authors', icon: Users, exact: true },
    { label: 'Media Library', path: '/admin/media', icon: ImageIcon, exact: true },
    { label: 'Leads', path: '/admin/leads', icon: Inbox, exact: true },
    ...(user?.role === 'master_admin'
      ? [{ label: 'Admin Users', path: '/admin/users', icon: UserCog, exact: true }]
      : []),
    { label: 'Settings', path: '/admin/settings', icon: Settings, exact: true },
  ];

  const isNavActive = (path: string, exact: boolean) => {
    const cleanCurrent = currentPath.replace(/\/+$/, '') || '/admin';
    const cleanTarget = path.replace(/\/+$/, '') || '/admin';
    if (exact) return cleanCurrent === cleanTarget;
    return cleanCurrent.startsWith(cleanTarget);
  };

  const handleLink = (path: string) => {
    setMobileSidebarOpen(false);
    onNavigate(path);
  };

  const sidebarContent = (
    <div className="h-full flex flex-col bg-[#13294b] text-white">
      {/* University Logo & Brand Header */}
      <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => handleLink('/admin/')}
          className="flex items-center gap-2.5 text-left cursor-pointer"
        >
          <div className="bg-white rounded-md px-2 py-1 shrink-0">
            <img
              src={UNIVERSITY_BRAND.logoUrl}
              alt={UNIVERSITY_BRAND.universityName}
              referrerPolicy="no-referrer"
              className="h-6 object-contain"
            />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#feca21] truncate">
              {UNIVERSITY_BRAND.shortName} CMS
            </p>
            <p className="text-[11px] text-slate-300 truncate">Blog &amp; Lead Suite</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setMobileSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded text-slate-300 hover:text-white cursor-pointer"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav aria-label="Admin Navigation" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isNavActive(item.path, item.exact);
          return (
            <button
              key={item.path}
              type="button"
              onClick={() => handleLink(item.path)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#feca21] text-[#13294b] font-semibold'
                  : 'text-slate-200 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}

        <div className="pt-3 mt-3 border-t border-white/10 space-y-1">
          <button
            type="button"
            onClick={() => handleLink('/')}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-slate-200 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>View Website</span>
          </button>

          <button
            type="button"
            onClick={() => {
              logout();
              onNavigate('/admin/login');
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-rose-200 hover:bg-rose-500/20 hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      </nav>

      {/* Signed-in Admin Footer */}
      {user && (
        <div className="px-4 py-3 border-t border-white/10 text-xs text-slate-300 space-y-0.5">
          <p className="font-semibold text-white truncate">{user.email}</p>
          <p className="text-[11px] text-slate-400">
            Role: {user.role} · Scope: {user.websiteId}
          </p>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f4f6f9] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="relative w-64 max-w-[80vw] h-full z-10">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar matching reference screenshots */}
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200 px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-2 rounded-lg border border-gray-200 text-slate-800 hover:bg-slate-50 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 truncate tracking-tight">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-gray-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-800 cursor-pointer whitespace-nowrap shadow-2xs"
            >
              <Eye className="w-4 h-4 text-slate-700" aria-hidden="true" />
              <span>View Site</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/admin/blog-editor')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#dc2626] hover:bg-[#b91c1c] text-white text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>New Blog</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
