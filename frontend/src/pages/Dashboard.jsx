import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { FileText, Users, DollarSign, Plus, ArrowRight } from 'lucide-react';

const statusLabels = { brouillon: 'Brouillon', envoye: 'Envoyé', paye: 'Payé' };
const statusColors = {
  brouillon: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  envoye: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  paye: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
};

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/devis/stats')
      .then(res => setStats(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Bonjour, {user?.name?.split(' ')[0]}
        </h1>
        <p className="text-gray-500 mt-1">Voici un aperçu de votre activité</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
              <FileText className="text-primary-600 dark:text-primary-400" size={22} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Devis créés</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats?.totalDevis || 0}</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center">
              <Users className="text-emerald-600 dark:text-emerald-400" size={22} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Clients</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats?.totalClients || 0}</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 rounded-xl flex items-center justify-center">
              <DollarSign className="text-amber-600 dark:text-amber-400" size={22} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Revenus (payés)</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {(stats?.totalRevenue || 0).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Actions rapides + Derniers devis */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Actions rapides */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Actions rapides</h2>
          <div className="space-y-3">
            <Link to="/devis/new" className="flex items-center gap-3 p-3 rounded-lg bg-primary-50 dark:bg-primary-900/20 hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-colors">
              <Plus size={18} className="text-primary-600" />
              <span className="text-sm font-medium text-primary-700 dark:text-primary-400">Nouveau devis</span>
            </Link>
            <Link to="/clients" className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
              <Users size={18} className="text-gray-600 dark:text-gray-400" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Gérer les clients</span>
            </Link>
          </div>
        </div>

        {/* Derniers devis */}
        <div className="lg:col-span-2 card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Derniers devis</h2>
            <Link to="/devis" className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1">
              Voir tout <ArrowRight size={14} />
            </Link>
          </div>

          {stats?.recentDevis?.length > 0 ? (
            <div className="space-y-3">
              {stats.recentDevis.map(d => (
                <Link
                  key={d.id}
                  to={`/devis/${d.id}`}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{d.number}</p>
                      <p className="text-xs text-gray-500">{d.client_name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColors[d.status]}`}>
                      {statusLabels[d.status]}
                    </span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                      {d.total.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm text-center py-8">
              Aucun devis pour le moment.{' '}
              <Link to="/devis/new" className="text-primary-600 hover:underline">Créez votre premier devis</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
