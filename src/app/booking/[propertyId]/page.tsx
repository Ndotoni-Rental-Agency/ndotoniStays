'use client';

import { useStayCopy } from '@/hooks/useStayCopy';

import { useState, useEffect } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { GraphQLClient } from '@/lib/graphql-client';
import { getShortTermProperty, getPayment } from '@/graphql/queries';
import { createBooking, initiatePayment } from '@/graphql/mutations';
import { useAuth } from '@/contexts/AuthContext';
import { formatPrice, calculateNights, getCdnUrl } from '@/lib/utils';
import { inShillings } from '@/lib/dailyRates';
import { useRates } from '@/contexts/RatesContext';
import { ListedPrice } from '@/components/property/GuestPrice';
import { CheckCircleIcon, ExclamationCircleIcon } from '@heroicons/react/24/outline';
import { BoltIcon, SparklesIcon } from '@heroicons/react/24/solid';
import { AuthModal } from '@/components/auth/AuthModal';
import { PhoneInput } from '@/components/ui/PhoneInput';
import { StripePaymentForm } from '@/components/payment/StripePaymentForm';
import { PaymentFlow } from '@/components/payment/PaymentFlow';
import { resolveGuestManualPaymentOptions } from '@/lib/guestManualPaymentOptions';
import { SERVICE_FEE_ENABLED } from '@/constants/pricing';
import { locationLine } from '@/lib/location/format';
import { pendingReferral } from '@/lib/referral/attribution';
import { recordBookingRequest } from '@/lib/ads-measurement';

type PaymentMethod = 'mobile_money' | 'card';
type PaymentOption = 'full' | 'deposit';
type BookingStep = 'details' | 'confirmation' | 'processing' | 'confirmed' | 'failed';

const DEPOSIT_PERCENTAGE = 30;

export default function BookingPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const { copy, sw } = useStayCopy();
  const rates = useRates();
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

  const propertyId = params?.propertyId as string;
  const checkIn = searchParams?.get('checkIn') || '';
  const checkOut = searchParams?.get('checkOut') || '';
  const guests = parseInt(searchParams?.get('guests') || '1');

  const [property, setProperty] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState<BookingStep>('details');
  const [paymentOption, setPaymentOption] = useState<PaymentOption>('full');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('mobile_money');
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [bookingId, setBookingId] = useState<string | null>(null);
  const [bookingData, setBookingData] = useState<any>(null);
  const [paymentMessage, setPaymentMessage] = useState('');

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authChoice, setAuthChoice] = useState<'none' | 'guest' | 'signin'>('none');

  // Pre-fill from user if authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      setGuestName(`${user.firstName || ''} ${user.lastName || ''}`.trim());
      setGuestEmail(user.email || '');
      setAuthChoice('signin');
    }
  }, [isAuthenticated, user]);

  // On mount, check if we're returning from auth redirect
  useEffect(() => {
    if (isAuthenticated && typeof window !== 'undefined') {
      const saved = localStorage.getItem('ndotoni_booking_redirect');
      if (saved) {
        localStorage.removeItem('ndotoni_booking_redirect');
      }
    }
  }, [isAuthenticated]);

  function handleSignIn() {
    localStorage.setItem('ndotoni_booking_redirect', window.location.href);
    setShowAuthModal(true);
  }

  function handleContinueAsGuest() {
    setAuthChoice('guest');
  }

  function handleAuthSuccess() {
    setShowAuthModal(false);
    setAuthChoice('signin');
  }

  // Redirect if missing params
  useEffect(() => {
    if (!checkIn || !checkOut) {
      router.push(`/property/${propertyId}`);
    }
  }, [checkIn, checkOut, propertyId, router]);

  // Fetch property
  useEffect(() => {
    if (!propertyId) return;
    async function fetch() {
      try {
        const data = await GraphQLClient.executePublic<{ getShortTermProperty: any }>(
          getShortTermProperty,
          { propertyId }
        );
        setProperty(data.getShortTermProperty);
      } catch {
        setError('Failed to load property');
      } finally {
        setLoading(false);
      }
    }
    fetch();
  }, [propertyId]);

  if (loading || authLoading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 animate-pulse">
        <div className="h-8 w-48 bg-ink-100 rounded mb-6" />
        <div className="h-64 bg-ink-100 rounded-2xl" />
      </div>
    );
  }

  if (!property || !checkIn || !checkOut) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-ink-500">Property not found or missing booking details.</p>
      </div>
    );
  }

  const nights = calculateNights(checkIn, checkOut);
  const listedSubtotal = property.nightlyRate * nights;
  const listedServiceFee = SERVICE_FEE_ENABLED ? Math.round(listedSubtotal * ((property.serviceFeePercentage ?? 10) / 100)) : 0;
  const listedTotal = listedSubtotal + (property.cleaningFee || 0) + listedServiceFee;
  // Once booked, the total saved on the booking is the one that is charged.
  const { nightlyRate, subtotal, cleaningFee, serviceFee, total, currency } = inShillings({
    nightlyRate: property.nightlyRate, numberOfNights: nights, subtotal: listedSubtotal,
    cleaningFee: property.cleaningFee || 0, serviceFee: listedServiceFee, total: listedTotal,
    currency: property.currency,
    exchangeRate: bookingData?.pricing?.exchangeRate, totalTZS: bookingData?.pricing?.totalTZS,
  }, rates);
  const depositAmount = Math.round(total * (DEPOSIT_PERCENTAGE / 100));
  const payNowAmount = paymentOption === 'full' ? total : depositAmount;
  const balanceDue = paymentOption === 'deposit' ? total - depositAmount : 0;

  const fullGuestPhone = guestPhone ? guestPhone.replace(/[^0-9]/g, '') : '';
  const isValidGuestPhone = fullGuestPhone.length >= 10 && fullGuestPhone.length <= 15;

  // ═══════════════════════════════════════════════
  // STEP 1: Create booking
  // ═══════════════════════════════════════════════
  async function handleCreateBooking() {
    if (!guestName.trim()) {
      setError(copy('Please enter your name'));
      return;
    }
    if (!guestEmail.trim() || !guestEmail.includes('@')) {
      setError(copy('Please enter a valid email'));
      return;
    }
    if (authChoice === 'guest' && !isValidGuestPhone) {
      setError(copy('Please enter a valid phone number'));
      return;
    }

    setIsProcessing(true);
    setError('');

    try {
      const executeGql = isAuthenticated
        ? GraphQLClient.executeAuthenticated.bind(GraphQLClient)
        : GraphQLClient.executePublic.bind(GraphQLClient);

      const bookingResponse = await executeGql<{ createBooking: any }>(
        createBooking,
        {
          input: {
            propertyId,
            checkInDate: checkIn,
            checkOutDate: checkOut,
            numberOfGuests: guests,
            numberOfAdults: guests,
            numberOfChildren: 0,
            numberOfInfants: 0,
            paymentMethodId: 'snippe_mpesa',
            guestName: guestName.trim(),
            guestEmail: guestEmail.trim(),
            guestPhone: fullGuestPhone || undefined,
            referralCode: pendingReferral(),
          },
        }
      );

      const createdBooking = bookingResponse.createBooking?.booking;
      if (!createdBooking) throw new Error('Failed to create booking');

      recordBookingRequest(createdBooking.bookingId);

      setBookingId(createdBooking.bookingId);
      setBookingData(createdBooking);
      setStep('confirmation');
    } catch (err: any) {
      const msg = err?.errors?.[0]?.message || err?.message || 'Something went wrong. Please try again.';
      setError(msg);
    } finally {
      setIsProcessing(false);
    }
  }

  // ═══════════════════════════════════════════════
  // STEP 2: Initiate payment
  // ═══════════════════════════════════════════════
  async function handlePay() {
    const payPhone = phoneNumber || fullGuestPhone;
    if (!payPhone || payPhone.length < 10) {
      setError('Enter a valid M-Pesa phone number');
      return;
    }

    setIsProcessing(true);
    setError('');
    setStep('processing');

    try {
      const executeGql = isAuthenticated
        ? GraphQLClient.executeAuthenticated.bind(GraphQLClient)
        : GraphQLClient.executePublic.bind(GraphQLClient);

      const paymentResponse = await executeGql<{ initiatePayment: any }>(
        initiatePayment,
        {
          input: {
            bookingId: bookingId!,
            phoneNumber: payPhone,
          },
        }
      );

      const result = paymentResponse.initiatePayment;

      // PROCESSING means the gateway accepted the request and the prompt is on
      // the guest's phone — it's in-flight, not a failure. The webhook settles
      // it to CAPTURED/FAILED later, which the poller below picks up.
      if (result.status === 'PENDING' || result.status === 'PROCESSING') {
        setPaymentMessage('Check your phone for the M-Pesa prompt. Confirm to complete payment.');
        pollPaymentStatus(result.reference);
      } else if (result.status === 'COMPLETED' || result.status === 'CAPTURED') {
        setStep('confirmed');
      } else {
        setError(result.message || 'Payment failed');
        setStep('failed');
      }
    } catch (err: any) {
      const msg = err?.errors?.[0]?.message || err?.message || 'Payment failed. Please try again.';
      setError(msg);
      setStep('failed');
    } finally {
      setIsProcessing(false);
    }
  }

  // Poll payment status
  function pollPaymentStatus(paymentRef: string) {
    let attempts = 0;
    const maxAttempts = 30;

    const interval = setInterval(async () => {
      attempts++;
      try {
        const response = await GraphQLClient.executeAuthenticated<{ getPayment: any }>(
          getPayment,
          { paymentId: paymentRef }
        );

        const payment = response.getPayment;
        if (payment?.status === 'CAPTURED' || payment?.status === 'AUTHORIZED') {
          clearInterval(interval);
          setStep('confirmed');
        } else if (payment?.status === 'FAILED') {
          clearInterval(interval);
          setError(payment.errorMessage || 'Payment failed');
          setStep('failed');
        }
      } catch {
        // Silent — keep polling
      }

      if (attempts >= maxAttempts) {
        clearInterval(interval);
        setPaymentMessage('Still waiting for payment confirmation. Check your M-Pesa and try again if needed.');
      }
    }, 10000);
  }

  // ═══════════════════════════════════════════════
  // RENDER: Confirmed
  // ═══════════════════════════════════════════════
  if (step === 'confirmed') {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="inline-flex items-center justify-center h-20 w-20 rounded-full bg-brand-50 mb-6">
          <CheckCircleIcon className="h-10 w-10 text-brand-600" />
        </div>
        <h1 className="text-3xl font-bold text-ink-900 mb-3">{copy("Booking Confirmed!")}</h1>
        <p className="text-ink-500 mb-2"><strong>{property.title}</strong></p>
        <p className="text-ink-500 mb-6">
          {new Date(`${checkIn}T12:00:00`).toLocaleDateString(sw ? 'sw-TZ' : 'en-GB', { month: 'short', day: 'numeric' })} –{' '}
          {new Date(`${checkOut}T12:00:00`).toLocaleDateString(sw ? 'sw-TZ' : 'en-GB', { month: 'short', day: 'numeric', year: 'numeric' })}
          {' · '}{nights} {copy(nights > 1 ? 'nights' : 'night')} · {guests} {copy(guests > 1 ? 'guests' : 'guest')}
        </p>
        {paymentOption === 'deposit' && (
          <p className="text-sm text-amber-600 bg-amber-50 rounded-xl px-4 py-2 mb-6">
            Deposit of {formatPrice(depositAmount, currency)} paid. Balance of {formatPrice(balanceDue, currency)} due at check-in.
          </p>
        )}
        <p className="text-sm text-ink-400 mb-8">
          {copy("Check your email or WhatsApp for booking and arrival updates.")}
        </p>
        {bookingId && <div className="rounded-2xl border border-ink-200 bg-ink-50 p-5 mb-6"><p className="text-xs font-medium text-ink-500">{copy("Booking reference:")}</p><p className="mt-2 break-all text-sm font-semibold text-ink-900">{bookingId}</p></div>}
        {isAuthenticated && <Link href="/bookings" className="btn-primary mb-3 w-full">{copy("View my trips")}</Link>}
        <button onClick={() => router.push('/')} className="btn-primary">
          {copy("Back to Home")}
        </button>
      </div>
    );
  }

  // ═══════════════════════════════════════════════
  // RENDER: Failed
  // ═══════════════════════════════════════════════
  if (step === 'failed') {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="inline-flex items-center justify-center h-20 w-20 rounded-full bg-red-50 mb-6">
          <ExclamationCircleIcon className="h-10 w-10 text-red-500" />
        </div>
        <h1 className="text-2xl font-bold text-ink-900 mb-3">{copy("Payment Failed")}</h1>
        <p className="text-ink-500 mb-6">{error || 'Something went wrong with your payment.'}</p>
        <button onClick={() => { setStep('confirmation'); setError(''); }} className="btn-primary">
          {copy("Try Again")}
        </button>
      </div>
    );
  }

  // ═══════════════════════════════════════════════
  // RENDER: Processing
  // ═══════════════════════════════════════════════
  if (step === 'processing') {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="animate-spin h-12 w-12 border-4 border-brand-600 border-t-transparent rounded-full mx-auto mb-6" />
        <h2 className="text-xl font-bold text-ink-900 mb-2">{copy("Processing Payment")}</h2>
        <p className="text-ink-500">{paymentMessage || 'Initiating payment...'}</p>
        {paymentMessage && (
          <p className="text-sm text-ink-400 mt-4">This page will update automatically once payment is confirmed.</p>
        )}
      </div>
    );
  }

  // ═══════════════════════════════════════════════
  // RENDER: Step 2 — Booking Confirmation + Pay
  // ═══════════════════════════════════════════════
  if (step === 'confirmation') {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-brand-50 mb-4">
            <CheckCircleIcon className="h-8 w-8 text-brand-600" />
          </div>
          <h1 className="text-2xl font-bold text-ink-900">
            {copy(bookingData?.status === 'CONFIRMED' ? 'Dates confirmed' : 'Booking Request Sent!')}
          </h1>
          <p className="text-ink-500 mt-1 text-sm">
            {bookingData?.status === 'CONFIRMED'
              ? copy('Complete payment to secure your dates.')
              : copy("The host will confirm availability. You'll be notified once confirmed.")}
          </p>
        </div>

        {bookingId && <p className="mb-6 break-all text-center text-xs text-ink-500">{copy('Booking reference:')} {bookingId}</p>}
        <div className="grid grid-cols-1 gap-6">
          {/* Booking summary card */}
          <div className="rounded-3xl border border-ink-200 p-6">
            <div className="flex gap-4 mb-4">
              <div className="relative h-24 w-24 rounded-2xl overflow-hidden shrink-0">
                <Image src={getCdnUrl(property.thumbnail)} alt={property.title} fill className="object-cover" />
              </div>
              <div className="min-w-0">
                <h3 className="font-semibold text-ink-900 text-sm truncate">{property.title}</h3>
                <p className="text-xs text-ink-500 mt-0.5">{locationLine({ ward: property.address?.ward, district: property.district, region: property.region })}</p>
                <p className="text-xs text-ink-500 mt-1">
                  {new Date(`${checkIn}T12:00:00`).toLocaleDateString(sw ? 'sw-TZ' : 'en-GB', { month: 'short', day: 'numeric' })} –{' '}
                  {new Date(`${checkOut}T12:00:00`).toLocaleDateString(sw ? 'sw-TZ' : 'en-GB', { month: 'short', day: 'numeric' })}
                  {' · '}{nights} {copy(nights > 1 ? 'nights' : 'night')} · {guests} {copy(guests > 1 ? 'guests' : 'guest')}
                </p>
              </div>
            </div>

            <div className="border-t border-ink-100 pt-3 space-y-2 text-sm">
              <div className="flex justify-between text-ink-600">
                <span>{formatPrice(nightlyRate, currency)} × {nights} {copy("nights")}</span>
                <span>{formatPrice(subtotal, currency)}</span>
              </div>
              {cleaningFee > 0 && (
                <div className="flex justify-between text-ink-600">
                  <span>{copy("Cleaning fee")}</span>
                  <span>{formatPrice(cleaningFee, currency)}</span>
                </div>
              )}
              {serviceFee > 0 && (
                <div className="flex justify-between text-ink-600">
                  <span>{copy("Service fee")}</span>
                  <span>{formatPrice(serviceFee, currency)}</span>
                </div>
              )}
              <div className="flex justify-between font-semibold text-ink-900 pt-2 border-t border-ink-100">
                <span>{copy("Total")}</span>
                <span>{formatPrice(total, currency)}</span>
              </div>
              <div className="text-right"><ListedPrice amount={listedTotal} currency={property.currency} /></div>
            </div>
          </div>

          {/* Payment section — only for confirmed/instant bookings */}
          {bookingData?.status === 'CONFIRMED' && bookingId && (
            <div className="mt-2">
              <div className="text-center mb-6">
                <p className="text-2xl font-bold text-ink-900">{formatPrice(total, currency)}</p>
                <p className="text-xs text-ink-500 mt-1">{copy("Pay now to secure your dates")}</p>
              </div>

              <PaymentFlow
                bookingId={bookingId}
                amount={total}
                currency={currency}
                manualPaymentOptions={resolveGuestManualPaymentOptions(
                  bookingData?.guestManualPaymentOptions,
                  bookingId,
                )}
                onSuccess={() => setStep('confirmed')}
                onError={(msg) => setError(msg)}
              />

              {error && (
                <div className="mt-4 rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              <p className="text-center text-xs text-ink-300 mt-6">
                🔒 Secure · Encrypted · ndotoni
              </p>
            </div>
          )}

          {/* For pending bookings — inform guest to wait */}
          {bookingData?.status === 'PENDING' && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center">
              <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-amber-100 mb-3">
                <span className="text-xl">⏳</span>
              </div>
              <p className="text-sm text-amber-800 font-semibold mb-2">{copy("Almost there! Awaiting host")}</p>
              <p className="text-xs text-amber-700 leading-relaxed">
                {copy("The host will review your request. We'll notify you via WhatsApp and email when it is confirmed and ready for payment.")}
              </p>
              <div className="mt-4 flex items-center justify-center gap-1 text-xs text-amber-600">
                <span className="inline-block h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
                <span>{copy("Waiting for response...")}</span>
              </div>
            </div>
          )}

          <button onClick={() => router.push('/')} className="text-sm text-ink-500 hover:text-ink-700 text-center transition-colors">
            ← Continue browsing
          </button>
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════
  // RENDER: Step 1 — Collect Guest Details
  // ═══════════════════════════════════════════════
  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
      <button onClick={() => router.push(`/property/${property.propertyId}?checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`)} className="text-sm text-ink-500 hover:text-brand-700 mb-6">{copy("\u2190 Back to your stay")}</button>
      <p className="text-xs uppercase tracking-[0.18em] text-brand-700 font-semibold mb-3">{copy("Make it yours")}</p>
      <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-ink-900 mb-3">{copy("Your next escape, almost booked.")}</h1>
      <p className="text-ink-500 text-sm mb-7">{copy("Review your stay and add your details to continue.")}</p>
      <ol aria-label="Booking steps" className="flex items-center gap-4 border-b border-ink-200 pb-5 mb-8 text-sm"><li className="text-brand-700 font-semibold" aria-current="step">{copy("1. Your details")}</li><li className="text-ink-500">{copy("2. Confirmation")}</li><li className="text-ink-500">{copy("3. Payment")}</li></ol>

      <div className="grid grid-cols-1 gap-6">
        {/* Property summary card */}
        <div className="flex gap-4 p-5 sm:p-6 rounded-3xl bg-ink-50 border border-ink-100">
          <div className="relative h-24 w-24 rounded-2xl overflow-hidden shrink-0">
            <Image src={getCdnUrl(property.thumbnail)} alt={property.title} fill className="object-cover" />
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-ink-900 text-sm truncate">{property.title}</h3>
            <p className="text-xs text-ink-500 mt-0.5">{locationLine({ ward: property.address?.ward, district: property.district, region: property.region })}</p>
            <p className="text-xs text-ink-500 mt-1">
              {new Date(`${checkIn}T12:00:00`).toLocaleDateString(sw ? 'sw-TZ' : 'en-GB', { month: 'short', day: 'numeric' })} –{' '}
              {new Date(`${checkOut}T12:00:00`).toLocaleDateString(sw ? 'sw-TZ' : 'en-GB', { month: 'short', day: 'numeric' })}
              {' · '}{nights} {copy(nights > 1 ? 'nights' : 'night')} · {guests} {copy(guests > 1 ? 'guests' : 'guest')}
            </p>
            {property.instantBookEnabled && (
              <span className="inline-flex items-center gap-1 text-xs text-brand-600 mt-1">
                <BoltIcon className="h-3 w-3" /> Instant Book
              </span>
            )}
          </div>
        </div>

        {/* Price breakdown */}
        <div className="rounded-3xl border border-ink-200 p-6">
          <h3 className="font-semibold text-ink-900 mb-3">{copy("Price breakdown")}</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-ink-600">
              <span>{formatPrice(nightlyRate, currency)} × {nights} {copy("nights")}</span>
              <span>{formatPrice(subtotal, currency)}</span>
            </div>
            {cleaningFee > 0 && (
              <div className="flex justify-between text-ink-600">
                <span>{copy("Cleaning fee")}</span>
                <span>{formatPrice(cleaningFee, currency)}</span>
              </div>
            )}
            {serviceFee > 0 && (
              <div className="flex justify-between text-ink-600">
                <span>{copy("Service fee")}</span>
                <span>{formatPrice(serviceFee, currency)}</span>
              </div>
            )}
            <div className="flex justify-between font-semibold text-ink-900 pt-2 border-t border-ink-100">
              <span>{copy("Total")}</span>
              <span>{formatPrice(total, currency)}</span>
            </div>
            <div className="text-right"><ListedPrice amount={listedTotal} currency={property.currency} /></div>
          </div>
        </div>

        {/* Auth choice — sign in or continue as guest */}
        {authChoice === 'none' && !isAuthenticated && (
          <div className="rounded-3xl border border-ink-200 p-6">
            <h3 className="font-semibold text-ink-900 mb-3">{copy("How would you like to book?")}</h3>
            <div className="space-y-2">
              <button
                onClick={handleSignIn}
                className="w-full flex items-center gap-3 p-4 rounded-xl border-2 border-ink-100 hover:border-brand-500 transition-all text-left"
              >
                <div className="h-10 w-10 rounded-full bg-brand-50 flex items-center justify-center shrink-0">
                  <svg className="h-5 w-5 text-brand-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                </div>
                <div>
                  <p className="text-sm font-medium text-ink-900">{copy("Sign in")}</p>
                  <p className="text-xs text-ink-500">{copy("Track your bookings and earn rewards")}</p>
                </div>
              </button>
              <button
                onClick={handleContinueAsGuest}
                className="w-full flex items-center gap-3 p-4 rounded-xl border-2 border-ink-100 hover:border-ink-200 transition-all text-left"
              >
                <div className="h-10 w-10 rounded-full bg-ink-50 flex items-center justify-center shrink-0">
                  <svg className="h-5 w-5 text-ink-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
                </div>
                <div>
                  <p className="text-sm font-medium text-ink-900">{copy("Continue as guest")}</p>
                  <p className="text-xs text-ink-500">{copy("Just enter your details below")}</p>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* Guest details form (shown after choice or if signed in) */}
        {authChoice !== 'none' && (
          <div className="rounded-3xl border border-ink-200 p-6">
            <h3 className="font-semibold text-ink-900 mb-3">{copy("Your details")}</h3>
            <div className="space-y-3">
              <div>
                <label htmlFor="booking-name" className="block text-xs font-medium text-ink-500 mb-1">{copy("Full name")}</label>
                <input
                  id="booking-name" autoComplete="name"
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="John Doe"
                  className="input"
                  required
                />
              </div>
              <div>
                <label htmlFor="booking-email" className="block text-xs font-medium text-ink-500 mb-1">{copy("Email")}</label>
                <input
                  id="booking-email" autoComplete="email"
                  type="email"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-500 mb-1">{copy("Phone number / WhatsApp")} <span className="text-ink-400 font-normal">{authChoice === "guest" ? "*" : copy("(optional)")}</span></label>
                <PhoneInput
                  value={guestPhone}
                  onChange={setGuestPhone}
                  placeholder="712 345 678"
                />
                {guestPhone && !isValidGuestPhone && (
                  <p className="text-xs text-red-500 mt-1">{copy("Enter a valid phone number")}</p>
                )}
                <p className="text-xs text-ink-400 mt-1">{copy("Helps us send booking updates via WhatsApp in addition to email.")}</p>
              </div>
            </div>
            {authChoice === 'guest' && (
              <p className="text-xs text-ink-400 mt-3">
                We&apos;ll send your booking confirmation via email and WhatsApp.{' '}
                <button type="button" onClick={handleSignIn} className="text-brand-600 hover:underline font-medium">
                  {copy("Sign in instead")}
                </button>
              </p>
            )}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Book button — only show after auth choice */}
        {authChoice !== 'none' && (
          <button
            onClick={handleCreateBooking}
            disabled={isProcessing || !guestName.trim() || !guestEmail.includes('@') || (authChoice === 'guest' && !isValidGuestPhone)}
            className="btn-primary w-full text-base py-4"
          >
            {copy(isProcessing ? 'Processing...' : property.instantBookEnabled ? 'Proceed to Pay' : 'Send Booking Request')}
          </button>
        )}

        <p className="text-center text-xs text-ink-400">
          By booking, you agree to ndotoni Stays&apos;{' '}
          <Link href="/terms" target="_blank" className="text-brand-600 hover:underline">Terms of Service</Link>
          {' '}and the host&apos;s cancellation policy ({property.cancellationPolicy?.toLowerCase() || 'flexible'}).
        </p>
      </div>

      {/* Auth Modal */}
      <AuthModal isOpen={showAuthModal} onClose={() => { setShowAuthModal(false); handleAuthSuccess(); }} />
    </div>
  );
}
