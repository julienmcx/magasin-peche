import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';
import { useCart } from '../context/CartContext';
import { createCheckout } from '../api/checkout';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

export default function Checkout() {
  const { items, totalAmount, clearCart } = useCart();
  const [clientSecret, setClientSecret] = useState('');
  const [orderId, setOrderId] = useState(null);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleCreateOrder = async () => {
    setLoading(true);
    setError('');
    try {
      const payload = items.map((it) => ({
        productId: it.productId,
        quantity: it.quantity,
      }));
      const response = await createCheckout(payload, notes);
      setClientSecret(response.data.clientSecret);
      setOrderId(response.data.orderId);
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur lors de la création de la commande');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0 && !clientSecret) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="text-teal-700">Votre panier est vide.</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-teal-900 mb-8">Paiement</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {!clientSecret ? (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-lg font-semibold text-teal-800 mb-4">
                Informations de commande
              </h2>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notes / instructions (optionnel)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  placeholder="Ex : Retrait samedi matin"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                />
              </div>
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg mb-4 text-sm">
                  {error}
                </div>
              )}
              <button
                onClick={handleCreateOrder}
                disabled={loading}
                className="w-full bg-teal-700 hover:bg-teal-800 disabled:bg-gray-400 text-white font-semibold py-3 rounded-lg transition-colors"
              >
                {loading ? 'Création...' : 'Continuer vers le paiement'}
              </button>
            </div>
          ) : (
            <Elements stripe={stripePromise} options={{ clientSecret }}>
              <CheckoutForm orderId={orderId} onSuccess={() => {
                clearCart();
                navigate('/account?paid=1');
              }} />
            </Elements>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 h-fit">
          <h2 className="text-lg font-bold text-teal-900 mb-4 border-b pb-3">
            Votre commande
          </h2>
          <div className="space-y-2 mb-4 max-h-64 overflow-y-auto">
            {items.map((it) => (
              <div key={it.productId} className="flex justify-between text-sm">
                <span className="text-gray-700">
                  {it.name} × {it.quantity}
                </span>
                <span className="font-semibold">
                  {(Number(it.price) * it.quantity).toFixed(2)} €
                </span>
              </div>
            ))}
          </div>
          <div className="border-t pt-3">
            <div className="flex justify-between text-xl font-bold text-teal-900">
              <span>Total</span>
              <span>{totalAmount.toFixed(2)} €</span>
            </div>
          </div>
          <div className="mt-4 text-xs text-gray-500">
            💳 Paiement sécurisé via Stripe. Carte test :{' '}
            <code className="bg-gray-100 px-1 rounded">4242 4242 4242 4242</code>
          </div>
        </div>
      </div>
    </div>
  );
}

function CheckoutForm({ orderId, onSuccess }) {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setProcessing(true);
    setErrorMsg('');

    const { error: stripeError, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: 'if_required',
    });

    if (stripeError) {
      setErrorMsg(stripeError.message);
      setProcessing(false);
      return;
    }

    if (paymentIntent && paymentIntent.status === 'succeeded') {
      setSuccess(true);
      setTimeout(() => onSuccess(), 2000);
    }

    setProcessing(false);
  };

  if (success) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-xl p-8 text-center">
        <div className="text-6xl mb-4">✅</div>
        <h2 className="text-2xl font-bold text-green-800 mb-2">Paiement réussi !</h2>
        <p className="text-green-700">Commande #{orderId} validée. Redirection...</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-md p-6">
      <h2 className="text-lg font-semibold text-teal-800 mb-4">
        Paiement sécurisé
      </h2>
      <PaymentElement />
      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg mt-4 text-sm">
          {errorMsg}
        </div>
      )}
      <button
        type="submit"
        disabled={!stripe || processing}
        className="w-full mt-6 bg-gold-500 hover:bg-gold-600 disabled:bg-gray-400 text-teal-900 font-bold py-3 rounded-lg transition-colors"
      >
        {processing ? 'Traitement...' : 'Payer maintenant'}
      </button>
    </form>
  );
}