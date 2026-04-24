import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import apiClient from '../../api/client';
import { deleteProduct } from '../../api/products';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('products');
  const [deletingId, setDeletingId] = useState(null);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '', description: '', price: '', stockQuantity: '', sku: '', imageUrl: '', categoryId: '',
  });
  const [categories, setCategories] = useState([]);
  const [saveMsg, setSaveMsg] = useState('');

  useEffect(() => {
    Promise.all([
      apiClient.get('/products'),
      apiClient.get('/users'),
      apiClient.get('/orders'),
      apiClient.get('/categories'),
    ])
      .then(([p, u, o, c]) => {
        setProducts(p.data);
        setUsers(u.data);
        setOrders(o.data);
        setCategories(c.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Supprimer ce produit ?')) return;
    setDeletingId(id);
    try {
      await deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      alert('Erreur lors de la suppression : ' + (err.response?.data?.error || err.message));
    } finally {
      setDeletingId(null);
    }
  };

  const handleAddProduct = async () => {
    try {
      const payload = {
        ...newProduct,
        price: parseFloat(newProduct.price),
        stockQuantity: parseInt(newProduct.stockQuantity),
        active: true,
        category: newProduct.categoryId ? { id: parseInt(newProduct.categoryId) } : null,
      };
      const res = await apiClient.post('/products', payload);
      setProducts((prev) => [...prev, res.data]);
      setNewProduct({ name: '', description: '', price: '', stockQuantity: '', sku: '', imageUrl: '', categoryId: '' });
      setShowAddProduct(false);
      setSaveMsg('Produit créé avec succès !');
      setTimeout(() => setSaveMsg(''), 3000);
    } catch (err) {
      alert('Erreur : ' + (err.response?.data?.error || err.message));
    }
  };

  const statsCards = [
    { label: 'Produits', value: products.length, icon: '🎣', color: 'teal' },
    { label: 'Clients', value: users.filter((u) => u.role !== 'ROLE_ADMIN').length, icon: '👥', color: 'gold' },
    { label: 'Commandes', value: orders.length, icon: '📦', color: 'teal' },
    {
      label: 'Revenus (est.)',
      value: orders
        .filter((o) => o.status === 'PAID')
        .reduce((s, o) => s + Number(o.totalAmount || 0), 0)
        .toFixed(2) + ' €',
      icon: '💶',
      color: 'gold',
    },
  ];

  const tabClass = (tab) =>
    `px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
      activeTab === tab
        ? 'bg-teal-800 text-white'
        : 'text-teal-800 hover:bg-teal-100'
    }`;

  if (loading) return (
    <div className="max-w-7xl mx-auto px-4 py-16 text-center text-teal-700">
      Chargement du tableau de bord...
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold text-teal-900">Dashboard Admin</h1>
          <p className="text-teal-700">Bienvenue, {user?.firstName} !</p>
        </div>
      </div>

      {saveMsg && (
        <div className="bg-green-50 border border-green-200 text-green-800 p-3 rounded-lg mb-6 text-sm">
          ✅ {saveMsg}
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {statsCards.map((s) => (
          <div key={s.label} className="bg-white rounded-xl shadow-sm p-5 border-l-4 border-gold-400">
            <div className="text-3xl mb-2">{s.icon}</div>
            <div className="text-2xl font-bold text-teal-900">{s.value}</div>
            <div className="text-sm text-gray-500">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="flex gap-2 mb-6">
        <button onClick={() => setActiveTab('products')} className={tabClass('products')}>🎣 Produits</button>
        <button onClick={() => setActiveTab('orders')} className={tabClass('orders')}>📦 Commandes</button>
        <button onClick={() => setActiveTab('users')} className={tabClass('users')}>👥 Clients</button>
      </div>

      {activeTab === 'products' && (
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="flex justify-between items-center px-6 py-4 border-b">
            <h2 className="font-bold text-teal-900">Produits ({products.length})</h2>
            <button
              onClick={() => setShowAddProduct(!showAddProduct)}
              className="bg-gold-500 hover:bg-gold-600 text-teal-900 font-semibold px-4 py-2 rounded-lg text-sm transition-colors"
            >
              {showAddProduct ? '✕ Annuler' : '+ Ajouter un produit'}
            </button>
          </div>

          {showAddProduct && (
            <div className="bg-teal-50 border-b p-6 grid grid-cols-2 md:grid-cols-3 gap-3">
              <input placeholder="Nom *" value={newProduct.name}
                onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                className="px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-teal-500" />
              <input placeholder="SKU *" value={newProduct.sku}
                onChange={(e) => setNewProduct({ ...newProduct, sku: e.target.value })}
                className="px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-teal-500" />
              <input placeholder="Prix (€) *" type="number" value={newProduct.price}
                onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                className="px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-teal-500" />
              <input placeholder="Stock *" type="number" value={newProduct.stockQuantity}
                onChange={(e) => setNewProduct({ ...newProduct, stockQuantity: e.target.value })}
                className="px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-teal-500" />
              <select value={newProduct.categoryId}
                onChange={(e) => setNewProduct({ ...newProduct, categoryId: e.target.value })}
                className="px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-teal-500">
                <option value="">-- Catégorie --</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <input placeholder="URL image" value={newProduct.imageUrl}
                onChange={(e) => setNewProduct({ ...newProduct, imageUrl: e.target.value })}
                className="px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-teal-500" />
              <textarea placeholder="Description" value={newProduct.description}
                onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                className="px-3 py-2 border rounded-lg text-sm md:col-span-2 focus:ring-2 focus:ring-teal-500" rows={2} />
              <button onClick={handleAddProduct}
                className="bg-teal-700 hover:bg-teal-800 text-white font-semibold px-4 py-2 rounded-lg text-sm">
                Créer le produit
              </button>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Produit</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">SKU</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Prix</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Stock</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="font-medium text-teal-900">{p.name}</div>
                      <div className="text-xs text-gray-500">{p.category?.name || '—'}</div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{p.sku}</td>
                    <td className="px-4 py-3 text-right font-semibold">{Number(p.price).toFixed(2)} €</td>
                    <td className="px-4 py-3 text-right">
                      <span className={`font-semibold ${p.stockQuantity < 5 ? 'text-orange-600' : 'text-green-600'}`}>
                        {p.stockQuantity}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => handleDeleteProduct(p.id)}
                        disabled={deletingId === p.id}
                        className="text-red-600 hover:text-red-800 font-semibold text-xs px-3 py-1 rounded hover:bg-red-50 transition-colors"
                      >
                        {deletingId === p.id ? '...' : 'Supprimer'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="px-6 py-4 border-b">
            <h2 className="font-bold text-teal-900">Commandes ({orders.length})</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">#</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Client</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Montant</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Statut</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-gray-600">#{o.id}</td>
                    <td className="px-4 py-3">{o.customer?.email || '—'}</td>
                    <td className="px-4 py-3 text-right font-bold">{Number(o.totalAmount || 0).toFixed(2)} €</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                        o.status === 'PAID' ? 'bg-green-100 text-green-700' :
                        o.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                        o.status === 'SHIPPED' ? 'bg-blue-100 text-blue-700' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                        {o.status === 'PAID' ? 'Payé' :
                         o.status === 'PENDING' ? 'En attente' :
                         o.status === 'SHIPPED' ? 'Expédié' :
                         o.status === 'CANCELLED' ? 'Annulé' : o.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs">
                      {o.dateCreated ? new Date(o.dateCreated).toLocaleDateString('fr-FR') : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="px-6 py-4 border-b">
            <h2 className="font-bold text-teal-900">Clients ({users.length})</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">#</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Nom</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Email</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Rôle</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Actif</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-500">#{u.id}</td>
                    <td className="px-4 py-3 font-medium">{u.firstName} {u.lastName}</td>
                    <td className="px-4 py-3 text-gray-600">{u.email}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                        u.role === 'ROLE_ADMIN'
                          ? 'bg-gold-100 text-gold-700'
                          : 'bg-teal-100 text-teal-700'
                      }`}>
                        {u.role === 'ROLE_ADMIN' ? '⭐ Admin' : 'Client'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {u.enabled ? '✅' : '❌'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}