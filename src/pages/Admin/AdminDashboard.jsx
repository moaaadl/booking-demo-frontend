import { useEffect, useState } from 'react';
import { Users, Calendar, BookOpen, TrendingUp } from 'lucide-react';

/**
 * Page Dashboard Admin - Vue d'ensemble des statistiques de la plateforme.
 * 
 * Affiche :
 * - Statistiques clés (utilisateurs, événements, réservations, revenus)
 * - Graphique des réservations
 * - Événements récents
 * - Activités récentes
 */
const AdminDashboard = () => {
  const [statistics, setStatistics] = useState({
    total_users: 0,
    total_events: 0,
    total_reservations: 0,
    total_revenue: '0.00',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/dashboard`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const result = await response.json();
        setStatistics(result.data.statistics);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des statistiques:', error);
    } finally {
      setLoading(false);
    }
  };

  // Cartes de statistiques
  const statsCards = [
    {
      title: 'Total Utilisateurs',
      value: loading ? '...' : statistics.total_users.toLocaleString(),
      icon: Users,
      bgColor: 'bg-blue-50',
      iconColor: 'text-blue-600',
      change: '+12% ce mois',
      trending: 'up',
    },
    {
      title: 'Total Événements',
      value: loading ? '...' : statistics.total_events.toLocaleString(),
      icon: Calendar,
      bgColor: 'bg-purple-50',
      iconColor: 'text-purple-600',
      change: '+8% ce mois',
      trending: 'up',
    },
    {
      title: 'Total Réservations',
      value: loading ? '...' : statistics.total_reservations.toLocaleString(),
      icon: BookOpen,
      bgColor: 'bg-green-50',
      iconColor: 'text-green-600',
      change: '+23% ce mois',
      trending: 'up',
    },
    {
      title: 'Revenus Totaux',
      value: loading ? '...' : `${statistics.total_revenue} MAD`,
      icon: TrendingUp,
      bgColor: 'bg-orange-50',
      iconColor: 'text-orange-600',
      change: '+18% ce mois',
      trending: 'up',
    },
  ];

  return (
    <div>
      {/* En-tête */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Tableau de bord</h1>
        <p className="text-gray-600 mt-2">Vue d'ensemble de votre plateforme EVENTIFY</p>
      </div>

      {/* Cartes de statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statsCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div
              key={index}
              className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`${card.bgColor} ${card.iconColor} p-3 rounded-lg`}>
                  <Icon size={24} />
                </div>
              </div>
              <h3 className="text-gray-600 text-sm font-medium mb-1">{card.title}</h3>
              <p className="text-3xl font-bold text-gray-900 mb-2">{card.value}</p>
              <div className="flex items-center text-sm">
                <span className={`${card.trending === 'up' ? 'text-green-600' : 'text-red-600'} font-medium`}>
                  {card.trending === 'up' ? '↑' : '↓'} {card.change}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Graphique et tableaux */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Événements récents */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Événements Récents</h2>
          <div className="space-y-4">
            <div className="text-center py-12 text-gray-500">
              Aucun événement récent pour le moment
            </div>
          </div>
        </div>

        {/* Activité récente */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Activité Récente</h2>
          <div className="space-y-4">
            <div className="text-center py-12 text-gray-500">
              Aucune activité récente
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
