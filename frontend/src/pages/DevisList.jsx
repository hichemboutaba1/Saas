import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { Plus, FileText, Search, Trash2, Eye } from 'lucide-react';
import toast from 'react-hot-toast';

const statusLabels = { brouillon: 'Brouillon', envoye: 'Envoyé', paye: 'Payé' };
const statusColors = {
  brouillon: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  envoye: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  paye: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
};

export default function DevisList() {
  const [devis, setDevis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const fetchDevis = () => {
    api.get('/devis')
      .then(res => setDevis(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchDevis(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce devis ?')) return;
    try {
      await api.delete(`/devis/${id}`);
      toast.success('Devis supprimé');
      fetchDevis();
    } catch {
      toast.error('Erreur lors de la suppression');
    }
  };

  const filtered = devis.filter(d => {
    const matchSearch = d.number.toLowerCase().includes(search.toLowerCase()) ||
      d.client_name.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'all' || d.status === filterStatus;
    return matchSearch && matchStatus;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Devis</h1>
          <p className="text-gray-500 text-sm mt-1">{devis.length} devis au total</p>
        </div>
        <Link to="/devis/new" className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Nouveau devis
        </Link>
      </div>

      {/* Filtres */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher un devis..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-field pl-10"
          />
        </div>
        <select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
          className="input-field w-auto"
        >
          <option value="all">Tous les statuts</option>
          <option value="brouillon">Brouillon</option>
          <option value="envoye">Envoyé</option>
          <option value="paye">Payé</option>
        </select>
      </div>

      {/* Liste */}
      {filtered.length > 0 ? (
        <div className="card divide-y divide-gray-100 dark:divide-gray-800">
          {filtered.map(d => (
            <div key={d.id} className="flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-3">
                  <p className="font-medium text-gray-900 dark:text-white">{d.number}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[d.status]}`}>
                    {statusLabels[d.status]}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-0.5">
                  {d.client_name} {d.client_company ? `· ${d.client_company}` : ''} · {new Date(d.created_at).toLocaleDateString('fr-FR')}
                </p>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0 ml-4">
                <span className="text-sm font-semibold text-gray-900 dark:text-white">
                  {d.total.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
                </span>
                <Link to={`/devis/${d.id}`} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-gray-600">
                  <Eye size={16} />
                </Link>
                <button onClick={() => handleDelete(d.id)} className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-400 hover:text-red-600">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card p-12 text-center">
          <FileText size={40} className="mx-auto text-gray-300 dark:text-gray-600 mb-3" />
          <p className="text-gray-500">
            {search || filterStatus !== 'all' ? 'Aucun devis trouvé' : 'Aucun devis pour le moment'}
          </p>
          {!search && filterStatus === 'all' && (
            <Link to="/devis/new" className="btn-primary inline-block mt-4">Créer votre premier devis</Link>
          )}
        </div>
      )}
    </div>
  );
}
