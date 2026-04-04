import { useEffect, useState } from 'react';
import { Calendar, MapPin, Eye, Trash2, Filter, Loader2, CheckCircle, XCircle } from 'lucide-react';
import api from '@/lib/api';

/**
 * Page de gestion des événements pour l'admin.
 *
 * Affiche tous les événements de tous les organisateurs.
 * Permet de filtrer, approuver, rejeter ou supprimer des événements.
 */
const AdminEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [actionLoading, setActionLoading] = useState(null); // id de l'event en cours d'action

  useEffect(() => {
    fetchEvents();
  }, [currentPage, searchTerm]);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const params = { page: currentPage };
      if (searchTerm) params.search = searchTerm;

      const response = await api.get('/admin/events', { params });
      const result = response.data;

      setEvents(result.data?.data || result.data || []);
      if (result.data?.last_page) {
        setPagination({
          current_page: result.data.current_page,
          last_page: result.data.last_page,
          total: result.data.total,
        });
      }
    } catch (error) {
      console.error('Erreur lors du chargement des événements:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Mettre à jour le statut d'un événement.
   */
  const handleUpdateStatus = async (eventId, newStatus) => {
    setActionLoading(eventId);
    try {
      await api.patch(`/admin/events/${eventId}/status`, { statut: newStatus });
      // Mettre à jour localement sans refetch
      setEvents((prev) =>
        prev.map((e) => (e.id === eventId ? { ...e, statut: newStatus } : e))
      );
    } catch (error) {
      console.error('Erreur lors de la mise à jour du statut:', error);
    } finally {
      setActionLoading(null);
    }
  };

  /**
   * Supprimer un événement.
   */
  const handleDelete = async (eventId) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet événement ?')) return;
    setActionLoading(eventId);
    try {
      await api.delete(`/admin/events/${eventId}`);
      setEvents((prev) => prev.filter((e) => e.id !== eventId));
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      en_attente: { label: 'En attente', className: 'bg-yellow-100 text-yellow-800' },
      approuve: { label: 'Approuvé', className: 'bg-green-100 text-green-800' },
      annule: { label: 'Annulé', className: 'bg-red-100 text-red-800' },
    };
    const config = statusConfig[status] || { label: status, className: 'bg-gray-100 text-gray-800' };
    return (
      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${config.className}`}>
        {config.label}
      </span>
    );
  };

  return (
    <div>
      {/* En-tête */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Événements</h1>
        <p className="text-sm text-gray-400 mt-1">Gérer tous les événements de la plateforme.</p>
      </div>

      {/* Barre de recherche et filtres */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Rechercher un événement..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
            />
          </div>
          <button
            onClick={fetchEvents}
            className="flex items-center gap-2 px-4 py-2 bg-gray-50 text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-100 text-sm transition-colors"
          >
            <Filter size={16} />
            <span>Filtrer</span>
          </button>
        </div>
      </div>

      {/* Tableau des événements */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Événement', 'Organisateur', 'Date', 'Statut', 'Actions'].map((h) => (
                  <th
                    key={h}
                    className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center">
                    <Loader2 className="animate-spin text-blue-500 mx-auto" size={28} />
                  </td>
                </tr>
              ) : events.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-gray-400 text-sm">
                    Aucun événement trouvé.
                  </td>
                </tr>
              ) : (
                events.map((event) => (
                  <tr key={event.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Calendar size={18} className="text-gray-400 shrink-0" />
                        <div>
                          <div className="font-medium text-slate-800 text-sm">{event.titre}</div>
                          <div className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                            <MapPin size={12} />
                            {event.ville || 'N/A'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {event.organisateur?.user?.name || 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {event.date_debut
                        ? new Date(event.date_debut).toLocaleDateString('fr-FR')
                        : 'N/A'}
                    </td>
                    <td className="px-6 py-4">{getStatusBadge(event.statut)}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1">
                        {actionLoading === event.id ? (
                          <Loader2 size={16} className="animate-spin text-blue-500" />
                        ) : (
                          <>
                            {event.statut !== 'approuve' && (
                              <button
                                onClick={() => handleUpdateStatus(event.id, 'approuve')}
                                className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                title="Approuver"
                              >
                                <CheckCircle size={16} />
                              </button>
                            )}
                            {event.statut !== 'annule' && (
                              <button
                                onClick={() => handleUpdateStatus(event.id, 'annule')}
                                className="p-1.5 text-orange-500 hover:bg-orange-50 rounded-lg transition-colors"
                                title="Annuler"
                              >
                                <XCircle size={16} />
                              </button>
                            )}
                            <button
                              onClick={() => handleDelete(event.id)}
                              className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                              title="Supprimer"
                            >
                              <Trash2 size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination && pagination.last_page > 1 && (
          <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
            <p className="text-xs text-gray-400">
              Page {pagination.current_page} sur {pagination.last_page} ({pagination.total} événements)
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 transition-colors"
              >
                ← Préc.
              </button>
              <button
                onClick={() => setCurrentPage((p) => Math.min(pagination.last_page, p + 1))}
                disabled={currentPage === pagination.last_page}
                className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 transition-colors"
              >
                Suiv. →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminEvents;
