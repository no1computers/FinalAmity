import React, { useEffect } from 'react';
import { useAdminAuth } from './AdminAuthContext';
import { AdminLoginPage } from './AdminLoginPage';
import { AdminLayout } from './AdminLayout';
import { AdminDashboardPage } from './AdminDashboardPage';
import { AdminBlogsPage } from './AdminBlogsPage';
import { AdminBlogEditorPage } from './AdminBlogEditorPage';
import { AdminCategoriesPage } from './AdminCategoriesPage';
import { AdminAuthorsPage } from './AdminAuthorsPage';
import { AdminMediaPage } from './AdminMediaPage';
import { AdminLeadsPage } from './AdminLeadsPage';
import { AdminSettingsPage } from './AdminSettingsPage';
import { AdminUsersPage } from './AdminUsersPage';

interface AdminRouterProps {
  pathname: string;
  onNavigate: (to: string) => void;
}

export const AdminRouter: React.FC<AdminRouterProps> = ({ pathname, onNavigate }) => {
  const { token, user, checkingSession } = useAdminAuth();
  const cleanPath = pathname.replace(/\/+$/, '') || '/admin';
  const isAuthenticated = Boolean(token && user);

  useEffect(() => {
    if (checkingSession) return;
    if (!isAuthenticated && cleanPath !== '/admin/login') {
      onNavigate('/admin/login');
    } else if (isAuthenticated && cleanPath === '/admin/login') {
      onNavigate('/admin/');
    }
  }, [checkingSession, isAuthenticated, cleanPath, onNavigate]);

  if (checkingSession && !isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <div className="w-7 h-7 border-2 border-[#13294b] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-medium text-slate-600">Restoring admin session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AdminLoginPage onNavigate={onNavigate} />;
  }

  const editorMatch = cleanPath.match(/^\/admin\/blog-editor\/([a-z0-9-]+)$/i);

  let pageTitle = 'Dashboard';
  let breadcrumb = 'Admin / Dashboard';
  let view: React.ReactNode = <AdminDashboardPage onNavigate={onNavigate} />;

  if (cleanPath === '/admin') {
    pageTitle = 'Dashboard';
    breadcrumb = 'Admin / Dashboard';
    view = <AdminDashboardPage onNavigate={onNavigate} />;
  } else if (cleanPath === '/admin/blogs') {
    pageTitle = 'All Blogs';
    breadcrumb = 'Admin / All Blogs';
    view = <AdminBlogsPage onNavigate={onNavigate} />;
  } else if (cleanPath === '/admin/blog-editor' || editorMatch) {
    pageTitle = editorMatch ? 'Edit Blog Post' : 'New Blog Post';
    breadcrumb = `Admin / Blog Editor`;
    view = <AdminBlogEditorPage blogId={editorMatch?.[1]} onNavigate={onNavigate} />;
  } else if (cleanPath === '/admin/categories') {
    pageTitle = 'Categories';
    breadcrumb = 'Admin / Categories';
    view = <AdminCategoriesPage />;
  } else if (cleanPath === '/admin/authors') {
    pageTitle = 'Authors';
    breadcrumb = 'Admin / Authors';
    view = <AdminAuthorsPage />;
  } else if (cleanPath === '/admin/media') {
    pageTitle = 'Media Library';
    breadcrumb = 'Admin / Media Library';
    view = <AdminMediaPage />;
  } else if (cleanPath === '/admin/leads') {
    pageTitle = 'Student Leads';
    breadcrumb = 'Admin / Leads (Supabase)';
    view = <AdminLeadsPage />;
  } else if (cleanPath === '/admin/users') {
    pageTitle = 'Admin Users';
    breadcrumb = 'Admin / Users';
    view = <AdminUsersPage />;
  } else if (cleanPath === '/admin/settings') {
    pageTitle = 'CMS & CTA Settings';
    breadcrumb = 'Admin / Settings';
    view = <AdminSettingsPage />;
  } else {
    pageTitle = 'Page Not Found';
    breadcrumb = 'Admin / 404';
    view = (
      <div className="bg-white border border-gray-200 rounded-xl p-10 text-center space-y-3 max-w-lg mx-auto my-8">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">404</p>
        <h2 className="text-xl font-bold text-[#13294b]">Admin Section Not Found</h2>
        <p className="text-sm text-slate-600">
          The requested admin page does not exist. Use the sidebar or return to the dashboard.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/admin/')}
          className="px-4 py-2 rounded-lg bg-[#13294b] text-white text-xs sm:text-sm font-semibold hover:bg-[#1a315b] cursor-pointer"
        >
          Back to Admin Dashboard
        </button>
      </div>
    );
  }

  return (
    <AdminLayout
      currentPath={pathname}
      pageTitle={pageTitle}
      breadcrumb={breadcrumb}
      onNavigate={onNavigate}
    >
      {view}
    </AdminLayout>
  );
};
