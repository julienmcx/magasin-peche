import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProducts } from '../api/products';
import { getCategories } from '../api/categories';
import { useCart } from '../context/CartContext';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { addToCart } = useCart();
  const [addedId, setAddedId] = useState(null);

  useEffect(() => {
    Promise.all([getProducts(), getCategories()])
      .then(([productsRes, categoriesRes]) => {
        setProducts(productsRes.data);
        setCategories(categoriesRes.data);
      })
      .catch((err) => {
        console.error(err);
        setError('Impossible de charger le catalogue. Le backend est-il démarré ?');
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredProducts =
    selectedCategory === 'all'
      ? products
      : products.filter((p) => p.category?.id === Number(selectedCategory));

  const handleAddToCart = (product) => {
    addToCart(product, 1);
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1500);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-teal-700">
        Chargement du catalogue...
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-lg text-center">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-teal-900 mb-2">Boutique</h1>
        <p className="text-teal-700">
          {filteredProducts.length} produit{filteredProducts.length > 1 ? 's' : ''}
        </p>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            selectedCategory === 'all'
              ? 'bg-teal-800 text-white'
              : 'bg-white text-teal-800 border border-teal-200 hover:bg-teal-50'
          }`}
        >
          Tout voir
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(String(cat.id))}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              selectedCategory === String(cat.id)
                ? 'bg-teal-800 text-white'
                : 'bg-white text-teal-800 border border-teal-200 hover:bg-teal-50'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onAdd={() => handleAddToCart(product)}
            justAdded={addedId === product.id}
          />
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center text-gray-500 py-16">
          Aucun produit dans cette catégorie.
        </div>
      )}
    </div>
  );
}

function ProductCard({ product, onAdd, justAdded }) {
  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow flex flex-col">
      <Link to={`/products/${product.id}`} className="block">
        <div className="h-48 bg-teal-50 flex items-center justify-center overflow-hidden">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.parentElement.innerHTML = '<div class="text-6xl">🎣</div>';
              }}
            />
          ) : (
            <div className="text-6xl">🎣</div>
          )}
        </div>
      </Link>
      <div className="p-4 flex-1 flex flex-col">
        <Link to={`/products/${product.id}`}>
          <h3 className="font-semibold text-teal-900 hover:text-gold-600 transition-colors line-clamp-2 mb-1">
            {product.name}
          </h3>
        </Link>
        <p className="text-xs text-gray-500 mb-2">
          {product.category?.name || 'Divers'} · SKU: {product.sku}
        </p>
        <div className="flex-1" />
        <div className="flex items-end justify-between mb-3">
          <span className="text-2xl font-bold text-teal-800">
            {Number(product.price).toFixed(2)} €
          </span>
          <span className={`text-xs ${product.stockQuantity > 5 ? 'text-green-600' : 'text-orange-600'}`}>
            {product.stockQuantity > 0
              ? `${product.stockQuantity} en stock`
              : 'Rupture'}
          </span>
        </div>
        <button
          onClick={onAdd}
          disabled={product.stockQuantity === 0}
          className={`w-full py-2 rounded-lg font-semibold text-sm transition-colors ${
            justAdded
              ? 'bg-green-500 text-white'
              : product.stockQuantity === 0
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-gold-500 hover:bg-gold-600 text-teal-900'
          }`}
        >
          {justAdded ? '✓ Ajouté !' : 'Ajouter au panier'}
        </button>
      </div>
    </div>
  );
}