import React, { useState, useEffect, useCallback } from 'react';
import { Bell, CheckCheck, Ticket, AlertTriangle, Info, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '@/lib/api';

const TYPE_CONFIG = {
  ticket_sold: {
    icon: <Ticket className="w-4 h-4" />,
    color: '#0088FF',
    bg: '#EFF6FF',
  },
  capacity_alert: {
    icon: <AlertTriangle className="w-4 h-4" />,
    color: '#F59E0B',
    bg: '#FFFBEB',
  },
  default: {
    icon: <Info className="w-4 h-4" />,
    color: '#6B7280',
    bg: '#F9FAFB',
  },
};

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [meta, setMeta] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [markingAll, setMarkingAll] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const fetchNotifications = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const res = await api.get(`/organizer/notifications?page=${page}`);
      setNotifications(res.data.data || []);
      setUnreadCount(res.data.unread_count ?? 0);
      setMeta(res.data.meta || null);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications(currentPage);
  }, [currentPage, fetchNotifications]);

  const handleMarkRead = async (id) => {
    try {
      await api.patch(`/organizer/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, lu: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
      window.dispatchEvent(new Event('notificationsUpdated'));
    } catch {
      // silent
    }
  };

  const handleMarkAllRead = async () => {
    setMarkingAll(true);
    try {
      await api.patch('/organizer/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, lu: true })));
      setUnreadCount(0);
      window.dispatchEvent(new Event('notificationsUpdated'));
    } catch {
      // silent
    } finally {
      setMarkingAll(false);
    }
  };

  const renderSkeletons = () =>
    Array(5).fill(0).map((_, i) => (
      <div key={i} className="flex gap-4 p-5 border-b border-gray-100 last:border-0 animate-pulse">
        <div className="w-9 h-9 rounded-xl bg-gray-100 shrink-0" />
        <div className="flex-1 space-y-2 pt-0.5">
          <div className="h-4 bg-gray-100 rounded w-2/5" />
          <div className="h-3 bg-gray-50 rounded w-4/5" />
          <div className="h-3 bg-gray-50 rounded w-1/4" />
        </div>
      </div>
    ));

  return (
    <div className="p-8 lg:p-10 min-h-full flex flex-col">
      <div className="max-w-3xl mx-auto w-full flex-1 flex flex-col">

        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Notifications</h1>
            <p className="text-sm text-gray-400 mt-1">
              {unreadCount > 0
                ? `${unreadCount} non lue${unreadCount > 1 ? 's' : ''}`
                : 'Tout est à jour'}
            </p>
          </div>
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              disabled={markingAll}
              className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-all shadow-sm disabled:opacity-50"
            >
              <CheckCheck className="w-4 h-4" />
              {markingAll ? 'En cours...' : 'Tout marquer comme lu'}
            </button>
          )}
        </div>

        {/* List */}
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden flex-1 flex flex-col">
          {loading ? (
            renderSkeletons()
          ) : notifications.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-24">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                <Bell className="w-7 h-7 text-gray-300" />
              </div>
              <p className="text-sm font-bold text-slate-800">Aucune notification</p>
              <p className="text-xs text-gray-400 mt-1">Les alertes de vos événements apparaîtront ici.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {notifications.map((n) => {
                const cfg = TYPE_CONFIG[n.type] ?? TYPE_CONFIG.default;
                return (
                  <div
                    key={n.id}
                    className={`flex gap-4 px-6 py-5 transition-colors ${
                      !n.lu ? 'bg-blue-50/40 hover:bg-blue-50/60' : 'hover:bg-gray-50/60'
                    }`}
                  >
                    {/* Icon */}
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                      style={{ color: cfg.color, backgroundColor: cfg.bg }}
                    >
                      {cfg.icon}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <p className={`text-[13px] leading-snug ${!n.lu ? 'font-bold text-slate-900' : 'font-semibold text-slate-700'}`}>
                            {n.titre}
                            {!n.lu && (
                              <span className="inline-block w-2 h-2 bg-[#0088FF] rounded-full ml-2 mb-0.5 align-middle" />
                            )}
                          </p>
                          <p className="text-[12px] text-gray-500 font-medium mt-1 leading-relaxed">
                            {n.message}
                          </p>
                          <p className="text-[11px] text-gray-400 font-medium mt-2">{n.created_at}</p>
                        </div>
                        {!n.lu && (
                          <button
                            onClick={() => handleMarkRead(n.id)}
                            className="shrink-0 text-[11px] font-semibold text-[#0088FF] hover:text-blue-700 transition-colors whitespace-nowrap mt-0.5"
                          >
                            Marquer lu
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {meta?.last_page > 1 && (
            <div className="border-t border-gray-100 p-4 flex items-center justify-between bg-white">
              <span className="text-xs text-gray-400 font-medium">
                Page {meta.current_page} sur {meta.last_page}
              </span>
              <div className="flex items-center gap-2">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => p - 1)}
                  className="p-1.5 text-gray-400 hover:text-slate-800 disabled:opacity-40 disabled:cursor-not-allowed border border-transparent hover:border-gray-200 hover:bg-gray-50 rounded-md transition-all"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-1">
                  {[...Array(meta.last_page)].map((_, i) => (
                    <button
                      key={i + 1}
                      onClick={() => setCurrentPage(i + 1)}
                      className={`w-7 h-7 flex items-center justify-center rounded-md font-bold text-xs transition-colors ${
                        currentPage === i + 1 ? 'bg-[#0088FF] text-white' : 'text-gray-500 hover:bg-gray-100'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
                <button
                  disabled={currentPage === meta.last_page}
                  onClick={() => setCurrentPage((p) => p + 1)}
                  className="p-1.5 text-gray-400 hover:text-slate-800 disabled:opacity-40 disabled:cursor-not-allowed border border-transparent hover:border-gray-200 hover:bg-gray-50 rounded-md transition-all"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Notifications;
