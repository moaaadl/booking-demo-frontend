import { useEffect, useState } from 'react';
import { Ticket, MapPin, User, Calendar, CreditCard, Filter, Loader2 } from 'lucide-react';
import api from '@/lib/api';

/**
 * Page de gestion des réservations pour l'admin.
 *
 * Affiche toutes les réservations (tickets événements + espaces).
 * Permet de filtrer et gérer les réservations.
 */
const AdminReservations = () => {
  const [reservations, setReservations] = useState({
    ticket_reservations: { data: [] },
    space_reservations: { data: [] },
  });
  const [statistics, setStatistics] = useState({
    total_ticket_reservations: 0,
    total_space_reservations: 0,
    pending_ticket_reservations: 0,
    confirmed_ticket_reservations: 0,
  });
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchReservations();
  }, [typeFilter, searchTerm]);

  const fetchReservations = async () => {
    setLoading(true);
    try {
      const params = { type: typeFilter };
      if (searchTerm) params.search = searchTerm;

      const response = await api.get('/admin/reservations', { params });
      const result = response.data;

      setReservations(
        result.data || { ticket_reservations: { data: [] }, space_reservations: { data: [] } }
      );
      setStatistics(
        result.statistics || {
          total_ticket_reservations: 0,
          total_space_reservations: 0,
          pending_ticket_reservations: 0,
          confirmed_ticket_reservations: 0,
        }
      );
    } catch (error) {
      console.error('Erreur lors du chargement des réservations:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      en_attente: { label: 'En attente', className: 'bg-yellow-100 text-yellow-800' },
      confirme: { label: 'Confirmé', className: 'bg-green-100 text-green-800' },
      annule: { label: 'Annulé', className: 'bg-red-100 text-red-800' },
    };
    const config = statusConfig[status] || { label: status, className: 'bg-gray-100 text-gray-800' };
    return (
      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${config.className}`}>
        {config.label}
      </span>
    );
  };

  // Compteurs de stat
  const statCards = [
    {
      label: 'Total Tickets',
      value: statistics.total_ticket_reservations,
      icon: <Ticket className="text-blue-600" size={28} />,
      bg: 'bg-blue-50',
    },
    {
      label: 'Total Espaces',
      value: statistics.total_space_reservations,
      icon: <MapPin className="text-purple-600" size={28} />,
      bg: 'bg-purple-50',
    },
    {
      label: 'En attente',
      value: statistics.pending_ticket_reservations,
      icon: <Calendar className="text-yellow-600" size={28} />,
      bg: 'bg-yellow-50',
    },
    {
      label: 'Confirmées',
      value: statistics.confirmed_ticket_reservations,
      icon: <CreditCard className="text-green-600" size={28} />,
      bg: 'bg-green-50',
    },
  ];

  return (
    <div>
      {/* En-tête */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Réservations</h1>
        <p className="text-sm text-gray-400 mt-1">Gérer toutes les réservations de la plateforme.</p>
      </div>

      {/* Cartes de statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {statCards.map(({ label, value, icon, bg }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-100 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-400 mb-1">{label}</p>
                <p className="text-2xl font-bold text-slate-900">{value}</p>
              </div>
              <div className={`${bg} p-3 rounded-xl`}>{icon}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Barre de recherche et filtres */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Rechercher par utilisateur..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
          >
            <option value="all">Tous les types</option>
            <option value="tickets">Tickets seulement</option>
            <option value="espaces">Espaces seulement</option>
          </select>
          <button
            onClick={fetchReservations}
            className="flex items-center gap-2 px-4 py-2 bg-gray-50 text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-100 text-sm transition-colors"
          >
            <Filter size={16} />
            <span>Filtrer</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="animate-spin text-blue-500" size={32} />
        </div>
      ) : (
        <>
          {/* Réservations de Tickets */}
          {(typeFilter === 'all' || typeFilter === 'tickets') && (
            <div className="bg-white rounded-xl border border-gray-100 overflow-hidden mb-6">
              <div className="px-6 py-4 bg-gray-50 border-b border-gray-100">
                <h2 className="text-sm font-bold text-slate-900">Réservations de Tickets</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      {['ID', 'Utilisateur', 'Événement', 'Date', 'Statut'].map((h) => (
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
                    {!reservations.ticket_reservations?.data?.length ? (
                      <tr>
                        <td colSpan="5" className="px-6 py-8 text-center text-gray-400 text-sm">
                          Aucune réservation de ticket trouvée.
                        </td>
                      </tr>
                    ) : (
                      reservations.ticket_reservations.data.map((reservation) => (
                        <tr key={reservation.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 text-sm text-gray-700">#{reservation.id}</td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <User size={14} className="text-gray-400" />
                              <span className="text-sm text-slate-800">
                                {reservation.user?.name || 'N/A'}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-700">
                            {reservation.ticket?.evenement?.titre || 'N/A'}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {reservation.created_at
                              ? new Date(reservation.created_at).toLocaleDateString('fr-FR')
                              : 'N/A'}
                          </td>
                          <td className="px-6 py-4">{getStatusBadge(reservation.statut)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Réservations d'Espaces */}
          {(typeFilter === 'all' || typeFilter === 'espaces') && (
            <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 bg-gray-50 border-b border-gray-100">
                <h2 className="text-sm font-bold text-slate-900">Réservations d'Espaces</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      {['ID', 'Utilisateur', 'Espace', 'Date', 'Statut'].map((h) => (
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
                    {!reservations.space_reservations?.data?.length ? (
                      <tr>
                        <td colSpan="5" className="px-6 py-8 text-center text-gray-400 text-sm">
                          Aucune réservation d'espace trouvée.
                        </td>
                      </tr>
                    ) : (
                      reservations.space_reservations.data.map((reservation) => (
                        <tr key={reservation.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 text-sm text-gray-700">#{reservation.id}</td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <User size={14} className="text-gray-400" />
                              <span className="text-sm text-slate-800">
                                {reservation.user?.name || 'N/A'}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-700">
                            {reservation.espace?.nom || 'N/A'}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {reservation.date_debut
                              ? new Date(reservation.date_debut).toLocaleDateString('fr-FR')
                              : 'N/A'}
                          </td>
                          <td className="px-6 py-4">{getStatusBadge(reservation.statut)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AdminReservations;
