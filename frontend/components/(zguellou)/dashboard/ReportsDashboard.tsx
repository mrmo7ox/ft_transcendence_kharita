'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import {
  LuTriangleAlert,
  LuClock,
  LuCircleCheck,
  LuEye,
  LuX,
  LuHand,
  LuUndo2,
  LuCheck,
  LuTrash,
} from 'react-icons/lu';
import Input from '@/components/input';
import { useAuthFetch } from '@/app/(zguellou)/hooks/useAuthFetch';
import { useAuth } from '@/app/(zguellou)/providers/AuthProvider';
import { actionButtonStyle, tableActionButtonStyle } from '@/components/(ctoujana)/dashboard/UniversityDashboard';
import { useSocket } from '@/app/(zguellou)/providers/SocketProvider';
import { ProgramsSkeleton } from '@/components/(ctoujana)/dashboard/ProgramsSkeleton';

const BASE = process.env.NEXT_PUBLIC_NOTIF_URL!;
const NOTE_MAX = 2000;

type ReportStatus = 'new' | 'in_progress' | 'fixed';
type ReportCategory = 'bug' | 'wrong_info' | 'missing_info' | 'ux' | 'other';

type Report = {
  id: string;
  reporter_user_id: string | null;
  email: string | null;
  reporter_first_name: string | null;
  reporter_last_name: string | null;
  admin_first_name: string | null;
  admin_last_name: string | null;
  title: string;
  content: string;
  category: ReportCategory;
  status: ReportStatus;
  assigned_admin_id: string | null;
  source_url: string | null;
  user_agent: string | null;
  resolution_note: string | null;
  created_at: string;
  resolved_at: string | null;
};

type Filter = 'open' | 'fixed';

function timeAgo(iso: string) {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'now';
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  return `${Math.floor(s / 86400)}d`;
}

const ReportsDashboard = () => {
  const t = useTranslations('dashboard.reportsTab');
  const authFetch = useAuthFetch();
  const { user } = useAuth();
  const socket = useSocket();

  const [reports, setReports] = useState<Report[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>('open');

  const [viewing, setViewing] = useState<Report | null>(null);
  const [closingReport, setClosingReport] = useState<Report | null>(null);
  const [note, setNote] = useState('');
  const [deleting, setDeleting] = useState<Report | null>(null);
  const [noteError, setNoteError] = useState<string | null>(null);

  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await authFetch(`${BASE}/api/reports?status=all`);
      if (!res.ok) 
        throw new Error();
      const { reports } = await res.json();
      setReports(reports);
    } catch {
      toast.error(t('fetchError'));
    } finally {
      setIsLoading(false);
    }
  }, [authFetch, t]);

  useEffect(() => {
    load();
  }, [load]);


  useEffect(() => {
    if (!socket) 
      return;
    const onReportChanged = () => load();
    socket.on('report:new', onReportChanged);
    socket.on('report:reviewed', onReportChanged);
    return () => {
      socket.off('report:new', onReportChanged);
      socket.off('report:reviewed', onReportChanged);
    };
  }, [socket, load])

  const newCount = reports.filter((r) => r.status === 'new').length;
  const inProgressCount = reports.filter((r) => r.status === 'in_progress').length;
  const fixedCount = reports.filter((r) => r.status === 'fixed').length;
  const openCount = newCount + inProgressCount;

  const visible =
    filter === 'open'
      ? reports.filter((r) => r.status !== 'fixed')
      : reports.filter((r) => r.status === 'fixed');


    const claimReport = async (r: Report) => {
        setBusyId(r.id);
        try {
            const res = await authFetch(`${BASE}/api/reports/${r.id}/claim`, { method: 'POST' });
            if (res.status === 409) {
                toast.error(t('alreadyClaimed'));
                await load();
                return;
            }
            if (!res.ok) 
                throw new Error();
            const { report } = await res.json();
            setReports((prev) => prev.map((x) => (x.id === r.id ? report : x)));
            if (viewing?.id === r.id) 
                setViewing(report);
            toast.success(t('claimed'));
        } catch {
            toast.error(t('actionFailed'));
        } finally {
            setBusyId(null);
        }
    };

  const openCloseModal = (r: Report) => {
    setClosingReport(r);
    setNote('');
    setNoteError(null);
  };

    const releaseReport = async (r: Report) => {
        setBusyId(r.id);
        try {
            const res = await authFetch(`${BASE}/api/reports/${r.id}/release`, { method: 'POST' });
            if (!res.ok) 
                throw new Error();
            const { report } = await res.json();
            setReports((prev) => prev.map((x) => (x.id === r.id ? report : x)));
            setViewing(null);
            toast.success(t('released'));
        } catch {
            toast.error(t('actionFailed'));
        } finally {
            setBusyId(null);
        }
    };

  const confirmDelete = async () => {
    if (!deleting) 
      return;
    setBusyId(deleting.id);
    try {
      const res = await authFetch(`${BASE}/api/reports/${deleting.id}`, {
        method: 'DELETE',
      });
      if (res.status === 404) {
        toast.error(t('actionFailed'));
        setDeleting(null);
        await load();
        return;
      }
      if (!res.ok) 
        throw new Error();
      setReports((prev) => prev.filter((x) => x.id !== deleting.id));
      if (viewing?.id === deleting.id) 
        setViewing(null);
      setDeleting(null);
      toast.success(t('deleted'));
    } catch {
      toast.error(t('actionFailed'));
    } finally {
      setBusyId(null);
    }
  };

    const submitClose = async () => {
        if (!closingReport) 
            return;
        const cleanNote = note.trim();
        if (cleanNote.length > NOTE_MAX) {
            setNoteError(t('noteTooLong', { max: NOTE_MAX }));
            return;
        }
        setBusyId(closingReport.id);
        try {
            const res = await authFetch(`${BASE}/api/reports/${closingReport.id}/close`, {
                method: 'POST',
                body: JSON.stringify({ resolution_note: cleanNote || undefined }),
            });
            if (!res.ok) 
                throw new Error();
            const { report } = await res.json();
            setReports((prev) => prev.map((x) => (x.id === closingReport.id ? report : x)));
            setClosingReport(null);
            setViewing(null);
            toast.success(t('closed'));
        } catch {
            toast.error(t('actionFailed'));
        } finally {
            setBusyId(null);
        }
    };


  const statusBadge = (r: Report) => {
    const base = 'inline-block px-2 py-0.5 border-2 border-(--color-text) text-[10px] font-bold uppercase tracking-wide';
    if (r.status === 'new') return <span className={`${base} bg-(--color-highlight)`}>{t('statusNew')}</span>;
    if (r.status === 'in_progress') return <span className={`${base} bg-(--color-accent-soft)`}>{t('statusInProgress')}</span>;
    return <span className={`${base} bg-(--color-success-light)`}>{t('statusFixed')}</span>;
  };

const reporterLabel = (r: Report) => {
  if (r.reporter_user_id) {
    const name = `${r.reporter_first_name ?? ''} ${r.reporter_last_name ?? ''}`.trim();
    if (name) return name;
    return `user:${r.email}`;
  }
  if (r.email) return `${t('anonymous')}: ${r.email}`;
  return t('anonymous');
};

const assigneeLabel = (r: Report) => {
  if (!r.assigned_admin_id) 
    return '-';
  const name = `${r.admin_first_name ?? ''} ${r.admin_last_name ?? ''}`.trim();
  if (name) 
    return name;
  return `admin:${r.assigned_admin_id.slice(0, 8)}`;
};

  const isMine = (r: Report) => r.assigned_admin_id && r.assigned_admin_id === user?.id;


  if (isLoading)
      return <ProgramsSkeleton />

  return (
    <div className="flex flex-col gap-6">
      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="relative overflow-hidden border-2 border-(--color-text) bg-(--color-surface) p-5">
          <LuTriangleAlert className="absolute ltr:right-3 rtl:left-3 top-1/2 -translate-y-1/2 text-(--color-text)/10" size={64} />
          <p className="relative text-xs md:text-sm font-semibold uppercase tracking-wide">{t('statOpen')}</p>
          <p className="relative text-xl md:text-4xl font-bold mt-2">{openCount}</p>
        </div>
        <div className="relative overflow-hidden border-2 border-(--color-text) bg-(--color-surface) p-5">
          <LuTriangleAlert className="absolute ltr:right-3 rtl:left-3 top-1/2 -translate-y-1/2 text-(--color-text)/10" size={64} />
          <p className="relative text-xs md:text-sm font-semibold uppercase tracking-wide">{t('statNew')}</p>
          <p className="relative text-xl md:text-4xl font-bold mt-2">{newCount}</p>
        </div>
        <div className="relative overflow-hidden border-2 border-(--color-text) bg-(--color-surface) p-5">
          <LuClock className="absolute ltr:right-3 rtl:left-3 top-1/2 -translate-y-1/2 text-(--color-text)/10" size={64} />
          <p className="relative text-xs md:text-sm font-semibold uppercase tracking-wide">{t('statInProgress')}</p>
          <p className="relative text-xl md:text-4xl font-bold mt-2">{inProgressCount}</p>
        </div>
        <div className="relative overflow-hidden border-2 border-(--color-text) bg-(--color-surface) p-5">
          <LuCircleCheck className="absolute ltr:right-3 rtl:left-3 top-1/2 -translate-y-1/2 text-(--color-text)/10" size={64} />
          <p className="relative text-xs md:text-sm font-semibold uppercase tracking-wide">{t('statFixed')}</p>
          <p className="relative text-xl md:text-4xl font-bold mt-2">{fixedCount}</p>
        </div>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setFilter('open')}
          className={`px-4 py-2 border-2 border-(--color-text) font-semibold uppercase text-xs cursor-pointer transition-colors hover:shadow-[3px_3px_0_0_rgba(0,0,0,0.15)] ${filter === 'open' ? 'bg-[#ccee00]' : 'bg-white'}`}
        >
          {t('filterOpen')} ({openCount})
        </button>
        <button
          onClick={() => setFilter('fixed')}
          className={`px-4 py-2 border-2 border-(--color-text) font-semibold uppercase text-xs cursor-pointer transition-colors hover:shadow-[3px_3px_0_0_rgba(0,0,0,0.15)] ${filter === 'fixed' ? 'bg-[#ccee00]' : 'bg-white'}`}
        >
          {t('filterFixed')} ({fixedCount})
        </button>
      </div>

      {/* Table */}
      <div className="border-2 border-(--color-text) overflow-hidden bg-(--color-surface)">
        <div className="overflow-x-auto overflow-y-auto custom-scrollbar max-h-[60vh]">
          <table className="w-full text-left border-collapse min-w-200 rtl:text-right">
            <thead className="sticky top-0 z-10">
              <tr className="bg-(--color-grey)">
                {[t('thTitle'), t('thCategory'), t('thReporter'), t('thStatus'), t('thAssigned'), t('thActions')].map((h, i) => (
                  <th
                    key={i}
                    className={`p-4 text-xs font-bold uppercase tracking-wide text-(--color-text) bg-(--color-grey) shadow-[inset_0_-2px_0_0_var(--color-text)] ${h === t('thActions') ? 'text-center' : ''}`}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-(--color-surface)">
              {visible.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center">
                    <p className="font-bold text-sm uppercase tracking-wide">{t('noReports')}</p>
                  </td>
                </tr>
              ) : (
                visible.map((r) => (
                  <tr key={r.id} className="border-b-2 border-(--color-grey) last:border-0">
                    <td className="p-4">
                      <p className="font-semibold text-sm line-clamp-1 max-w-xs" title={r.title}>{r.title}</p>
                      <p className="text-[11px] opacity-60 mt-0.5">{timeAgo(r.created_at)}</p>
                    </td>
                    <td className="p-4">
                      <span className="text-[11px] font-semibold uppercase opacity-80">{t(`category.${r.category}`)}</span>
                    </td>
                    <td className="p-4">
                      <span className="text-xs">{reporterLabel(r)}</span>
                    </td>
                    <td className="p-4">{statusBadge(r)}</td>
                    <td className="p-4">
                      <span className={`text-xs ${isMine(r) ? 'font-bold' : ''}`}>{assigneeLabel(r)}</span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => setViewing(r)}
                          className={`${tableActionButtonStyle} bg-[#ccee00] text-black`}
                        >
                          {t('view')}
                          <LuEye size={16} className="stroke-[3px] md:stroke-2" />
                        </button>
                        {r.status === 'new' && (
                          <button
                            disabled={busyId === r.id}
                            onClick={() => claimReport(r)}
                            className={`${tableActionButtonStyle} bg-(--color-accent-soft) disabled:opacity-50`}
                          >
                            {t('claim')}
                            <LuHand size={16} className="stroke-[3px] md:stroke-2" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View modal */}
      {viewing && (
        <div
          onClick={() => busyId === null && setViewing(null)}
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-999 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white border-2 border-(--color-text) w-full max-w-xl md:max-w-3xl relative flex flex-col max-h-[90vh] shadow-[8px_8px_0_0_rgba(0,0,0,0.15)]"
          >
            {/* Header */}
            <div className="flex items-start justify-between p-4 md:p-6 border-b-2 border-(--color-text) bg-white z-10 gap-4">
              <div className="min-w-0">
                <h1 title={viewing.title} className="text-base md:text-xl font-bold uppercase tracking-wide text-(--color-text) truncate">
                  {viewing.title}
                </h1>
                <p className="text-[11px] mt-1 flex flex-wrap items-center gap-2">
                  <span className="opacity-60">{t(`category.${viewing.category}`)}</span>
                  <span className="opacity-40">·</span>
                  {statusBadge(viewing)}
                  <span className="opacity-40">·</span>
                  <span className="opacity-60">{new Date(viewing.created_at).toLocaleString()}</span>
                </p>
              </div>
              <button
                onClick={() => setViewing(null)}
                disabled={busyId !== null}
                className="shrink-0 text-(--color-text) hover:bg-gray-100 p-1 border-2 border-transparent hover:border-(--color-text) transition-all cursor-pointer disabled:opacity-50"
              >
                <LuX size={24} className="stroke-[3px]" />
              </button>
              {/* <button
                disabled={busyId === r.id}
                onClick={() => setDeleting(r)}
                className={`${tableActionButtonStyle} bg-red-900 text-white rtl:flex-row-reverse disabled:opacity-50`}
              >
                {t('delete')}
                <LuTrash size={16} className="stroke-[3px] md:stroke-2" />
              </button> */}
            </div>

            {/* Body */}
            <div className="overflow-y-auto p-4 md:p-6 flex-1 flex flex-col gap-5 custom-scrollbar">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide opacity-60 mb-1">{t('contentLabel')}</p>
                <p className="text-sm whitespace-pre-wrap break-words">{viewing.content}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide opacity-60 mb-1">{t('reporterLabel')}</p>
                  <p className="text-sm">{reporterLabel(viewing)}</p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide opacity-60 mb-1">{t('assignedLabel')}</p>
                  <p className="text-sm">{assigneeLabel(viewing)}</p>
                </div>
                {viewing.source_url && (
                  <div className="md:col-span-2">
                    <p className="text-xs font-bold uppercase tracking-wide opacity-60 mb-1">{t('sourceLabel')}</p>
                    <p className="text-xs break-all opacity-80">{viewing.source_url}</p>
                  </div>
                )}
                {viewing.user_agent && (
                  <div className="md:col-span-2">
                    <p className="text-xs font-bold uppercase tracking-wide opacity-60 mb-1">{t('userAgentLabel')}</p>
                    <p className="text-xs break-all opacity-80">{viewing.user_agent}</p>
                  </div>
                )}
              </div>

              {viewing.status === 'fixed' && viewing.resolution_note && (
                <div className="border-2 border-(--color-text) p-4 bg-(--color-success-light)/20">
                  <p className="text-xs font-bold uppercase tracking-wide mb-1">{t('resolutionLabel')}</p>
                  <p className="text-sm whitespace-pre-wrap break-words">{viewing.resolution_note}</p>
                  {viewing.resolved_at && (
                    <p className="text-[11px] opacity-60 mt-2">
                      {new Date(viewing.resolved_at).toLocaleString()}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Footer actions */}
            <div className="p-4 md:p-6 border-t-2 border-(--color-text) bg-white flex flex-wrap justify-between items-center gap-3 z-10">
              {/* Delete on the left */}
              <button
                disabled={busyId === viewing.id}
                onClick={() => setDeleting(viewing)}
                className={`${actionButtonStyle} bg-red-900 text-white rtl:flex-row-reverse disabled:opacity-50`}
              >
                {t('delete')}
                <LuTrash size={16} className="stroke-[3px] md:stroke-2" />
              </button>

              {/* Status actions on the right */}
              {/* <div className="flex flex-wrap gap-3"> */}
                {viewing.status === 'new' && (
                  <button
                    disabled={busyId === viewing.id}
                    onClick={() => claimReport(viewing)}
                    className={`${actionButtonStyle} bg-(--color-accent-soft) disabled:opacity-50`}
                  >
                    {t('claim')}
                    <LuHand size={16} className="stroke-[3px] md:stroke-2" />
                  </button>
                )}
                {viewing.status === 'in_progress' && isMine(viewing) && (
                  <>
                    <button
                      disabled={busyId === viewing.id}
                      onClick={() => releaseReport(viewing)}
                      className={`${actionButtonStyle} bg-(--color-grey) disabled:opacity-50`}
                    >
                      {t('release')}
                      <LuUndo2 size={16} className="stroke-[3px] md:stroke-2" />
                    </button>
                    <button
                      disabled={busyId === viewing.id}
                      onClick={() => openCloseModal(viewing)}
                      className={`${actionButtonStyle} bg-(--color-success-light) disabled:opacity-50 whitespace-nowrap`}
                    >
                      {t('markFixed')}
                      <LuCheck size={16} className="stroke-[3px] md:stroke-2" />
                    </button>
                  </>
                )}
                {viewing.status === 'in_progress' && !isMine(viewing) && (
                  <p className="text-xs opacity-60 italic">{t('claimedByOther')}</p>
                )}
              </div>
            {/* </div> */}
          </div>
        </div>
      )}

      {/* Close (resolve) modal */}
      {closingReport && (
        <div
          onClick={() => busyId === null && setClosingReport(null)}
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-999 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white border-2 border-(--color-text) w-full max-w-lg relative flex flex-col shadow-[8px_8px_0_0_rgba(0,0,0,0.15)]"
          >
            <div className="flex items-center justify-between p-4 md:p-6 border-b-2 border-(--color-text) bg-white">
              <h1 className="text-base md:text-xl font-bold uppercase tracking-wide truncate">
                {t('closeModalTitle')}
              </h1>
              <button
                onClick={() => setClosingReport(null)}
                disabled={busyId !== null}
                className="shrink-0 text-(--color-text) hover:bg-gray-100 p-1 border-2 border-transparent hover:border-(--color-text) transition-all cursor-pointer disabled:opacity-50"
              >
                <LuX size={24} className="stroke-[3px]" />
              </button>
            </div>

            <div className="p-4 md:p-6 flex flex-col gap-4">
              <p className="text-xs opacity-70">{t('closeModalHelper')}</p>
              <Input
                multiline
                label={t('noteLabel')}
                value={note}
                error={noteError}
                onChange={(e) => {
                  setNote(e.target.value);
                  if (noteError) setNoteError(null);
                }}
              />
            </div>

            <div className="p-4 md:p-6 border-t-2 border-(--color-text) bg-white flex flex-wrap gap-3 ">
              <button
                onClick={() => setClosingReport(null)}
                disabled={busyId !== null}
                className={`${actionButtonStyle} bg-(--color-grey) disabled:opacity-50 whitespace-nowrap`}
              >
                {t('cancel')}
                <LuX size={16} className="stroke-[3px] md:stroke-2" />
              </button>
              <button
                onClick={submitClose}
                disabled={busyId !== null}
                className={`${actionButtonStyle} bg-(--color-success-light) disabled:opacity-50 whitespace-nowrap`}
              >
                {busyId ? t('submitting') : t('confirmClose')}
                <LuCheck size={16} className="stroke-[3px] md:stroke-2" />
              </button>
            </div>
          </div>
        </div>
      )}

{/* Delete confirmation modal */}
{deleting && (
  <div
    onClick={() => busyId === null && setDeleting(null)}
    className="fixed inset-0 bg-black/40 flex items-center justify-center z-999 p-4"
  >
    <div
      onClick={(e) => e.stopPropagation()}
      className="bg-white border-2 border-(--color-text) p-4 md:p-6 w-full max-w-sm md:max-w-md relative shadow-[8px_8px_0_0_rgba(0,0,0,0.15)]"
    >
      <h1 className="text-base md:text-lg font-bold uppercase tracking-wide">
        {t('deleteModalTitle')}
      </h1>
      <p className="text-xs md:text-sm mt-2 opacity-80">
        {t('deleteModalDescription', { title: deleting.title })}
      </p>
      <div className="flex gap-3 mt-4 md:mt-6">
        <button
          disabled={busyId !== null}
          onClick={confirmDelete}
          className={`${actionButtonStyle} bg-red-900 text-white rtl:flex-row-reverse text-xs md:text-sm py-1.5 md:py-2 disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {busyId ? t('deleting') : t('confirmDelete')}
          <LuTrash size={16} className="stroke-[3px] md:stroke-2" />
        </button>
      </div>
    </div>
  </div>
)}
    </div>
  );
};

export default ReportsDashboard;