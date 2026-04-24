import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getProduct } from '../api/products';
import { useCart } from '../context/CartContext';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getProduct(id)
      .then((res) => setProduct(res.data))
      .catch(() => setError('Produit introuvable'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-teal-700">
        Chargement...
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <p className="text-red-600 mb-4">{error}</p>
        <Link to="/products" className="text-teal-700 hover:text-gold-600 font-semibold">
          ← Retour à la boutique
        </Link>
      </div>
    );
  }

  const handleAddToCart = () => {
    addToCart(product, quantity);
    navigate('/cart');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Link to="/products" className="text-teal-700 hover:text-gold-600 text-sm mb-6 inline-block">
        ← Retour à la boutique
      </Link>

      <div className="bg-white rounded-2xl shadow-md overflow-hidden grid md:grid-cols-2 gap-8 p-8">
        <div className="bg-teal-50 rounded-xl h-80 md:h-96 flex items-center justify-center overflow-hidden">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.parentElement.innerHTML = '<div class="text-9xl">🎣</div>';
              }}
            />
          ) : (
            <div className="text-9xl">🎣</div>
          )}
        </div>

        <div>
          <div className="text-sm text-teal-600 mb-2">
            {product.category?.name || 'Divers'}
          </div>
          <h1 className="text-3xl font-bold text-teal-900 mb-4">{product.name}</h1>
          <div className="text-4xl font-bold text-teal-800 mb-6">
            {Number(product.price).toFixed(2)} €
          </div>

          <div className="prose prose-sm text-gray-700 mb-6">
            <p>{product.description}</p>
          </div>

          <div className="mb-4 text-sm">
            <span className="font-semibold">Stock :</span>{' '}
            <span className={product.stockQuantity > 5 ? 'text-green-600' : 'text-orange-600'}>
              {product.stockQuantity} disponibles
            </span>
          </div>
          <div className="mb-6 text-sm">
            <span className="font-semibold">Référence :</span> {product.sku}
          </div>

          {product.stockQuantity > 0 ? (
            <>
              <div className="flex items-center gap-3 mb-4">
                <label className="text-sm font-medium text-gray-700">Quantité :</label>
                <div className="flex items-center border border-gray-300 rounded-lg">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3 py-1 text-teal-700 hover:bg-teal-50"
                  >
                    −
                  </button>
                  <span className="px-4 py-1 font-semibold">{quantity}</span>
                  <button
                    onClick={() => setQuantity((q) => Math.min(product.stockQuantity, q + 1))}
                    className="px-3 py-1 text-teal-700 hover:bg-teal-50"
                  >
                    +
                  </button>
                </div>
              </div>
              <button
                onClick={handleAddToCart}
                className="w-full bg-gold-500 hover:bg-gold-600 text-teal-900 font-bold py-3 rounded-lg transition-colors"
              >
                Ajouter au panier ({(Number(product.price) * quantity).toFixed(2)} €)
              </button>
            </>
          ) : (
            <button disabled className="w-full bg-gray-300 text-gray-500 font-semibold py-3 rounded-lg cursor-not-allowed">
              Rupture de stock
            </button>
          )}
        </div>
      </div>
    </div>
  );
}