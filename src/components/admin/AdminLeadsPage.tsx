import React, { useEffect, useState, useCallback } from 'react';
import {
  Search,
  Download,
  Eye,
  X,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { AdminLeadRecord, formatBlogDisplayDate } from '../../data/blogData';
import { safeParseJsonResponse } from '../../utils/imageUpload';
import { useAdminAuth } from './AdminAuthContext';

export const AdminLeadsPage: React.FC = () => {
  const { authFetch } = useAdminAuth();
  const [leads, setLeads] = useState<AdminLeadRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [universities, setUniversities] = useState<string[]>([]);
  const [courses, setCourses] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [universityFilter, setUniversityFilter] = useState('all');
  const [courseFilter, setCourseFilter] = useState('all');
  const [sourceTypeFilter, setSourceTypeFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);
  const [selectedLead, setSelectedLead] = useState<AdminLeadRecord | null>(null);
  const [exporting, setExporting] = useState(false);

  const PAGE_SIZE = 20;

  const buildQueryString = useCallback(
    (includePage = true) => {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (universityFilter !== 'all') params.set('university', universityFilter);
      if (courseFilter !== 'all') params.set('course', courseFilter);
      if (sourceTypeFilter !== 'all') params.set('sourceType', sourceTypeFilter);
      if (dateFrom) params.set('dateFrom', dateFrom);
      if (dateTo) params.set('dateTo', dateTo);
      if (includePage) {
        params.set('page', String(page));
        params.set('limit', String(PAGE_SIZE));
      }
      return params.toString();
    },
    [search, universityFilter, courseFilter, sourceTypeFilter, dateFrom, dateTo, page]
  );

  const loadLeads = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await authFetch(`/api/admin/leads?${buildQueryString(true)}`);
      const data = await safeParseJsonResponse<{
        ok?: boolean;
        leads?: AdminLeadRecord[];
        total?: number;
        universities?: string[];
        courses?: string[];
        error?: string;
      }>(res);
      if (!res.ok || !data?.ok) {
        setError(data?.error || 'Could not load student leads from Supabase.');
        return;
      }
      setLeads(data.leads || []);
      setTotal(data.total || 0);
      setUniversities(data.universities || []);
      setCourses(data.courses || []);
    } catch {
      setError('Failed to retrieve leads from central Supabase database.');
    } finally {
      setLoading(false);
    }
  }, [authFetch, buildQueryString]);

  useEffect(() => {
    loadLeads();
  }, [loadLeads]);

  const handleStatusChange = async (leadId: string, nextStatus: string) => {
    setError('');
    try {
      const res = await authFetch(`/api/admin/leads/${encodeURIComponent(leadId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ crm_status: nextStatus }),
      });
      const data = await safeParseJsonResponse<{ ok?: boolean; error?: string }>(res);
      if (res.ok && data?.ok !== false) {
        setLeads((prev) =>
          prev.map((l) => (l.id === leadId ? { ...l, crm_status: nextStatus } : l))
        );
        if (selectedLead?.id === leadId) {
          setSelectedLead((prev) => (prev ? { ...prev, crm_status: nextStatus } : null));
        }
      } else {
        setError(data?.error || 'Could not update lead status.');
      }
    } catch {
      setError('Network error while updating lead status.');
    }
  };

  const handleExportCsv = async () => {
    setExporting(true);
    setError('');
    try {
      const res = await authFetch(`/api/admin/leads/export?${buildQueryString(false)}`);
      if (!res.ok) {
        const errJson = await safeParseJsonResponse<{ error?: string }>(res);
        setError(errJson?.error || 'Could not export leads CSV.');
        return;
      }
      const csvText = await res.text();
      const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `supabase-leads-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      setError('Network error while exporting CSV.');
    } finally {
      setExporting(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-5">
      {/* Filters & Export Bar */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search student name, phone, email, blog title..."
              className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#13294b]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={loadLeads}
              className="px-3 py-2 rounded-lg border border-gray-300 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              disabled={exporting}
              onClick={handleExportCsv}
              className="px-4 py-2 rounded-lg bg-[#13294b] hover:bg-[#1a315b] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <Download className="w-4 h-4" />
              <span>{exporting ? 'Exporting...' : 'Export CSV'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-2.5">
          <select
            value={universityFilter}
            onChange={(e) => {
              setUniversityFilter(e.target.value);
              setPage(1);
            }}
            className="border border-gray-300 rounded-lg px-3 py-2 text-xs sm:text-sm bg-white"
          >
            <option value="all">All Universities</option>
            {universities.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>

          <select
            value={courseFilter}
            onChange={(e) => {
              setCourseFilter(e.target.value);
              setPage(1);
            }}
            className="border border-gray-300 rounded-lg px-3 py-2 text-xs sm:text-sm bg-white"
          >
            <option value="all">All Courses</option>
            {courses.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={sourceTypeFilter}
            onChange={(e) => {
              setSourceTypeFilter(e.target.value);
              setPage(1);
            }}
            className="border border-gray-300 rounded-lg px-3 py-2 text-xs sm:text-sm bg-white"
          >
            <option value="all">All Source Types</option>
            <option value="website">Website</option>
            <option value="blog">Blog</option>
            <option value="landing_page">Landing Page</option>
            <option value="admission_page">Admission Page</option>
          </select>

          <input
            type="date"
            aria-label="Date From"
            value={dateFrom}
            onChange={(e) => {
              setDateFrom(e.target.value);
              setPage(1);
            }}
            className="border border-gray-300 rounded-lg px-3 py-2 text-xs sm:text-sm bg-white"
          />

          <input
            type="date"
            aria-label="Date To"
            value={dateTo}
            onChange={(e) => {
              setDateTo(e.target.value);
              setPage(1);
            }}
            className="border border-gray-300 rounded-lg px-3 py-2 text-xs sm:text-sm bg-white"
          />
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-2 text-sm text-red-700">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Leads Table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Retrieving leads from Supabase...
          </div>
        ) : leads.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-600">
            No leads found matching your filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead className="bg-slate-50 border-b border-gray-200 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">University &amp; Course</th>
                  <th className="px-4 py-3">Source Attribution</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      <p>{lead.student_name}</p>
                      <p className="text-[11px] font-normal text-slate-500">{lead.city || '—'}</p>
                    </td>

                    <td className="px-4 py-3">
                      <p className="font-mono text-xs text-slate-800 tabular-nums">{lead.phone}</p>
                      <p className="text-[11px] text-slate-500">{lead.email || '—'}</p>
                    </td>

                    <td className="px-4 py-3">
                      <p className="font-medium text-[#13294b]">{lead.university_name}</p>
                      <p className="text-[11px] text-slate-500">{lead.course || 'General Enquiry'}</p>
                    </td>

                    <td className="px-4 py-3 max-w-[240px]">
                      <p className="font-medium text-slate-800 capitalize">
                        {lead.source_type || 'website'} · {lead.form_name || 'Form'}
                      </p>
                      {lead.source_blog_title ? (
                        <p className="text-[11px] text-[#1a315b] truncate" title={lead.source_blog_title}>
                          Blog: {lead.source_blog_title}
                        </p>
                      ) : (
                        <p className="text-[11px] text-slate-500 truncate">
                          Page: {lead.source_page || '/'}
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-3">
                      <select
                        value={lead.crm_status || 'pending'}
                        onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                        className="border border-gray-300 rounded px-2 py-1 text-xs bg-white font-medium"
                      >
                        <option value="pending">Pending</option>
                        <option value="contacted">Contacted</option>
                        <option value="qualified">Qualified</option>
                        <option value="enrolled">Enrolled</option>
                        <option value="closed">Closed</option>
                      </select>
                    </td>

                    <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap tabular-nums">
                      {formatBlogDisplayDate(lead.created_at)}
                    </td>

                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedLead(lead)}
                        className="p-1.5 rounded-md border border-gray-200 text-slate-700 hover:bg-gray-100 cursor-pointer"
                        title="View lead details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-slate-600">
          <span>
            Page {page} of {totalPages} ({total} total leads)
          </span>
          <div className="flex items-center gap-1.5">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => (
              <button
                key={pg}
                type="button"
                onClick={() => setPage(pg)}
                className={`px-3 py-1.5 rounded-md font-semibold cursor-pointer ${
                  pg === page
                    ? 'bg-[#13294b] text-white'
                    : 'bg-white border border-gray-300 text-slate-700'
                }`}
              >
                {pg}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Lead Detail Modal */}
      {selectedLead && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55"
        >
          <div className="bg-white w-full max-w-lg rounded-2xl border border-gray-200 shadow-xl overflow-hidden">
            <div className="px-5 py-4 bg-[#13294b] text-white flex items-center justify-between">
              <h3 className="text-base font-bold">Lead Details</h3>
              <button
                type="button"
                onClick={() => setSelectedLead(null)}
                className="p-1 rounded hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-slate-500">Student Name</p>
                  <p className="font-semibold text-slate-900">{selectedLead.student_name}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Phone</p>
                  <p className="font-mono text-slate-900">{selectedLead.phone}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Email</p>
                  <p className="text-slate-900 break-all">{selectedLead.email || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">City / State</p>
                  <p className="text-slate-900">{selectedLead.city || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">University</p>
                  <p className="font-semibold text-[#13294b]">{selectedLead.university_name}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Course</p>
                  <p className="text-slate-900">{selectedLead.course || 'General Enquiry'}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Source Type &amp; Form</p>
                  <p className="text-slate-900">
                    {selectedLead.source_type} · {selectedLead.form_name || 'Standard'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Submitted At</p>
                  <p className="text-slate-900 tabular-nums">
                    {new Date(selectedLead.created_at).toLocaleString()}
                  </p>
                </div>
              </div>

              {selectedLead.source_blog_title && (
                <div className="border-t border-gray-100 pt-2">
                  <p className="text-xs text-slate-500">Source Blog Article</p>
                  <p className="font-medium text-[#13294b]">
                    {selectedLead.source_blog_title}{' '}
                    {selectedLead.source_blog_slug && `(/blogs/${selectedLead.source_blog_slug}/)`}
                  </p>
                </div>
              )}

              <div className="border-t border-gray-100 pt-2">
                <p className="text-xs text-slate-500">Source Page / URL</p>
                <p className="text-xs text-slate-700 break-all font-mono">
                  {selectedLead.source_url || selectedLead.source_page || '/'}
                </p>
              </div>

              {selectedLead.message && (
                <div className="border-t border-gray-100 pt-2">
                  <p className="text-xs text-slate-500">Raw Attribution Metadata</p>
                  <p className="text-xs text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-gray-200">
                    {selectedLead.message}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
