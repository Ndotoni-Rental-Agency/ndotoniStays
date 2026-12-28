'use client';

import { VerifiedStayBadge } from './VerifiedStayBadge';
import { useStayCopy } from '@/hooks/useStayCopy';

import Link from 'next/link';
import { StarIcon, MapPinIcon, UserGroupIcon, ClockIcon } from '@heroicons/react/24/solid';
import { ShieldCheckIcon, ChatBubbleLeftRightIcon } from '@heroicons/react/24/outline';
import { ShortTermProperty } from '@/API';
import { useChatNavigation } from '@/hooks/useChatNavigation';
import { useAuth } from '@/contexts/AuthContext';
import { locationLine } from '@/lib/location/format';
import { removeContactNumbers } from '@/lib/contact-details';
import { ShareStayButton } from '@/components/refer/ShareStayButton';

interface Props {
  property: ShortTermProperty & {verified?: boolean | null};
}

function capitalize(name: string): string {
  return name
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function PropertyInfo({ property }: Props) {
  const { copy, sw } = useStayCopy();
  const { navigateToChat } = useChatNavigation();
  const { user } = useAuth();
  const hostName = property.host
    ? capitalize(`${property.host.firstName} ${property.host.lastName}`)
    : 'Host';

  const description = removeContactNumbers(property.description || '');

  const isOwnProperty = user?.userId === property.hostId;

  return (
    <div className="space-y-8">
      {/* Title & meta */}
      <div>
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-2xl sm:text-3xl font-bold text-ink-900">
            {property.title}
          </h1>
          <ShareStayButton propertyId={property.propertyId} title={property.title} />
        </div>
        {property.verified === true && <div className="mt-3"><VerifiedStayBadge /></div>}
        <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-ink-500">
          <span className="flex items-center gap-1">
            <MapPinIcon className="h-4 w-4" />
            {locationLine({ street: property.address?.street, ward: property.address?.ward, district: property.district, region: property.region }, 'full')}
          </span>
          {property.maxGuests && (
            <span className="flex items-center gap-1">
              <UserGroupIcon className="h-4 w-4" />
              {copy("Up to")} {property.maxGuests} {copy("guests")}
            </span>
          )}
          {property.bedrooms && (
            <span className="text-ink-400">·</span>
          )}
          {property.bedrooms && (
            <span>{property.bedrooms} bed{property.bedrooms > 1 ? 's' : ''}</span>
          )}
          {property.bathrooms && (
            <span>{property.bathrooms} bath{property.bathrooms > 1 ? 's' : ''}</span>
          )}
          {property.kitchenCount != null && <span>{property.kitchenCount === 0 ? (sw ? 'Hakuna jiko' : 'No kitchen') : `${property.kitchenCount} ${sw ? (property.kitchenCount === 1 ? 'jiko' : 'majiko') : (property.kitchenCount === 1 ? 'kitchen' : 'kitchens')}${property.kitchenAccess === 'SHARED' ? (sw ? ' · la pamoja' : ' · shared') : property.kitchenAccess === 'PRIVATE' ? (sw ? ' · binafsi' : ' · private') : ''}`}</span>}
          {property.ratingSummary && property.ratingSummary.totalReviews > 0 && (
            <span className="flex items-center gap-1">
              <StarIcon className="h-4 w-4 text-amber-500" />
              {property.ratingSummary.averageRating.toFixed(1)} ({property.ratingSummary.totalReviews} {copy("reviews")})
            </span>
          )}
        </div>
      </div>

      {/* Hosted by */}
      <div className="flex items-center gap-3 p-4 bg-ink-50 rounded-xl">
        {property.host?.profileImage ? (
          <img
            src={property.host.profileImage}
            alt={hostName}
            className="h-10 w-10 rounded-full object-cover"
          />
        ) : (
          <div className="h-10 w-10 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-semibold">
            {hostName.charAt(0)}
          </div>
        )}
        <div className="flex-1">
          <p className="text-sm font-medium text-ink-900">{copy("Hosted by")} {hostName}</p>
          {property.instantBookEnabled && (
            <p className="text-xs text-brand-600 flex items-center gap-1">
              <ShieldCheckIcon className="h-3.5 w-3.5" />
              {copy("Instant booking available")}
            </p>
          )}
        </div>
        {!isOwnProperty && (
          <button
            onClick={() => navigateToChat({
              propertyId: property.propertyId,
              propertyTitle: property.title,
              landlordName: hostName,
            })}
            className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-brand-600 bg-brand-50 hover:bg-brand-100 rounded-lg transition-colors"
          >
            <ChatBubbleLeftRightIcon className="h-4 w-4" />
            {copy("Message")}
          </button>
        )}
      </div>

      {/* Description */}
      {description && (
        <div>
          <h2 className="text-lg font-semibold text-ink-900 mb-2">{copy("About this place")}</h2>
          <p className="text-ink-600 text-sm leading-relaxed whitespace-pre-line">
            {description}
          </p>
        </div>
      )}

      {/* Amenities */}
      {property.amenities && property.amenities.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-ink-900 mb-3">{copy("What's included")}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {property.amenities.map((amenity) => (
              <span
                key={amenity}
                className="flex items-center gap-2 text-sm text-ink-600 py-2 px-3 bg-ink-50 rounded-lg"
              >
                <span className="h-1.5 w-1.5 bg-brand-500 rounded-full" />
                {amenity}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Check-in/out & policies */}
      <div>
        <h2 className="text-lg font-semibold text-ink-900 mb-3">{copy("Things to know")}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl border border-ink-200 p-5">
          {property.checkInTime && (
            <div className="flex items-start gap-3">
              <ClockIcon className="h-5 w-5 text-ink-400 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-ink-900">{copy("Check-in")}: {property.checkInTime}</p>
                {property.checkOutTime && (
                  <p className="text-sm text-ink-500">{copy("Check-out")}: {property.checkOutTime}</p>
                )}
              </div>
            </div>
          )}
          <div className="flex items-start gap-3"><UserGroupIcon className="h-5 w-5 text-ink-400 mt-0.5" /><div><p className="text-sm font-medium text-ink-900">{copy("Guest limit")}</p><p className="text-sm text-ink-500">{property.maxGuests || 1} {copy("guests")}</p></div></div>
          {property.minimumStay && <div><p className="text-sm font-medium text-ink-900">{copy("Minimum stay")}</p><p className="text-sm text-ink-500">{property.minimumStay} {copy("nights")}</p></div>}
          {property.cancellationPolicy && (
            <div className="flex items-start gap-3">
              <ShieldCheckIcon className="h-5 w-5 text-ink-400 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-ink-900">{copy("Cancellation")}</p>
                <p className="text-sm text-ink-500 capitalize">{copy(property.cancellationPolicy.charAt(0) + property.cancellationPolicy.slice(1).toLowerCase())}</p>
                <Link href="/terms#cancellations" className="mt-1 inline-block text-xs font-medium text-brand-700 underline">{copy("Read cancellation terms")}</Link>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* House Rules */}
      {((property.houseRules?.length || 0) > 0 || property.allowsPets === false || property.allowsSmoking === false) && (
        <div>
          <h2 className="text-lg font-semibold text-ink-900 mb-3">{copy("House rules")}</h2>
          <ul className="space-y-1.5">
            {property.houseRules?.map((rule, i) => (
              <li key={i} className="text-sm text-ink-600 flex items-start gap-2">
                <span className="text-ink-400">•</span>
                {rule}
              </li>
            ))}
            {property.allowsPets === false && (
              <li className="text-sm text-ink-600 flex items-start gap-2">
                <span className="text-ink-400">•</span>
                {copy("No pets allowed")}
              </li>
            )}
            {property.allowsSmoking === false && (
              <li className="text-sm text-ink-600 flex items-start gap-2">
                <span className="text-ink-400">•</span>
                {copy("No smoking")}
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
