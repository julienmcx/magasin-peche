import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { requestPermit } from '../api/permits';
import { useAuth } from '../context/AuthContext';

const PERMIT_TYPES = [
  {
    type: 'CARTE_JOURNALIERE',
    label: 'Carte journalière',
    price: 12,
    icon: '🎫',
    description: 'Valable 24h, idéale pour une sortie ponctuelle.',
    duration: '1 jour',
  },
  {
    type: 'HEBDO',
    label: 'Carte hebdomadaire',
    price: 35,
    icon: '📅',
    description: 'Pour profiter de la semaine en pleine nature.',
    duration: '7 jours',
  },
  {
    type: 'ANNUELLE',
    label: 'Carte annuelle',
    price: 95,
    icon: '🏅',
    description: 'Le meilleur rapport qualité/prix pour les habitués.',
    duration: '365 jours',
  },
  {
    type: 'DECOUVERTE',
    label: 'Carte découverte',
    price: 0,
    icon: '🌊',
    description: 'Tarif préférentiel pour les 12-18 ans et débutants.',
    duration: 'Voir conditions',
  },
];

export default function Permits() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [validFrom, setValidFrom] = useState(
    new Date().toISOString().split('T')[0]
  );

  const handleRequest = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!selected) return;

    setLoading(true);
    setError('');
    setSuccess('');

    const permitType = PERMIT_TYPES.find((p) => p.type === selected);
    const start = new Date(validFrom);
    const end = new Date(validFrom);

    switch (selected) {
      case 'CARTE_JOURNALIERE': end.setDate(end.getDate() + 1); break;
      case 'HEBDO': end.setDate(end.getDate() + 7); break;
      case 'ANNUELLE': end.setFullYear(end.getFullYear() + 1); break;
      case 'DECOUVERTE': end.setFullYear(end.getFullYear() + 1); break;
    }

    try {
      await requestPermit({
        permitType: selected,
        price: permitType.price,
        validFrom: start.toISOString(),
        validUntil: end.toISOString(),
        status: 'PENDING',
        holder: { id: user.id },
      });
      setSuccess(
        `Votre demande de ${permitType.label} a été enregistrée ! Passez en magasin avec une pièce d'identité pour finaliser.`
      );
      setSelected(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur lors de la demande.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-teal-900 mb-2">📋 Permis de pêche</h1>
        <p className="text-teal-700">
          Commandez votre permis en ligne et récupérez-le en magasin.
        </p>
      </div>

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-800 p-4 rounded-lg mb-6">
          ✅ {success}
        </div>
      )}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-4 mb-8">
        {PERMIT_TYPES.map((permit) => (
          <div
            key={permit.type}
            onClick={() => setSelected(permit.type)}
            className={`cursor-pointer rounded-xl border-2 p-5 transition-all ${
              selected === permit.type
                ? 'border-gold-500 bg-gold-50 shadow-md'
                : 'border-gray-200 bg-white hover:border-teal-300 hover:shadow-sm'
            }`}
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-3xl">{permit.icon}</span>
                <div>
                  <div className="font-bold text-teal-900">{permit.label}</div>
                  <div className="text-xs text-teal-600">{permit.duration}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xl font-bold text-teal-800">
                  {permit.price === 0 ? 'Gratuit' : `${permit.price} €`}
                </div>
              </div>
            </div>
            <p className="text-sm text-gray-600">{permit.description}</p>
            {selected === permit.type && (
              <div className="mt-2 text-gold-600 text-sm font-semibold">✓ Sélectionné</div>
            )}
          </div>
        ))}
      </div>

      {selected && (
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-lg font-semibold text-teal-800 mb-4">
            Date de début de validité
          </h2>
          <input
            type="date"
            value={validFrom}
            min={new Date().toISOString().split('T')[0]}
            onChange={(e) => setValidFrom(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 mb-4"
          />

          <div className="bg-teal-50 rounded-lg p-4 mb-4 text-sm text-teal-800">
            <p className="font-semibold mb-1">📌 Comment ça marche ?</p>
            <ul className="list-disc list-inside space-y-1 text-teal-700">
              <li>Votre demande est enregistrée en ligne</li>
              <li>Rendez-vous en magasin avec une pièce d'identité</li>
              <li>Paiement et remise du permis sur place</li>
            </ul>
          </div>

          <button
            onClick={handleRequest}
            disabled={loading}
            className="w-full bg-gold-500 hover:bg-gold-600 disabled:bg-gray-400 text-teal-900 font-bold py-3 rounded-lg transition-colors"
          >
            {loading
              ? 'Envoi en cours...'
              : isAuthenticated
              ? 'Confirmer la demande'
              : 'Se connecter pour demander'}
          </button>
        </div>
      )}

      <div className="mt-8 bg-teal-900 text-white rounded-xl p-6">
        <h2 className="text-lg font-bold text-gold-300 mb-2">❓ Questions fréquentes</h2>
        <div className="space-y-3 text-sm">
          <div>
            <p className="font-semibold">Qui peut pêcher sans permis ?</p>
            <p className="text-teal-300">Les enfants de moins de 12 ans accompagnés d'un adulte titulaire d'un permis.</p>
          </div>
          <div>
            <p className="font-semibold">Où puis-je pêcher avec ce permis ?</p>
            <p className="text-teal-300">Toutes les eaux de loisirs du département des Pyrénées-Orientales (domaine public).</p>
          </div>
          <div>
            <p className="font-semibold">Délai de traitement ?</p>
            <p className="text-teal-300">Le permis est remis immédiatement lors de votre passage en magasin.</p>
          </div>
        </div>
      </div>
    </div>
  );
}