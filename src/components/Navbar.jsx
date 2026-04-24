import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const linkClass = (path) =>
    `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
      location.pathname === path
        ? 'bg-teal-700 text-white'
        : 'text-teal-100 hover:bg-teal-700 hover:text-white'
    }`;

  return (
    <nav className="bg-teal-800 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2">
              <span className="text-2xl">🎣</span>
              <span className="text-xl font-bold text-gold-300">
                Pêche Perpignan
              </span>
            </Link>
          </div>

          <div className="hidden md:flex items-center space-x-2">
            <Link to="/" className={linkClass('/')}>Accueil</Link>
            <Link to="/products" className={linkClass('/products')}>Boutique</Link>
            <Link to="/contests" className={linkClass('/contests')}>Concours</Link>
            <Link to="/permits" className={linkClass('/permits')}>Permis</Link>

            {isAuthenticated && (
              <Link to="/account" className={linkClass('/account')}>Mon compte</Link>
            )}
            {isAdmin && (
              <Link to="/admin" className={linkClass('/admin')}>Admin</Link>
            )}
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/cart"
              className="relative px-3 py-2 rounded-md text-gold-300 hover:text-gold-100 transition-colors"
            >
              <span className="text-xl">🛒</span>
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-gold-500 text-teal-900 text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Link>

            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <span className="text-teal-100 text-sm hidden sm:inline">
                  {user.firstName}
                </span>
                <button
                  onClick={handleLogout}
                  className="bg-gold-500 hover:bg-gold-600 text-teal-900 font-semibold px-4 py-1.5 rounded-md text-sm transition-colors"
                >
                  Déconnexion
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="bg-gold-500 hover:bg-gold-600 text-teal-900 font-semibold px-4 py-1.5 rounded-md text-sm transition-colors"
              >
                Connexion
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}