import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../features/cart/CartContext';
import { useAuth } from '../features/auth/AuthContext';
import { ordersService } from '../services/orders.service';
import { paymentsService } from '../services/payments.service';
import { uploadsService } from '../services/uploads.service';
import { formatNGN } from '../lib/utils';
import {
  getProductPrimaryImage,
  getProductImageAlt,
  handleImageError,
  getUnitFallbackImage
} from '../lib/productImages';
import { Button } from '../components/Button';
import { Alert } from '../components/Alert';
import { Spinner } from '../components/Spinner';
import { Badge } from '../components/Badge';
import {
  CreditCard,
  Building,
  MapPin,
  CheckCircle2,
  ShieldCheck,
  Upload,
  ArrowRight,
  Truck,
} from 'lucide-react';

export const CheckoutPage: React.FC = () => {
  const { items, subtotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Fulfillment state
  const [fulfillmentType, setFulfillmentType] = useState<
    'PICKUP' | 'CAMPUS_DELIVERY' | 'STATEWIDE_DELIVERY' | 'NATIONWIDE_COURIER'
  >('PICKUP');

  const [recipientName, setRecipientName] = useState(user?.fullName || '');
  const [recipientPhone, setRecipientPhone] = useState(user?.phoneNumber || '');
  const [address, setAddress] = useState(user?.customerProfile?.address || '');
  const [campusLocation, setCampusLocation] = useState(
    user?.customerProfile?.matricOrRegNumber ? 'Take Off Campus' : ''
  );
  const [specialInstructions, setSpecialInstructions] = useState('');

  // Payment method selection
  const [paymentMethod, setPaymentMethod] = useState<'PAYSTACK' | 'BANK_TRANSFER' | 'POS_ON_PICKUP'>(
    'PAYSTACK'
  );

  // Bank transfer submission state
  const [bankProofUrl, setBankProofUrl] = useState('');
  const [bankNotes, setBankNotes] = useState('');
  const [uploadingProof, setUploadingProof] = useState(false);

  // Processing state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const deliveryFee =
    fulfillmentType === 'PICKUP'
      ? 0
      : fulfillmentType === 'CAMPUS_DELIVERY'
      ? 500
      : fulfillmentType === 'STATEWIDE_DELIVERY'
      ? 2000
      : 4000;

  const totalAmount = subtotal + deliveryFee;

  const handleProofUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingProof(true);
    setError(null);
    try {
      const res = await uploadsService.uploadFile(files[0], 'AUTHENTICATED');
      if (res.success && res.data) {
        setBankProofUrl(res.data.url);
      }
    } catch (err: any) {
      setError('Failed to upload bank transfer receipt.');
    } finally {
      setUploadingProof(false);
    }
  };

  const handleCheckoutAndPay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      setError('Your shopping cart is empty.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Step 1: Create Order from Cart
      const checkoutRes = await ordersService.checkout({
        fulfillmentType,
        deliveryDetails:
          fulfillmentType !== 'PICKUP'
            ? {
                recipientName,
                recipientPhone,
                address,
                campusLocation,
              }
            : undefined,
        specialInstructions,
      });

      if (!checkoutRes.success || !checkoutRes.data) {
        throw new Error(checkoutRes.message || 'Checkout failed');
      }

      const createdOrder = checkoutRes.data;

      // Clear local shopping cart state
      await clearCart();

      // Step 2: Handle chosen payment method
      if (paymentMethod === 'PAYSTACK') {
        const payRes = await paymentsService.initialize({
          orderId: createdOrder.id,
          paymentMethod: 'PAYSTACK',
        });

        if (payRes.success && payRes.data?.authorizationUrl) {
          // Redirect to Paystack secure checkout URL
          window.location.href = payRes.data.authorizationUrl;
          return;
        } else {
          // If paystack mock or simulated verification
          navigate(`/customer/orders/${createdOrder.id}`);
        }
      } else if (paymentMethod === 'BANK_TRANSFER') {
        if (!bankProofUrl || !bankNotes) {
          throw new Error('Please upload transfer receipt and specify sender account remarks.');
        }

        await paymentsService.submitBankTransfer({
          orderId: createdOrder.id,
          bankTransferProofUrl: bankProofUrl,
          bankTransferNotes: bankNotes,
        });

        navigate(`/customer/orders/${createdOrder.id}`);
      } else {
        // POS / Cash on pickup
        navigate(`/customer/orders/${createdOrder.id}`);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Error processing checkout.');
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="py-20 max-w-lg mx-auto px-4 text-center">
        <h2 className="text-xl font-bold text-slate-800">Your cart is empty</h2>
        <p className="text-xs text-slate-500 mt-2 mb-4">Please add items to your cart before proceeding.</p>
        <Link to="/products">
          <Button variant="primary">Browse Marketplace</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="py-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-fudma-green-800">
          Official Checkout
        </span>
        <h1 className="text-2xl sm:text-3xl font-black font-heading text-slate-900 mt-1">
          Complete Your Order
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Select collection or campus delivery and your preferred official payment method.
        </p>
      </div>

      {error && <Alert type="error">{error}</Alert>}

      <form onSubmit={handleCheckoutAndPay} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Fulfillment & Payment */}
        <div className="lg:col-span-2 space-y-6">
          {/* 1. Fulfillment Option */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 font-heading flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-fudma-green-800 text-white flex items-center justify-center text-xs">
                1
              </span>
              <span>Fulfillment & Delivery Selection</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label
                className={`p-4 rounded-xl border cursor-pointer transition flex flex-col justify-between ${
                  fulfillmentType === 'PICKUP'
                    ? 'border-fudma-green-700 bg-fudma-green-50 ring-2 ring-fudma-green-700/20'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-xs text-slate-900">Sports Complex Pickup</span>
                  <input
                    type="radio"
                    name="fulfillment"
                    checked={fulfillmentType === 'PICKUP'}
                    onChange={() => setFulfillmentType('PICKUP')}
                    className="text-fudma-green-700 focus:ring-fudma-green-500"
                  />
                </div>
                <p className="text-[11px] text-slate-500">
                  Pick up at Take Off Campus Sports Complex hub. <strong>Free</strong>
                </p>
              </label>

              <label
                className={`p-4 rounded-xl border cursor-pointer transition flex flex-col justify-between ${
                  fulfillmentType === 'CAMPUS_DELIVERY'
                    ? 'border-fudma-green-700 bg-fudma-green-50 ring-2 ring-fudma-green-700/20'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-xs text-slate-900">Campus Delivery</span>
                  <input
                    type="radio"
                    name="fulfillment"
                    checked={fulfillmentType === 'CAMPUS_DELIVERY'}
                    onChange={() => setFulfillmentType('CAMPUS_DELIVERY')}
                    className="text-fudma-green-700 focus:ring-fudma-green-500"
                  />
                </div>
                <p className="text-[11px] text-slate-500">
                  Delivered to host or departmental office. <strong>+₦500</strong>
                </p>
              </label>
            </div>

            {/* Delivery address fields if delivery selected */}
            {fulfillmentType !== 'PICKUP' && (
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Recipient Name *</label>
                    <input
                      type="text"
                      required
                      value={recipientName}
                      onChange={e => setRecipientName(e.target.value)}
                      className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number *</label>
                    <input
                      type="tel"
                      required
                      value={recipientPhone}
                      onChange={e => setRecipientPhone(e.target.value)}
                      className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Delivery Address / Department / Hostel *
                  </label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={e => setAddress(e.target.value)}
                    placeholder="e.g. Science Faculty, Dean's Office / Hostel B, Room 14"
                    className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Special Delivery / Pickup Instructions
              </label>
              <textarea
                rows={2}
                value={specialInstructions}
                onChange={e => setSpecialInstructions(e.target.value)}
                placeholder="e.g. Call before delivery, ask for Fatima, leave with secretary..."
                className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>
          </div>

          {/* 2. Payment Method */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 font-heading flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-fudma-green-800 text-white flex items-center justify-center text-xs">
                2
              </span>
              <span>Official Payment Method</span>
            </h2>

            <div className="space-y-3">
              {/* Paystack Online Payment */}
              <label
                className={`p-4 rounded-xl border cursor-pointer block transition ${
                  paymentMethod === 'PAYSTACK'
                    ? 'border-fudma-green-700 bg-fudma-green-50 ring-2 ring-fudma-green-700/20'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CreditCard className="w-5 h-5 text-fudma-green-700" />
                    <div>
                      <span className="font-bold text-xs text-slate-900">
                        Pay Online (Paystack Secured)
                      </span>
                      <p className="text-[11px] text-slate-500">
                        Pay with debit card (Mastercard/Visa/Verve), Bank Transfer, or USSD
                      </p>
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'PAYSTACK'}
                    onChange={() => setPaymentMethod('PAYSTACK')}
                    className="text-fudma-green-700"
                  />
                </div>
              </label>

              {/* Bank Transfer */}
              <label
                className={`p-4 rounded-xl border cursor-pointer block transition ${
                  paymentMethod === 'BANK_TRANSFER'
                    ? 'border-fudma-green-700 bg-fudma-green-50 ring-2 ring-fudma-green-700/20'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Building className="w-5 h-5 text-fudma-gold-dark" />
                    <div>
                      <span className="font-bold text-xs text-slate-900">Direct Bank Transfer</span>
                      <p className="text-[11px] text-slate-500">
                        Pay to official FUDMA EDC bank account and upload receipt
                      </p>
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'BANK_TRANSFER'}
                    onChange={() => setPaymentMethod('BANK_TRANSFER')}
                    className="text-fudma-green-700"
                  />
                </div>
              </label>

              {/* POS / Cash on Pickup */}
              {fulfillmentType === 'PICKUP' && (
                <label
                  className={`p-4 rounded-xl border cursor-pointer block transition ${
                    paymentMethod === 'POS_ON_PICKUP'
                      ? 'border-fudma-green-700 bg-fudma-green-50 ring-2 ring-fudma-green-700/20'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <MapPin className="w-5 h-5 text-blue-600" />
                      <div>
                        <span className="font-bold text-xs text-slate-900">POS on Pickup</span>
                        <p className="text-[11px] text-slate-500">
                          Pay with card at our Take Off Campus Sports Complex counter upon collection
                        </p>
                      </div>
                    </div>
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'POS_ON_PICKUP'}
                      onChange={() => setPaymentMethod('POS_ON_PICKUP')}
                      className="text-fudma-green-700"
                    />
                  </div>
                </label>
              )}
            </div>

            {/* If Bank Transfer: show instructions and receipt upload */}
            {paymentMethod === 'BANK_TRANSFER' && (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs space-y-3">
                <p className="font-bold text-amber-900">Official EDC FUDMA Bank Account:</p>
                <div className="space-y-1 text-[11px] text-amber-950 font-mono">
                  <p>Bank: <strong>Federal University Dutsin-Ma Microfinance / Zenith Bank</strong></p>
                  <p>Account Name: <strong>EDC FUDMA Enterprise Account</strong></p>
                  <p>Account Number: <strong>1019283746</strong></p>
                </div>

                <div className="pt-2">
                  <label className="block text-[11px] font-bold text-amber-900 mb-1">
                    Upload Bank Transfer Proof / Receipt *
                  </label>
                  <div className="flex items-center gap-3">
                    <label className="cursor-pointer inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-dashed border-amber-400 bg-white text-xs font-semibold text-amber-900">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Choose Receipt (Image/PDF)</span>
                      <input type="file" onChange={handleProofUpload} className="hidden" />
                    </label>
                    {uploadingProof && <Spinner size="sm" />}
                    {bankProofUrl && (
                      <span className="text-[11px] text-emerald-700 font-bold">✓ Uploaded</span>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-amber-900 mb-1">
                    Sender Account Name & Transaction Remarks *
                  </label>
                  <input
                    type="text"
                    required={paymentMethod === 'BANK_TRANSFER'}
                    value={bankNotes}
                    onChange={e => setBankNotes(e.target.value)}
                    placeholder="e.g. Paid from Fatima Bello / Stanbic IBTC Ref 8293048"
                    className="w-full text-xs rounded-lg border border-amber-300 px-3 py-2 bg-white"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Col: Summary & CTA */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold font-heading text-slate-900 pb-3 border-b border-slate-100">
              Order Breakdown
            </h2>

            <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
              {items.map(item => (
                <div key={item.id} className="flex items-center justify-between text-xs py-1 gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={getProductPrimaryImage(item.product)}
                      alt={getProductImageAlt(item.product)}
                      onError={(e) => handleImageError(e, getUnitFallbackImage(item.product?.unit?.code))}
                      className="w-10 h-10 rounded-lg object-cover flex-shrink-0 border border-slate-200 bg-slate-50"
                    />
                    <div className="min-w-0">
                      <span className="text-slate-800 font-medium truncate block max-w-[170px]">
                        {item.product?.name}
                      </span>
                      <span className="text-[11px] text-slate-500">Qty: {item.quantity}</span>
                    </div>
                  </div>
                  <span className="font-semibold text-slate-900 flex-shrink-0">{formatNGN(item.subtotal)}</span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal:</span>
                <span className="font-semibold">{formatNGN(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Fulfillment Fee:</span>
                <span className="font-semibold">
                  {deliveryFee === 0 ? 'Free (Pickup)' : formatNGN(deliveryFee)}
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-between items-baseline">
              <span className="text-sm font-bold text-slate-900 font-heading">Total Amount:</span>
              <span className="text-xl font-black text-fudma-green-800 font-heading">
                {formatNGN(totalAmount)}
              </span>
            </div>

            <Button
              type="submit"
              size="lg"
              variant="primary"
              className="w-full mt-4"
              isLoading={loading}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              {paymentMethod === 'PAYSTACK'
                ? `Pay Online • ${formatNGN(totalAmount)}`
                : paymentMethod === 'BANK_TRANSFER'
                ? 'Submit Transfer for Verification'
                : 'Confirm Order for Pickup'}
            </Button>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-600 space-y-2">
            <div className="flex items-center gap-2 text-fudma-green-800 font-bold">
              <ShieldCheck className="w-4 h-4 text-fudma-green-700" />
              <span>Official Institutional Receipt</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              Every completed transaction receives a verifiable digital receipt and an audit tracking number.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
};

