import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function DevisCreate() {
  const navigate = useNavigate();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    client_id: '',
    notes: '',
    items: [{ name: '', quantity: 1, price: 0 }],
  });

  useEffect(() => {
    api.get('/clients').then(res => setClients(res.data));
  }, []);

  const addItem = () => {
    setForm({ ...form, items: [...form.items, { name: '', quantity: 1, price: 0 }] });
  };

  const removeItem = (index) => {
    if (form.items.length <= 1) return;
    setForm({ ...form, items: form.items.filter((_, i) => i !== index) });
  };

  const updateItem = (index, field, value) => {
    const items = [...form.items];
    items[index] = { ...items[index], [field]: field === 'name' ? value : Number(value) };
    setForm({ ...form, items });
  };

  const total = form.items.reduce((sum, item) => sum + (item.quantity || 1) * (item.price || 0), 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.client_id) return toast.error('Sélectionnez un client');
    if (form.items.some(i => !i.name || !i.price)) return toast.error('Remplissez toutes les prestations');

    setLoading(true);
    try {
      const res = await api.post('/devis', {
        client_id: Number(form.client_id),
        items: form.items,
        notes: form.notes,
      });
      toast.success('Devis créé');
      navigate(`/devis/${res.data.id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Nouveau devis</h1>
        <p className="text-gray-500 text-sm mt-1">Créez un devis pour votre client</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Client */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Client</h2>
          <select
            value={form.client_id}
            onChange={e => setForm({ ...form, client_id: e.target.value })}
            className="input-field"
            required
          >
            <option value="">Sélectionner un client</option>
            {clients.map(c => (
              <option key={c.id} value={c.id}>
                {c.name} {c.company ? `(${c.company})` : ''}
              </option>
            ))}
          </select>
          {clients.length === 0 && (
            <p className="text-sm text-amber-600 mt-2">
              Aucun client. <a href="/clients" className="underline">Ajoutez un client d'abord</a>
            </p>
          )}
        </div>

        {/* Prestations */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Prestations</h2>

          <div className="space-y-3">
            {/* En-tête tableau */}
            <div className="hidden sm:grid grid-cols-12 gap-3 text-sm font-medium text-gray-500 px-1">
              <div className="col-span-5">Description</div>
              <div className="col-span-2">Quantité</div>
              <div className="col-span-2">Prix unitaire</div>
              <div className="col-span-2 text-right">Sous-total</div>
              <div className="col-span-1" />
            </div>

            {form.items.map((item, i) => (
              <div key={i} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                <input
                  type="text"
                  placeholder="Nom de la prestation"
                  value={item.name}
                  onChange={e => updateItem(i, 'name', e.target.value)}
                  className="input-field sm:col-span-5"
                  required
                />
                <input
                  type="number"
                  min="1"
                  value={item.quantity}
                  onChange={e => updateItem(i, 'quantity', e.target.value)}
                  className="input-field sm:col-span-2"
                />
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={item.price || ''}
                  onChange={e => updateItem(i, 'price', e.target.value)}
                  className="input-field sm:col-span-2"
                />
                <div className="sm:col-span-2 text-right font-medium text-gray-900 dark:text-white">
                  {((item.quantity || 1) * (item.price || 0)).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
                </div>
                <div className="sm:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => removeItem(i)}
                    disabled={form.items.length <= 1}
                    className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-400 hover:text-red-600 disabled:opacity-30"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={addItem}
            className="mt-4 flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700 font-medium"
          >
            <Plus size={16} /> Ajouter une prestation
          </button>

          {/* Total */}
          <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700 flex justify-end">
            <div className="text-right">
              <p className="text-sm text-gray-500">Total</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                {total.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
              </p>
            </div>
          </div>
        </div>

        {/* Notes */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Notes</h2>
          <textarea
            value={form.notes}
            onChange={e => setForm({ ...form, notes: e.target.value })}
            className="input-field"
            rows={3}
            placeholder="Conditions particulières, délais de paiement..."
          />
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <button type="button" onClick={() => navigate('/devis')} className="btn-secondary">Annuler</button>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Création...' : 'Créer le devis'}
          </button>
        </div>
      </form>
    </div>
  );
}
