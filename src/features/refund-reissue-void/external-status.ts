import type { TRefundReissue } from './api/types';

export const airlineStatusLabels = {
  AIRLINE_SUBMITTED: 'Submitted to airline',
  AIRLINE_PENDING: 'Pending with airline',
  AIRLINE_REFUNDED: 'Airline refund received',
  AIRLINE_REJECTED: 'Rejected by airline'
} as const;

export type FlightExternalStatus = keyof typeof airlineStatusLabels;

export const airlineStatuses = Object.keys(airlineStatusLabels).filter(isFlightExternalStatus);

export function isFlightExternalStatus(value: string): value is FlightExternalStatus {
  return Object.prototype.hasOwnProperty.call(airlineStatusLabels, value);
}

export function airlineStatusLabel(status?: string | null) {
  if (!status) return 'Not recorded';
  return isFlightExternalStatus(status) ? airlineStatusLabels[status] : status;
}

export function supportsAirlineTracking(request: TRefundReissue) {
  return (
    (request.request_type === 'REFUND' || request.request_type === 'VOID') &&
    request.flight_booking_id !== null &&
    request.flight_booking_id > 0
  );
}
