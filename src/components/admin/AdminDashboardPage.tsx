import React, { useEffect, useState } from 'react';
import {
  FileText,
  CheckCircle2,
  Clock,
  CalendarClock,
  FolderTree,
  Users,
  Inbox,
  Edit3,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { AdminLeadRecord, BlogPostRecord, formatBlogDisplayDate } from '../../data/blogData';
import { safeParseJsonResponse } from '../../utils/imageUpload';
import { useAdminAuth } from './AdminAuthContext';

interface DashboardStats {
  totalBlogs: number;
  publishedBlogs: number;
  draftBlogs: number;
  pendingBlogs: number;
  scheduledBlogs: number;
  totalCategories: number;
  totalAuthors: number;
  totalLeads: number;
}

interface DashboardDiagnostics {
  hasSecretKey: boolean;
  publicBlogReadOk: boolean;
  leadsReadOk?: boolean;
}

interface AdminDashboardPageProps {
  onNavigate: (to: string) => void;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({ onNavigate }) => {
  const { authFetch } = useAdminAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [diagnostics, setDiagnostics] = useState<DashboardDiagnostics | null>(null);
  const [recentBlogs, setRecentBlogs] = useState<BlogPostRecord[]>([]);
  const [recentLeads, setRecentLeads] = useState<AdminLeadRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    authFetch('/api/admin/dashboard')
      .then((r) =>
        safeParseJsonResponse<{
          ok?: boolean;
          diagnostics?: DashboardDiagnostics;
          stats?: DashboardStats;
          recentBlogs?: BlogPostRecord[];
          recentLeads?: AdminLeadRecord[];
          error?: string;
        }>(r)
      )
      .then((data) => {
        if (!active) return;
        if (!data || !data.ok || !data.stats) {
          setError(data?.error || 'Could not load dashboard metrics.');
          return;
        }
        setDiagnostics(data.diagnostics || null);
        setStats(data.stats);
        setRecentBlogs(data.recentBlogs || []);
        setRecentLeads(data.recentLeads || []);
      })
      .catch(() => {
        if (active) setError('Network error while loading dashboard statistics.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authFetch]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="h-24 bg-white border border-gray-200 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-72 bg-white border border-gray-200 rounded-xl" />
          <div className="h-72 bg-white border border-gray-200 rounded-xl" />
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-5 flex items-center gap-3 text-sm text-red-700">
        <AlertCircle className="w-5 h-5 shrink-0" />
        <span>{error || 'Unable to display live dashboard data.'}</span>
      </div>
    );
  }

  const statCards = [
    { label: 'Total Blogs', value: stats.totalBlogs, icon: FileText, path: '/admin/blogs' },
    { label: 'Published Blogs', value: stats.publishedBlogs, icon: CheckCircle2, path: '/admin/blogs' },
    { label: 'Draft Blogs', value: stats.draftBlogs, icon: Edit3, path: '/admin/blogs' },
    { label: 'Pending Review', value: stats.pendingBlogs, icon: Clock, path: '/admin/blogs' },
    { label: 'Scheduled Blogs', value: stats.scheduledBlogs, icon: CalendarClock, path: '/admin/blogs' },
    { label: 'Categories', value: stats.totalCategories, icon: FolderTree, path: '/admin/categories' },
    { label: 'Authors', value: stats.totalAuthors, icon: Users, path: '/admin/authors' },
    { label: 'Total Leads', value: stats.totalLeads, icon: Inbox, path: '/admin/leads' },
  ];

  return (
    <div className="space-y-6">
      {diagnostics && (!diagnostics.hasSecretKey || !diagnostics.publicBlogReadOk || diagnostics.leadsReadOk === false) && (
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm text-amber-900">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Supabase Public Access Setup Needed</p>
              <p className="text-amber-800 mt-0.5">
                {!diagnostics.publicBlogReadOk || diagnostics.leadsReadOk === false
                  ? 'Supabase RLS is currently blocking server reads/writes (published blogs or student leads). Set SUPABASE_API_KEY (sb_secret_...) on your server or run the SQL migration script in Settings.'
                  : 'Server is running without a Supabase Secret Key (sb_secret_...). Set SUPABASE_API_KEY (sb_secret_...) on your server and run the SQL migration script in Settings so blogs, images, and leads sync reliably.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/admin/settings')}
            className="px-3.5 py-2 rounded-lg bg-amber-900 text-white font-semibold text-xs shrink-0 hover:bg-amber-950 cursor-pointer"
          >
            Open Settings &amp; SQL Script
          </button>
        </div>
      )}

      {/* Live Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigate(card.path)}
              className="bg-white border border-gray-200 rounded-xl p-4 text-left hover:border-[#13294b]/40 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-500">
                <span>{card.label}</span>
                <Icon className="w-4 h-4 text-[#13294b]" aria-hidden="true" />
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-[#13294b] mt-2 tabular-nums">
                {card.value}
              </p>
            </button>
          );
        })}
      </div>

      {/* Recent Blogs & Recent Leads */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#13294b]">Recent Blogs</h2>
            <button
              type="button"
              onClick={() => onNavigate('/admin/blogs')}
              className="text-xs font-semibold text-[#13294b] inline-flex items-center gap-1 hover:underline cursor-pointer"
            >
              <span>Manage All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentBlogs.length === 0 ? (
            <div className="p-8 text-center space-y-3">
              <p className="text-sm text-slate-600">No blogs created for this website yet.</p>
              <button
                type="button"
                onClick={() => onNavigate('/admin/blog-editor')}
                className="px-4 py-2 rounded-lg bg-[#13294b] text-white text-xs font-semibold cursor-pointer"
              >
                Write First Blog Post
              </button>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {recentBlogs.map((post) => (
                <div
                  key={post.id}
                  className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-slate-50"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{post.title}</p>
                    <p className="text-xs text-slate-500">
                      {post.status.toUpperCase()} · {post.category_name || 'Uncategorized'} ·{' '}
                      {formatBlogDisplayDate(post.updated_at)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate(`/admin/blog-editor/${post.id}`)}
                    className="px-3 py-1.5 rounded-md border border-gray-300 text-xs font-semibold text-slate-700 hover:bg-gray-100 shrink-0 cursor-pointer"
                  >
                    Edit
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#13294b]">Recent Student Leads</h2>
            <button
              type="button"
              onClick={() => onNavigate('/admin/leads')}
              className="text-xs font-semibold text-[#13294b] inline-flex items-center gap-1 hover:underline cursor-pointer"
            >
              <span>View All Leads</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentLeads.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-600">
              No student leads recorded in Supabase yet.
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {recentLeads.map((lead) => (
                <div key={lead.id} className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-slate-50">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {lead.student_name} · <span className="font-mono text-xs">{lead.phone}</span>
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {lead.university_name} · {lead.course || 'General'} · {lead.source_type}
                    </p>
                  </div>
                  <span className="text-xs text-slate-500 shrink-0 tabular-nums">
                    {formatBlogDisplayDate(lead.created_at)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
