import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Upload } from 'lucide-react';

export default function Settings() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', company: user?.company || '' });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.put('/auth/me', form);
      updateUser(res.data);
      toast.success('Profil mis à jour');
    } catch {
      toast.error('Erreur');
    } finally {
      setLoading(false);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return toast.error('Fichier trop volumineux (max 2 Mo)');

    const formData = new FormData();
    formData.append('logo', file);
    setUploading(true);
    try {
      const res = await api.post('/upload/logo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      updateUser({ ...user, logo: res.data.logo });
      toast.success('Logo mis à jour');
    } catch {
      toast.error('Erreur lors de l\'upload');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Paramètres</h1>
        <p className="text-gray-500 text-sm mt-1">Gérez votre profil et préférences</p>
      </div>

      {/* Profil */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Informations</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nom</label>
            <input type="text" value={form.name} onChange={update('name')} className="input-field" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
            <input type="email" value={user?.email || ''} className="input-field opacity-60" disabled />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Entreprise</label>
            <input type="text" value={form.company} onChange={update('company')} className="input-field" />
          </div>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Enregistrement...' : 'Enregistrer'}
          </button>
        </form>
      </div>

      {/* Logo */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Logo</h2>
        <p className="text-sm text-gray-500 mb-4">Votre logo apparaîtra sur les devis PDF</p>

        <div className="flex items-center gap-6">
          {user?.logo ? (
            <img src={user.logo} alt="Logo" className="w-20 h-20 object-contain rounded-lg border border-gray-200 dark:border-gray-700" />
          ) : (
            <div className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center text-gray-400">
              <Upload size={24} />
            </div>
          )}
          <label className="btn-secondary cursor-pointer">
            {uploading ? 'Upload...' : 'Choisir un fichier'}
            <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
          </label>
        </div>
      </div>
    </div>
  );
}
