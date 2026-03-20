import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { Download, Send, ArrowLeft, Edit2, Check } from 'lucide-react';
import toast from 'react-hot-toast';

const statusLabels = { brouillon: 'Brouillon', envoye: 'Envoyé', paye: 'Payé' };
const statusColors = {
  brouillon: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  envoye: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  paye: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
};
const statusOptions = ['brouillon', 'envoye', 'paye'];

export default function DevisDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [devis, setDevis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    api.get(`/devis/${id}`)
      .then(res => setDevis(res.data))
      .catch(() => {
        toast.error('Devis non trouvé');
        navigate('/devis');
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const downloadPDF = async () => {
    try {
      const res = await api.get(`/devis/${id}/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `devis-${devis.number}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('PDF téléchargé');
    } catch {
      toast.error('Erreur lors du téléchargement');
    }
  };

  const sendEmail = async () => {
    if (!devis.client_email) return toast.error('Le client n\'a pas d\'email');
    setSending(true);
    try {
      await api.post(`/devis/${id}/send`);
      toast.success('Devis envoyé par email');
      setDevis({ ...devis, status: 'envoye' });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur lors de l\'envoi');
    } finally {
      setSending(false);
    }
  };

  const updateStatus = async (status) => {
    try {
      const res = await api.put(`/devis/${id}`, { status });
      setDevis({ ...res.data });
      toast.success('Statut mis à jour');
    } catch {
      toast.error('Erreur');
    }
  };

  if (loading || !devis) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link to="/devis" className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{devis.number}</h1>
              <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusColors[devis.status]}`}>
                {statusLabels[devis.status]}
              </span>
            </div>
            <p className="text-gray-500 text-sm mt-0.5">
              Créé le {new Date(devis.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={downloadPDF} className="btn-secondary flex items-center gap-2">
            <Download size={16} /> PDF
          </button>
          <button onClick={sendEmail} disabled={sending} className="btn-secondary flex items-center gap-2">
            <Send size={16} /> {sending ? 'Envoi...' : 'Envoyer'}
          </button>
        </div>
      </div>

      {/* Statut */}
      <div className="card p-4">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm text-gray-500 mr-2">Statut :</span>
          {statusOptions.map(s => (
            <button
              key={s}
              onClick={() => updateStatus(s)}
              className={`text-sm px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1.5
                ${devis.status === s
                  ? statusColors[s] + ' ring-2 ring-offset-2 dark:ring-offset-gray-900 ring-current'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700'
                }
              `}
            >
              {devis.status === s && <Check size={14} />}
              {statusLabels[s]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Client info */}
        <div className="card p-6">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Client</h2>
          <p className="font-medium text-gray-900 dark:text-white">{devis.client_name}</p>
          {devis.client_company && <p className="text-sm text-gray-500">{devis.client_company}</p>}
          {devis.client_email && <p className="text-sm text-gray-500 mt-1">{devis.client_email}</p>}
          {devis.client_phone && <p className="text-sm text-gray-500">{devis.client_phone}</p>}
          {devis.client_address && <p className="text-sm text-gray-500 mt-1">{devis.client_address}</p>}
        </div>

        {/* Prestations */}
        <div className="lg:col-span-2 card p-6">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Prestations</h2>

          <div className="space-y-2">
            <div className="grid grid-cols-12 gap-2 text-xs font-medium text-gray-500 uppercase tracking-wider pb-2 border-b border-gray-200 dark:border-gray-700">
              <div className="col-span-5">Description</div>
              <div className="col-span-2 text-center">Qté</div>
              <div className="col-span-2 text-right">Prix unit.</div>
              <div className="col-span-3 text-right">Total</div>
            </div>

            {devis.items.map((item, i) => (
              <div key={i} className="grid grid-cols-12 gap-2 py-2 text-sm">
                <div className="col-span-5 text-gray-900 dark:text-white">{item.name}</div>
                <div className="col-span-2 text-center text-gray-500">{item.quantity || 1}</div>
                <div className="col-span-2 text-right text-gray-500">{item.price.toFixed(2)} &euro;</div>
                <div className="col-span-3 text-right font-medium text-gray-900 dark:text-white">
                  {((item.quantity || 1) * item.price).toFixed(2)} &euro;
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 flex justify-end">
            <div className="text-right">
              <p className="text-sm text-gray-500">Total</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {devis.total.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Notes */}
      {devis.notes && (
        <div className="card p-6">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Notes</h2>
          <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{devis.notes}</p>
        </div>
      )}
    </div>
  );
}
