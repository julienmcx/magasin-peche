import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <div className="bg-gradient-to-br from-teal-800 via-teal-700 to-teal-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-6xl font-bold text-gold-300 mb-6">
              La pêche sous toutes ses formes
            </h1>
            <p className="text-xl text-teal-100 mb-8 leading-relaxed">
              Matériel de pêche, permis officiels et concours locaux dans les
              Pyrénées-Orientales. Depuis 2006, nous accompagnons les pêcheurs
              de tous niveaux.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/products"
                className="bg-gold-500 hover:bg-gold-600 text-teal-900 font-bold px-8 py-3 rounded-lg transition-colors"
              >
                Voir la boutique
              </Link>
              <Link
                to="/permits"
                className="bg-teal-700 hover:bg-teal-600 text-white font-semibold px-8 py-3 rounded-lg border-2 border-gold-400 transition-colors"
              >
                Obtenir un permis
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Services */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl font-bold text-teal-900 text-center mb-12">
          Nos services
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <ServiceCard
            icon="🎣"
            title="Boutique en ligne"
            description="Cannes, moulinets, leurres, waders, accessoires. Tout pour bien pêcher, livré ou à retirer en magasin."
            link="/products"
            linkLabel="Parcourir →"
          />
          <ServiceCard
            icon="📋"
            title="Permis de pêche"
            description="Carte journalière, hebdo, annuelle ou découverte. Commande en ligne et validation rapide."
            link="/permits"
            linkLabel="Demander →"
          />
          <ServiceCard
            icon="🏆"
            title="Concours locaux"
            description="Participez aux concours de la région : Tet, Canet, Villeneuve-de-la-Raho. Classements et récompenses."
            link="/contests"
            linkLabel="S'inscrire →"
          />
        </div>
      </div>

      {/* Intro */}
      <div className="bg-teal-50 py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-teal-900 mb-4">
            Un savoir-faire local
          </h2>
          <p className="text-lg text-teal-800 leading-relaxed">
            Que vous soyez débutant ou expert, notre équipe vous conseille sur le choix
            de votre matériel et les meilleurs spots de la région. La Tet, l'étang de
            Canet, les lacs de haute montagne : nous connaissons chaque recoin.
          </p>
        </div>
      </div>
    </div>
  );
}

function ServiceCard({ icon, title, description, link, linkLabel }) {
  return (
    <div className="bg-white rounded-xl shadow-md p-8 border-t-4 border-gold-400 hover:shadow-xl transition-shadow">
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="text-xl font-bold text-teal-800 mb-3">{title}</h3>
      <p className="text-gray-600 mb-4">{description}</p>
      <Link
        to={link}
        className="text-teal-700 font-semibold hover:text-gold-600 transition-colors"
      >
        {linkLabel}
      </Link>
    </div>
  );
}