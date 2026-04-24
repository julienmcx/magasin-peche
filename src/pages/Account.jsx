import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import apiClient from '../api/client';

export default function Account() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [orders, setOrders] = useState([]);
  const [permits, setPermits] = useState([]);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const justPaid = searchParams.get('paid') === '1';

  useEffect(() => {
    Promise.all([
      apiClient.get('/orders'),
      apiClient.get('/fishing-permits'),
      apiClient.get('/contest-entries'),
    ])
      .then(([ordersRes, permitsRes, entriesRes]) => {
        setOrders(ordersRes.data.filter((o) => o.customer?.id === user?.id));
        setPermits(permitsRes.data.filter((p) => p.holder?.id === user?.id));
        setEntries(entriesRes.data.filter((e) => e.participant?.id === user?.id));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user]);

  const formatDate = (d) =>
    d ? new Date(d).toLocaleDateString('fr-FR') : '—';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-bold text-teal-900 mb-8">Mon compte</h1>

      {justPaid && (
        <div className="bg-green-50 border border-green-200 text-green-800 p-4 rounded-lg mb-6">
          ✅ Paiement confirmé ! Votre commande a bien été enregistrée.
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <div className="md:col-span-1">
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mb-4 mx-auto">
              <span className="text-3xl">
                {user?.firstName?.[0]?.toUpperCase() || '?'}
              </span>
            </div>
            <div className="text-center mb-4">
              <div className="font-bold text-teal-900 text-lg">
                {user?.firstName} {user?.lastName}
              </div>
              <div className="text-gray-500 text-sm">{user?.email}</div>
              <div className="mt-1">
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                  user?.role === 'ROLE_ADMIN'
                    ? 'bg-gold-100 text-gold-700'
                    : 'bg-teal-100 text-teal-700'
                }`}>
                  {user?.role === 'ROLE_ADMIN' ? '⭐ Admin' : 'Client'}
                </span>
              </div>
            </div>
            <div className="text-sm text-gray-600 space-y-1 border-t pt-4">
              {user?.phone && <p>📞 {user.phone}</p>}
              {user?.address && <p>📍 {user.address}</p>}
            </div>
            <button
              onClick={handleLogout}
              className="mt-4 w-full text-center text-sm text-red-600 hover:text-red-800 font-semibold"
            >
              Se déconnecter
            </button>
          </div>
        </div>

        <div className="md:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-lg font-bold text-teal-800 mb-4 border-b pb-2">
              🛒 Mes commandes
            </h2>
            {loading ? (
              <p className="text-gray-500 text-sm">Chargement...</p>
            ) : orders.length === 0 ? (
              <p className="text-gray-500 text-sm">Aucune commande pour le moment.</p>
            ) : (
              <div className="space-y-2">
                {orders.map((order) => (
                  <div key={order.id} className="flex justify-between items-center bg-teal-50 rounded-lg p-3 text-sm">
                    <div>
                      <span className="font-semibold">Commande #{order.id}</span>
                      <span className="text-gray-500 ml-2">{formatDate(order.dateCreated)}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-teal-800">
                        {Number(order.totalAmount).toFixed(2)} €
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                        order.status === 'PAID'
                          ? 'bg-green-100 text-green-700'
                          : order.status === 'PENDING'
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {order.status === 'PAID' ? 'Payé' :
                         order.status === 'PENDING' ? 'En attente' :
                         order.status === 'SHIPPED' ? 'Expédié' : order.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-lg font-bold text-teal-800 mb-4 border-b pb-2">
              📋 Mes permis
            </h2>
            {loading ? (
              <p className="text-gray-500 text-sm">Chargement...</p>
            ) : permits.length === 0 ? (
              <p className="text-gray-500 text-sm">Aucun permis. <a href="/permits" className="text-teal-700 hover:underline">Demander un permis →</a></p>
            ) : (
              <div className="space-y-2">
                {permits.map((permit) => (
                  <div key={permit.id} className="flex justify-between items-center bg-teal-50 rounded-lg p-3 text-sm">
                    <div>
                      <span className="font-semibold">{permit.permitType}</span>
                      {permit.permitNumber && (
                        <span className="text-gray-500 ml-2">#{permit.permitNumber}</span>
                      )}
                    </div>
                    <div className="text-right text-xs text-gray-600">
                      {formatDate(permit.validFrom)} → {formatDate(permit.validUntil)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-lg font-bold text-teal-800 mb-4 border-b pb-2">
              🏆 Mes inscriptions concours
            </h2>
            {loading ? (
              <p className="text-gray-500 text-sm">Chargement...</p>
            ) : entries.length === 0 ? (
              <p className="text-gray-500 text-sm">Aucune inscription. <a href="/contests" className="text-teal-700 hover:underline">Voir les concours →</a></p>
            ) : (
              <div className="space-y-2">
                {entries.map((entry) => (
                  <div key={entry.id} className="flex justify-between items-center bg-teal-50 rounded-lg p-3 text-sm">
                    <span className="font-semibold">{entry.contest?.name || `Concours #${entry.contest?.id}`}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                      entry.status === 'REGISTERED'
                        ? 'bg-blue-100 text-blue-700'
                        : entry.status === 'PAID'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-600'
                    }`}>
                      {entry.status === 'REGISTERED' ? 'Inscrit' :
                       entry.status === 'PAID' ? 'Payé' : entry.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}