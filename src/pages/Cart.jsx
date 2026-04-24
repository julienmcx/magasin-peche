import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Cart() {
  const { items, removeFromCart, updateQuantity, totalAmount, clearCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    navigate('/checkout');
  };

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="text-7xl mb-4">🛒</div>
        <h1 className="text-3xl font-bold text-teal-900 mb-2">Votre panier est vide</h1>
        <p className="text-teal-700 mb-8">Ajoutez quelques articles pour commencer !</p>
        <Link
          to="/products"
          className="inline-block bg-teal-700 hover:bg-teal-800 text-white font-semibold px-6 py-3 rounded-lg transition-colors"
        >
          Découvrir la boutique
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-teal-900 mb-8">Votre panier</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div key={item.productId} className="bg-white rounded-xl shadow-sm p-4 flex gap-4">
              <div className="w-20 h-20 bg-teal-50 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.parentElement.innerHTML = '<div class="text-3xl">🎣</div>';
                    }}
                  />
                ) : (
                  <div className="text-3xl">🎣</div>
                )}
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-teal-900">{item.name}</h3>
                <p className="text-sm text-gray-500 mb-2">
                  {Number(item.price).toFixed(2)} € / unité
                </p>
                <div className="flex items-center gap-3">
                  <div className="flex items-center border border-gray-300 rounded">
                    <button
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      className="px-2 py-1 text-teal-700 hover:bg-teal-50"
                    >
                      −
                    </button>
                    <span className="px-3 text-sm font-semibold">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      className="px-2 py-1 text-teal-700 hover:bg-teal-50"
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.productId)}
                    className="text-xs text-red-600 hover:text-red-800"
                  >
                    Supprimer
                  </button>
                </div>
              </div>
              <div className="text-right">
                <div className="font-bold text-teal-800">
                  {(Number(item.price) * item.quantity).toFixed(2)} €
                </div>
              </div>
            </div>
          ))}

          <button
            onClick={clearCart}
            className="text-sm text-gray-500 hover:text-red-600 transition-colors"
          >
            Vider le panier
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 h-fit">
          <h2 className="text-lg font-bold text-teal-900 mb-4 border-b pb-3">Résumé</h2>
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Articles</span>
              <span>{items.reduce((s, it) => s + it.quantity, 0)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Sous-total</span>
              <span>{totalAmount.toFixed(2)} €</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Livraison</span>
              <span className="text-green-600">Retrait magasin</span>
            </div>
          </div>
          <div className="border-t pt-3 mb-4">
            <div className="flex justify-between text-xl font-bold text-teal-900">
              <span>Total</span>
              <span>{totalAmount.toFixed(2)} €</span>
            </div>
          </div>
          <button
            onClick={handleCheckout}
            className="w-full bg-gold-500 hover:bg-gold-600 text-teal-900 font-bold py-3 rounded-lg transition-colors"
          >
            {isAuthenticated ? 'Passer au paiement' : 'Se connecter pour payer'}
          </button>
          <Link
            to="/products"
            className="block text-center text-sm text-teal-700 hover:text-gold-600 mt-4"
          >
            ← Continuer mes achats
          </Link>
        </div>
      </div>
    </div>
  );
}