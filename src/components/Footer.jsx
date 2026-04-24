export default function Footer() {
  return (
    <footer className="bg-teal-900 text-teal-100 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <h3 className="text-gold-300 text-lg font-bold mb-3">🎣 Pêche Perpignan</h3>
          <p className="text-sm">
            Le spécialiste de la pêche dans les Pyrénées-Orientales.
            Matériel, permis, concours locaux.
          </p>
        </div>
        <div>
          <h4 className="text-gold-300 font-semibold mb-3">Contact</h4>
          <p className="text-sm">12 rue des Pêcheurs<br/>66000 Perpignan</p>
          <p className="text-sm mt-2">04 68 00 00 00</p>
          <p className="text-sm">contact@peche-perpignan.fr</p>
        </div>
        <div>
          <h4 className="text-gold-300 font-semibold mb-3">Horaires</h4>
          <p className="text-sm">Lun - Ven : 9h - 19h</p>
          <p className="text-sm">Sam : 8h - 18h</p>
          <p className="text-sm">Dimanche : fermé</p>
        </div>
      </div>
      <div className="border-t border-teal-800 py-4">
        <p className="text-center text-xs text-teal-400">
          © 2026 Pêche Perpignan - Projet scolaire
        </p>
      </div>
    </footer>
  );
}