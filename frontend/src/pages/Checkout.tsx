import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { Button } from '../components/Button';
import { useNavigate } from 'react-router-dom';
import { ApiService } from '../../services/api';
import { CheckCircle, MapPin, CreditCard, FileText, ChevronRight, Lock } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { cn } from '../../utils/cn';

declare global {
  interface Window { Razorpay: any; }
}

const Field = ({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
    {children}
    {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
  </div>
);

const inputCls = "block w-full rounded-xl border border-gray-300 dark:border-gray-700 px-4 py-3 text-sm bg-white dark:bg-gray-800 dark:text-white focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500";

export const Checkout = () => {
  const { cartTotal, items, clearCart } = useCart();
  const { user } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [address, setAddress] = useState({
    fullName: user?.name || '',
    phoneNumber: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
  });
  const [errors, setErrors] = useState<Partial<typeof address>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setAddress(prev => ({ ...prev, [name]: value }));
    if (errors[name as keyof typeof address]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const e: Partial<typeof address> = {};
    if (!address.fullName.trim()) e.fullName = 'Required';
    if (!/^[0-9]{10}$/.test(address.phoneNumber)) e.phoneNumber = 'Enter valid 10-digit number';
    if (!address.street.trim()) e.street = 'Required';
    if (!address.city.trim()) e.city = 'Required';
    if (!address.state.trim()) e.state = 'Required';
    if (!/^[0-9]{6}$/.test(address.postalCode)) e.postalCode = 'Enter valid 6-digit PIN';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleContinue = () => {
    if (validate()) setStep(2);
  };

  const handlePayment = async () => {
    if (items.length === 0) {
      showToast('Your cart is empty', 'error');
      return;
    }
    setIsProcessing(true);

    try {
      const orderData = {
        shippingAddress: address,
        paymentMethod: 'RAZORPAY',
        itemsPrice: cartTotal,
        taxPrice: 0,
        shippingPrice: 0,
        totalPrice: cartTotal,
        orderItems: items.map(item => ({
          product: item.product._id,
          name: item.product.name,
          image: item.product.image || item.product.images?.[0] || '',
          price: item.product.price,
          quantity: item.quantity,
        })),
      };

      const order = await ApiService.createOrder(orderData);
      const razorpayOrder = await ApiService.createPaymentOrder(order._id);

      // Test mode
      if (razorpayOrder.testMode) {
        await ApiService.verifyPayment({
          razorpay_order_id: razorpayOrder.id,
          razorpay_payment_id: 'test_payment',
          razorpay_signature: 'test_signature',
          orderId: order._id,
        });
        clearCart();
        setIsSuccess(true);
        setTimeout(() => navigate('/orders'), 3000);
        return;
      }

      if (!window.Razorpay) {
        showToast('Payment gateway failed to load. Please refresh the page.', 'error');
        setIsProcessing(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: razorpayOrder.key,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: 'Impulse',
        description: 'Order Payment',
        order_id: razorpayOrder.id,
        prefill: { name: address.fullName, email: user?.email, contact: address.phoneNumber },
        theme: { color: '#7c3aed' },
        handler: async (response: any) => {
          try {
            await ApiService.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              orderId: order._id,
            });
            clearCart();
            setIsSuccess(true);
            setTimeout(() => navigate('/orders'), 3000);
          } catch {
            showToast('Payment verification failed', 'error');
            setIsProcessing(false);
          }
        },
      });

      rzp.on('payment.failed', (response: any) => {
        showToast(response.error?.description || 'Payment failed', 'error');
        setIsProcessing(false);
      });

      rzp.open();

    } catch (error: any) {
      const msg = error?.response?.data?.message || error?.message || 'Order creation failed';
      showToast(msg, 'error');
      setIsProcessing(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <div className="mb-6 rounded-full bg-green-100 p-6 text-green-600">
          <CheckCircle className="h-16 w-16" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Order Confirmed!</h1>
        <p className="mt-2 text-gray-500">Thank you! Your order has been placed successfully.</p>
        <p className="mt-6 text-sm text-gray-400">Redirecting to your orders...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">

      {/* Steps */}
      <div className="flex items-center justify-center gap-2 mb-10">
        {[{ id: 1, label: 'Address', icon: MapPin }, { id: 2, label: 'Pay', icon: CreditCard }].map((s, i, arr) => (
          <React.Fragment key={s.id}>
            <div className="flex items-center gap-2">
              <div className={cn(
                'h-9 w-9 rounded-full flex items-center justify-center border-2 transition-all',
                step >= s.id ? 'border-primary-600 bg-primary-600 text-white' : 'border-gray-300 text-gray-400'
              )}>
                <s.icon className="h-4 w-4" />
              </div>
              <span className={cn('text-sm font-semibold', step >= s.id ? 'text-primary-600' : 'text-gray-400')}>
                {s.label}
              </span>
            </div>
            {i < arr.length - 1 && <ChevronRight className="h-4 w-4 text-gray-300 mx-1" />}
          </React.Fragment>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">

        {/* Left — Address or Confirmation */}
        <div className="lg:col-span-3">
          {step === 1 ? (
            <div className="bg-white dark:bg-dark-card rounded-2xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary-600" /> Shipping Address
              </h2>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Full Name" error={errors.fullName}>
                    <input name="fullName" value={address.fullName} onChange={handleChange} className={cn(inputCls, errors.fullName && 'border-red-400')} placeholder="John Doe" />
                  </Field>
                  <Field label="Phone Number" error={errors.phoneNumber}>
                    <input name="phoneNumber" value={address.phoneNumber} onChange={handleChange} className={cn(inputCls, errors.phoneNumber && 'border-red-400')} placeholder="10-digit number" />
                  </Field>
                </div>
                <Field label="Street Address" error={errors.street}>
                  <input name="street" value={address.street} onChange={handleChange} className={cn(inputCls, errors.street && 'border-red-400')} placeholder="House no, Street, Area" />
                </Field>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="City" error={errors.city}>
                    <input name="city" value={address.city} onChange={handleChange} className={cn(inputCls, errors.city && 'border-red-400')} placeholder="Mumbai" />
                  </Field>
                  <Field label="State" error={errors.state}>
                    <input name="state" value={address.state} onChange={handleChange} className={cn(inputCls, errors.state && 'border-red-400')} placeholder="Maharashtra" />
                  </Field>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="PIN Code" error={errors.postalCode}>
                    <input name="postalCode" value={address.postalCode} onChange={handleChange} className={cn(inputCls, errors.postalCode && 'border-red-400')} placeholder="400001" />
                  </Field>
                  <Field label="Country">
                    <input value="India" disabled className={cn(inputCls, 'bg-gray-50 dark:bg-gray-900 text-gray-400 cursor-not-allowed')} />
                  </Field>
                </div>
              </div>
              <Button className="mt-6 w-full" size="lg" onClick={handleContinue}>
                Continue to Payment <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          ) : (
            <div className="bg-white dark:bg-dark-card rounded-2xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary-600" /> Delivering to
                </h2>
                <button onClick={() => setStep(1)} className="text-xs text-primary-600 font-semibold hover:underline">Edit</button>
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                <p className="font-semibold text-gray-900 dark:text-white">{address.fullName}</p>
                <p>{address.street}</p>
                <p>{address.city}, {address.state} — {address.postalCode}</p>
                <p>{address.country}</p>
                <p className="text-primary-600 font-medium">📞 {address.phoneNumber}</p>
              </div>
            </div>
          )}
        </div>

        {/* Right — Order Summary */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-dark-card rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden sticky top-24">
            <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800">
              <h2 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary-600" /> Order Summary
              </h2>
            </div>

            <ul className="divide-y divide-gray-100 dark:divide-gray-800 max-h-64 overflow-y-auto scrollbar-hide">
              {items.map(item => (
                <li key={item.product._id} className="flex items-center gap-3 px-5 py-3">
                  <img
                    src={item.product.image || item.product.images?.[0]}
                    alt={item.product.name}
                    className="h-12 w-12 rounded-lg object-cover border border-gray-100 dark:border-gray-700 flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white line-clamp-1">{item.product.name}</p>
                    <p className="text-xs text-gray-400">Qty: {item.quantity}</p>
                  </div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white whitespace-nowrap">
                    ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                  </p>
                </li>
              ))}
            </ul>

            <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800 space-y-2">
              <div className="flex justify-between text-sm text-gray-500">
                <span>Subtotal</span>
                <span>₹{cartTotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-500">
                <span>Shipping</span>
                <span className="text-green-600 font-medium">Free</span>
              </div>
              <div className="flex justify-between text-base font-bold text-gray-900 dark:text-white pt-2 border-t border-gray-100 dark:border-gray-800">
                <span>Total</span>
                <span>₹{cartTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="px-5 pb-5">
              <Button
                className="w-full"
                size="lg"
                onClick={handlePayment}
                disabled={step < 2 || isProcessing || items.length === 0}
                isLoading={isProcessing}
              >
                <Lock className="h-4 w-4 mr-2" />
                {isProcessing ? 'Processing...' : 'Pay Securely'}
              </Button>
              <p className="text-center text-xs text-gray-400 mt-3 flex items-center justify-center gap-1">
                <Lock className="h-3 w-3" /> Secured by Razorpay
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
