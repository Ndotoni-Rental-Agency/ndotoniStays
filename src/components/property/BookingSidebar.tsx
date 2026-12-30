"use client";

import { useStayCopy } from "@/hooks/useStayCopy";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { WhatsAppIcon } from '@/components/refer/WhatsAppIcon';
import { BoltIcon } from "@heroicons/react/24/solid";
import { formatPrice, calculateNights, findAvailableRanges } from "@/lib/utils";
import { inShillings } from '@/lib/dailyRates';
import { useRates } from '@/contexts/RatesContext';
import { GuestPrice, ListedPrice } from '@/components/property/GuestPrice';
import { GraphQLClient } from "@/lib/graphql-client";
import { calculateBookingPrice, getBlockedDates, checkAvailability } from "@/graphql/queries";
import { useAuth } from "@/contexts/AuthContext";
import StayDateRangePicker from "@/components/home/StayDateRangePicker";

import { ShortTermProperty } from '@/API';

interface Props {
  property: ShortTermProperty;
  initialCheckIn: string;
  initialCheckOut: string;
}

interface PriceBreakdown {
  nightlyRate: number;
  numberOfNights: number;
  subtotal: number;
  cleaningFee: number;
  serviceFee: number;
  total: number;
  currency: string;
  exchangeRate?: number | null;
  totalTZS?: number | null;
}

export function BookingSidebar({
  property,
  initialCheckIn,
  initialCheckOut,
}: Props) {
  const { copy, sw } = useStayCopy();
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const executeGql = isAuthenticated
    ? GraphQLClient.executeAuthenticated.bind(GraphQLClient)
    : GraphQLClient.executePublic.bind(GraphQLClient);
  const [checkIn, setCheckIn] = useState(initialCheckIn);
  const [checkOut, setCheckOut] = useState(initialCheckOut);
  const [guests, setGuests] = useState(1);
  const [listedPricing, setPricing] = useState<PriceBreakdown | null>(null);
  const rates = useRates();
  const pricing = listedPricing && inShillings(listedPricing, rates);
  const [loadingPrice, setLoadingPrice] = useState(false);
  const [bookingInProgress, setBookingInProgress] = useState(false);
  const [blockedDates, setBlockedDates] = useState<Set<string>>(new Set());
  const [unavailableMessage, setUnavailableMessage] = useState<string | null>(
    null
  );
  const [alternativeDates, setAlternativeDates] = useState<
    Array<{
      checkIn: string;
      checkOut: string;
    }>
  >([]);

  const nights = checkIn && checkOut ? calculateNights(checkIn, checkOut) : 0;
  const minStay = property.minimumStay || 1;

  // Get today's date for min date (local timezone)
  const today = new Date();
  const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  const minDate = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`;

  // Fetch blocked dates on mount
  useEffect(() => {
    async function fetchBlockedDates() {
      try {
        const now = new Date();
        const startDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
        const future = new Date(now.getFullYear(), now.getMonth() + 6, now.getDate());
        const endDate = `${future.getFullYear()}-${String(future.getMonth() + 1).padStart(2, '0')}-${String(future.getDate()).padStart(2, '0')}`;
        const data = await executeGql<{
          getBlockedDates: {
            blockedRanges: Array<{ startDate: string; endDate: string }>;
          };
        }>(getBlockedDates, {
          propertyId: property.propertyId,
          startDate,
          endDate,
        });
        const blocked = new Set<string>();
        for (const range of data.getBlockedDates?.blockedRanges || []) {
          // Expand each range into individual dates (parse as local)
          const [sy, sm, sd] = range.startDate.split('-').map(Number);
          const [ey, em, ed] = range.endDate.split('-').map(Number);
          const current = new Date(sy, sm - 1, sd);
          const end = new Date(ey, em - 1, ed);
          while (current <= end) {
            blocked.add(`${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, '0')}-${String(current.getDate()).padStart(2, '0')}`);
            current.setDate(current.getDate() + 1);
          }
        }
        setBlockedDates(blocked);

        // Check if the initial dates from search params overlap with blocked dates
        if (initialCheckIn && initialCheckOut) {
          const [sy, sm, sd] = initialCheckIn.split("-").map(Number);
          const [ey, em, ed] = initialCheckOut.split("-").map(Number);
          const start = new Date(sy, sm - 1, sd);
          const end = new Date(ey, em - 1, ed);
          const cursor = new Date(start);
          let hasConflict = false;
          while (cursor <= end && !hasConflict) {
            const y = cursor.getFullYear();
            const m = String(cursor.getMonth() + 1).padStart(2, "0");
            const d = String(cursor.getDate()).padStart(2, "0");
            if (blocked.has(`${y}-${m}-${d}`)) hasConflict = true;
            cursor.setDate(cursor.getDate() + 1);
          }
          if (hasConflict) {
            const requestedNights = calculateNights(
              initialCheckIn,
              initialCheckOut
            );

            // Respect property minimum stay
            const nightsToFind = Math.max(
              requestedNights,
              property.minimumStay || 1
            );

            const alternatives = findAvailableRanges(
              blocked,
              nightsToFind,
              initialCheckIn,
              3
            );

            if (alternatives.length > 0) {
              setCheckIn(alternatives[0].checkIn);
              setCheckOut(alternatives[0].checkOut);

              setAlternativeDates(alternatives);

              setUnavailableMessage(
                `Your selected dates aren't available. We've automatically selected the next available stay.`
              );
            } else {
              setUnavailableMessage(
                `Your selected dates are unavailable. We've automatically selected the closest available ${nightsToFind}-night stay.`
              );
            }
          }
        }
      } catch (e) {
        console.log("error when getting blocked dates", e);
        // Non-critical — don't block the UI
      }
    }
    fetchBlockedDates();
  }, [property.propertyId]);

  // Fetch price when dates/guests change
  useEffect(() => {
    if (checkIn && checkOut && nights >= minStay) {
      fetchPrice();
    } else {
      setPricing(null);
    }
  }, [checkIn, checkOut, guests]);

  async function fetchPrice() {
    setLoadingPrice(true);
    try {
      const data = await executeGql<{ calculateBookingPrice: PriceBreakdown }>(
        calculateBookingPrice,
        {
          propertyId: property.propertyId,
          checkInDate: checkIn,
          checkOutDate: checkOut,
          numberOfGuests: guests,
        }
      );
      setPricing(data.calculateBookingPrice);
    } catch (err) {
      console.error("Price calculation error:", err);
      // Fallback to simple calculation
      const fallback: PriceBreakdown = {
        nightlyRate: property.nightlyRate,
        numberOfNights: nights,
        subtotal: property.nightlyRate * nights,
        cleaningFee: property.cleaningFee || 0,
        serviceFee: 0,
        total: property.nightlyRate * nights + (property.cleaningFee || 0),
        currency: property.currency,
      };
      setPricing(fallback);
    } finally {
      setLoadingPrice(false);
    }
  }

  const [availabilityError, setAvailabilityError] = useState<string | null>(null);

  async function handleBook() {
    if (!checkIn || !checkOut) return;

    setBookingInProgress(true);
    setAvailabilityError(null);

    try {
      // Check real availability (including booked dates) before navigating
      const data = await executeGql<{
        checkAvailability: { available: boolean; unavailableDates: string[] };
      }>(checkAvailability, {
        propertyId: property.propertyId,
        checkInDate: checkIn,
        checkOutDate: checkOut,
      });

      if (!data.checkAvailability?.available) {
        const dates = data.checkAvailability?.unavailableDates || [];
        setAvailabilityError(
          `Some dates are no longer available${dates.length > 0 ? ` (${dates.slice(0, 3).join(', ')}${dates.length > 3 ? '...' : ''})` : ''}. Please pick different dates.`
        );
        setBookingInProgress(false);
        return;
      }
    } catch {
      // If check fails, let them proceed — backend will catch it
    }

    // Navigate to booking page
    const params = new URLSearchParams({
      checkIn,
      checkOut,
      guests: guests.toString(),
    });
    router.push(`/booking/${property.propertyId}?${params.toString()}`);
  }

  return (
    <div className="sticky top-24">
      <div className="rounded-2xl border border-ink-200 shadow-lg p-6">
        {/* Price header */}
        <div className="flex flex-wrap items-baseline gap-x-1 mb-6">
          <span className="text-2xl font-bold text-ink-900">
            <GuestPrice amount={property.nightlyRate} currency={property.currency} />
          </span>
          <span className="text-ink-500 text-sm">/ {copy("night")}</span>
          <ListedPrice amount={property.nightlyRate} currency={property.currency} className="basis-full text-sm text-ink-500" />
        </div>

        {/* Date & guest inputs */}
        <div className="space-y-3">
          <StayDateRangePicker
            className="w-full"
            checkIn={checkIn}
            checkOut={checkOut}
            min={minDate}
            blockedDates={blockedDates}
            minimumNights={minStay}
            onChange={(start, end) => { setCheckIn(start); setCheckOut(end); }}
          />

          {unavailableMessage && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2">
              <p className="text-xs text-amber-700 flex-1">{unavailableMessage}</p>
              <button
                onClick={() => setUnavailableMessage(null)}
                className="text-amber-400 hover:text-amber-600 text-sm leading-none"
                aria-label="Dismiss"
              >
                ×
              </button>
            </div>
          )}

          <div>
            <label className="text-xs font-medium text-ink-500 block mb-1">
              {copy("Guests")}
            </label>
            <select
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value))}
              className="input text-sm py-2.5"
            >
              {Array.from(
                { length: property.maxGuests || 10 },
                (_, i) => i + 1
              ).map((n) => (
                <option key={n} value={n}>
                  {n} {copy(n === 1 ? "guest" : "guests")}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Minimum stay warning */}
        {nights > 0 && nights < minStay && (
          <p className="mt-3 text-sm text-amber-600 bg-amber-50 px-3 py-2 rounded-lg">
            {copy("Minimum stay:")} {minStay} {copy(minStay === 1 ? "night" : "nights")}
          </p>
        )}

        {/* Price breakdown */}
        {pricing && (
          <div className="mt-5 space-y-2 text-sm">
            <div className="flex justify-between text-ink-600">
              <span>
                {formatPrice(pricing.nightlyRate, pricing.currency)} ×{" "}
                {pricing.numberOfNights} {copy("nights")}
              </span>
              <span>{formatPrice(pricing.subtotal, pricing.currency)}</span>
            </div>
            {pricing.cleaningFee > 0 && (
              <div className="flex justify-between text-ink-600">
                <span>{copy("Cleaning fee")}</span>
                <span>
                  {formatPrice(pricing.cleaningFee, pricing.currency)}
                </span>
              </div>
            )}
            {pricing.serviceFee > 0 && (
              <div className="flex justify-between text-ink-600">
                <span>{copy("Service fee")}</span>
                <span>{formatPrice(pricing.serviceFee, pricing.currency)}</span>
              </div>
            )}
            <div className="flex justify-between font-semibold text-ink-900 pt-2 border-t border-ink-100">
              <span>{copy("Total")}</span>
              <span>{formatPrice(pricing.total, pricing.currency)}</span>
            </div>
            {listedPricing && <div className="text-right"><ListedPrice amount={listedPricing.total} currency={listedPricing.currency} /></div>}
          </div>
        )}

        {/* Availability error */}
        {availabilityError && (
          <div className="mt-3 rounded-xl bg-red-50 border border-red-200 p-3">
            <p className="text-sm text-red-700">{availabilityError}</p>
          </div>
        )}

        {/* Book button */}
        <button
          onClick={handleBook}
          disabled={
            !checkIn || !checkOut || nights < minStay || bookingInProgress
          }
          className="btn-primary w-full mt-6 gap-2"
        >
          {property.instantBookEnabled && <BoltIcon className="h-4 w-4" />}
          {copy(property.instantBookEnabled ? "Reserve & Pay" : "Request to Book")}
        </button>

        <a
          href={`/enquire/${encodeURIComponent(property.propertyId)}?${new URLSearchParams({
            lang: sw ? 'sw' : 'en',
            ...(checkIn && checkOut && { checkIn, checkOut, guests: String(guests) }),
          })}`}
          target="_blank" rel="noopener noreferrer"
          className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-brand-600 px-4 text-sm font-semibold text-brand-700 hover:bg-brand-50"
        >
          <WhatsAppIcon className="h-5 w-5" />
          {sw ? 'Uliza kuhusu stay hii · WhatsApp' : 'Enquire about this stay · WhatsApp'}
        </a>

        {/* Reassurance */}
        <p className="mt-3 text-center text-xs text-ink-400">
          {copy("You won't be charged yet")}
        </p>
      </div>
    </div>
  );
}
