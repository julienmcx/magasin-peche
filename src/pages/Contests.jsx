import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getContests, registerForContest } from '../api/contests';
import { useAuth } from '../context/AuthContext';

export default function Contests() {
  const [contests, setContests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [registering, setRegistering] = useState(null);
  const [success, setSuccess] = useState('');
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    getContests()
      .then((res) => setContests(res.data))
      .catch(() => setError('Impossible de charger les concours.'))
      .finally(() => setLoading(false));
  }, []);

  const handleRegister = async (contest) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setRegistering(contest.id);
    setError('');
    setSuccess('');
    try {
      await registerForContest({
        contest: { id: contest.id },
        participant: { id: user.id },
        status: 'REGISTERED',
        feePaid: 0,
      });
      setSuccess(`Inscription au concours "${contest.name}" enregistrée ! Rendez-vous en magasin pour régler les frais d'inscription.`);
    } catch (err) {
  console.error('Erreur complète:', err.response?.data);
  setError(err.response?.data?.error || JSON.stringify(err.response?.data) || "Erreur lors de l'inscription.");
}finally {
      setRegistering(null);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      day: 'numeric', month: 'long', year: 'numeric',
    });
  };

  if (loading) return (
    <div className="max-w-7xl mx-auto px-4 py-16 text-center text-teal-700">
      Chargement des concours...
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-teal-900 mb-2">🏆 Concours de pêche</h1>
        <p className="text-teal-700">
          Participez aux événements locaux dans les Pyrénées-Orientales
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-800 p-4 rounded-lg mb-6">
          ✅ {success}
        </div>
      )}

      {contests.length === 0 && !loading && (
        <div className="text-center py-16 text-gray-500">
          Aucun concours disponible pour le moment.
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {contests.map((contest) => (
          <div
            key={contest.id}
            className="bg-white rounded-xl shadow-md overflow-hidden border-t-4 border-gold-400 hover:shadow-xl transition-shadow"
          >
            <div className="p-6">
              <div className="flex items-start justify-between mb-3">
                <h2 className="text-xl font-bold text-teal-900">{contest.name}</h2>
                <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                  contest.status === 'OPEN'
                    ? 'bg-green-100 text-green-700'
                    : contest.status === 'FULL'
                    ? 'bg-orange-100 text-orange-700'
                    : 'bg-gray-100 text-gray-600'
                }`}>
                  {contest.status === 'OPEN' ? 'Ouvert' :
                   contest.status === 'FULL' ? 'Complet' :
                   contest.status === 'CLOSED' ? 'Terminé' : contest.status}
                </span>
              </div>

              <p className="text-gray-600 text-sm mb-4">{contest.description}</p>

              <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                <div className="bg-teal-50 rounded-lg p-3">
                  <div className="text-teal-500 text-xs mb-1">📅 Date</div>
                  <div className="font-semibold text-teal-900">
                    {formatDate(contest.contestDate)}
                  </div>
                </div>
                <div className="bg-teal-50 rounded-lg p-3">
                  <div className="text-teal-500 text-xs mb-1">📍 Lieu</div>
                  <div className="font-semibold text-teal-900">{contest.location}</div>
                </div>
                <div className="bg-gold-50 rounded-lg p-3">
                  <div className="text-gold-600 text-xs mb-1">💶 Frais</div>
                  <div className="font-semibold text-teal-900">
                    {contest.entryFee ? `${Number(contest.entryFee).toFixed(2)} €` : 'Gratuit'}
                  </div>
                </div>
                <div className="bg-teal-50 rounded-lg p-3">
                  <div className="text-teal-500 text-xs mb-1">👥 Participants</div>
                  <div className="font-semibold text-teal-900">
                    Max {contest.maxParticipants}
                  </div>
                </div>
              </div>

              <div className="text-xs text-gray-500 mb-4">
                Inscription avant le {formatDate(contest.registrationDeadline)}
              </div>

              <button
                onClick={() => handleRegister(contest)}
                disabled={contest.status !== 'OPEN' || registering === contest.id}
                className={`w-full py-2.5 rounded-lg font-semibold text-sm transition-colors ${
                  contest.status === 'OPEN'
                    ? 'bg-gold-500 hover:bg-gold-600 text-teal-900'
                    : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                }`}
              >
                {registering === contest.id
                  ? "Inscription en cours..."
                  : contest.status === 'OPEN'
                  ? isAuthenticated ? "S'inscrire" : "Se connecter pour s'inscrire"
                  : "Indisponible"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}