import React, { useEffect, useState } from 'react';
import { Save, CheckCircle2, AlertCircle, ShieldCheck, Copy, Check } from 'lucide-react';
import { CmsSettings } from '../../data/blogData';
import { safeParseJsonResponse } from '../../utils/imageUpload';
import { UNIVERSITY_BRAND } from '../../utils/universityConfig';
import { useAdminAuth } from './AdminAuthContext';

export const AdminSettingsPage: React.FC = () => {
  const { authFetch } = useAdminAuth();
  const [settings, setSettings] = useState<CmsSettings>({
    website_id: UNIVERSITY_BRAND.websiteId,
    default_cta_enabled: true,
    default_cta_title: `Ready to Advance Your Career with ${UNIVERSITY_BRAND.universityName}?`,
    default_cta_subtitle:
      'Speak with an official admission counsellor for fees, Zero-Cost EMI, and eligibility details.',
    default_cta_button_text: 'Apply Now',
    default_cta_course: '',
    default_robots: 'index, follow',
    updated_at: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [diagnostics, setDiagnostics] = useState<{
    hasSecretKey: boolean;
    publicBlogReadOk: boolean;
    leadsReadOk?: boolean;
  } | null>(null);
  const [sqlText, setSqlText] = useState('');
  const [copiedSql, setCopiedSql] = useState(false);

  useEffect(() => {
    Promise.all([authFetch('/api/admin/settings'), authFetch('/api/admin/sql-migration')])
      .then(async ([sRes, sqlRes]) => {
        const sJson = await safeParseJsonResponse<{
          ok?: boolean;
          settings?: CmsSettings;
          diagnostics?: {
            hasSecretKey: boolean;
            publicBlogReadOk: boolean;
            leadsReadOk?: boolean;
          };
          error?: string;
        }>(sRes);
        if (sRes.ok && sJson?.ok && sJson.settings) setSettings(sJson.settings);
        if (sRes.ok && sJson?.ok && sJson.diagnostics) setDiagnostics(sJson.diagnostics);
        if (!sRes.ok) {
          setFeedback({ type: 'err', msg: sJson?.error || 'Could not load settings.' });
        }
        if (sqlRes.ok) {
          const sqlJson = await safeParseJsonResponse<{ sql?: string }>(sqlRes);
          if (sqlJson?.sql) setSqlText(sqlJson.sql);
        }
      })
      .catch(() => {
        setFeedback({ type: 'err', msg: 'Network error while loading CMS settings.' });
      })
      .finally(() => setLoading(false));
  }, [authFetch]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await authFetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      const data = await safeParseJsonResponse<{ ok?: boolean; error?: string }>(res);
      if (!res.ok || !data?.ok) {
        setFeedback({ type: 'err', msg: data?.error || 'Could not save settings.' });
        return;
      }
      setFeedback({ type: 'ok', msg: 'Global CMS & CTA settings saved.' });
    } catch {
      setFeedback({ type: 'err', msg: 'Network error while saving settings.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-sm text-slate-500">Loading settings...</div>;
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {diagnostics && (!diagnostics.hasSecretKey || !diagnostics.publicBlogReadOk || diagnostics.leadsReadOk === false) && (
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-900">
          <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold">Action Needed for Live Website Sync</p>
            <p className="text-amber-800">
              {!diagnostics.publicBlogReadOk || diagnostics.leadsReadOk === false
                ? 'Supabase RLS policies are blocking public blog reads or student lead capture on this server. Copy the SQL script below and run it once in Supabase Dashboard → SQL Editor, and set SUPABASE_API_KEY (sb_secret_...) in your Render environment variables.'
                : 'Your server env is missing the Supabase Secret Key (sb_secret_...). Set SUPABASE_API_KEY (sb_secret_...) on Render and run the SQL script below in Supabase SQL Editor so blogs, images, and leads sync reliably.'}
            </p>
          </div>
        </div>
      )}

      {/* University Identity & Global CTA Form */}
      <form
        onSubmit={handleSave}
        className="bg-white border border-gray-200 rounded-xl p-6 space-y-5"
      >
        <div className="border-b border-gray-100 pb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#13294b]">
              Central Admission CTA &amp; SEO Defaults
            </h2>
            <p className="text-xs text-slate-500">
              Configured for {UNIVERSITY_BRAND.universityName} ({UNIVERSITY_BRAND.websiteId})
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
            <ShieldCheck className="w-4 h-4" />
            <span>Supabase Connected</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <input
            id="cta-enabled-default"
            type="checkbox"
            checked={settings.default_cta_enabled}
            onChange={(e) =>
              setSettings({ ...settings, default_cta_enabled: e.target.checked })
            }
            className="w-4 h-4 accent-[#13294b]"
          />
          <label htmlFor="cta-enabled-default" className="text-sm font-medium text-slate-800">
            Enable Global Apply Now CTA Banner on Blog Articles by Default
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Default CTA Headline
            </label>
            <input
              type="text"
              value={settings.default_cta_title}
              onChange={(e) => setSettings({ ...settings, default_cta_title: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Default CTA Subtext
            </label>
            <input
              type="text"
              value={settings.default_cta_subtitle}
              onChange={(e) => setSettings({ ...settings, default_cta_subtitle: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Default Button Label
            </label>
            <input
              type="text"
              value={settings.default_cta_button_text}
              onChange={(e) =>
                setSettings({ ...settings, default_cta_button_text: e.target.value })
              }
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Default Preselected Course (Optional)
            </label>
            <select
              value={settings.default_cta_course}
              onChange={(e) => setSettings({ ...settings, default_cta_course: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
            >
              <option value="">Auto-detect from Blog Context</option>
              {UNIVERSITY_BRAND.courses.map((c) => (
                <option key={c.id} value={c.label}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Default Robots Meta Directive
            </label>
            <select
              value={settings.default_robots}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  default_robots: e.target.value as 'index, follow' | 'noindex, nofollow',
                })
              }
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
            >
              <option value="index, follow">index, follow</option>
              <option value="noindex, nofollow">noindex, nofollow</option>
            </select>
          </div>
        </div>

        {feedback && (
          <div
            className={`p-3 rounded-lg text-xs flex items-center gap-2 ${
              feedback.type === 'ok'
                ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                : 'bg-red-50 border border-red-200 text-red-700'
            }`}
          >
            {feedback.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <AlertCircle className="w-4 h-4" />
            )}
            <span>{feedback.msg}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 rounded-lg bg-[#13294b] hover:bg-[#1a315b] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Settings'}</span>
        </button>
      </form>

      {/* Non-Destructive Supabase SQL Migration Reference */}
      {sqlText && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-[#13294b]">
                Optional Supabase SQL Schema &amp; RLS Upgrade Script
              </h3>
              <p className="text-xs text-slate-500">
                Run in Supabase Dashboard → SQL Editor to add native lead source columns &amp; extended blog columns safely.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(sqlText).then(() => {
                  setCopiedSql(true);
                  setTimeout(() => setCopiedSql(false), 2000);
                });
              }}
              className="px-3 py-1.5 rounded-lg border border-gray-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copiedSql ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedSql ? 'Copied SQL' : 'Copy SQL Migration'}</span>
            </button>
          </div>
          <pre className="p-4 rounded-lg bg-slate-900 text-slate-100 text-[11px] font-mono overflow-x-auto max-h-64">
            {sqlText}
          </pre>
        </div>
      )}
    </div>
  );
};
