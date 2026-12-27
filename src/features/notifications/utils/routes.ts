import type { Notification } from '../api/types';

export function notificationRoute(notification: Notification): string | undefined {
  const id = notification.ref_id;
  switch (notification.ref_type) {
    case 'B2B_FLIGHT_BOOKING':
      return id === null ? undefined : '/dashboard/flight-booking/' + id;
    case 'B2C_FLIGHT_BOOKING':
      return id === null ? undefined : '/dashboard/b2c-flight-booking/' + id;
    case 'B2C_VISA_APPLICATION':
      return id === null ? undefined : '/dashboard/visa-application-b2c/' + id;
    case 'B2B_STATUS_CHANGE':
      return id === null ? undefined : '/dashboard/refund-reissue-void?flightAPIID=' + id;
    case 'B2B_OVERDRAFT_REQUEST':
      return id === null ? undefined : '/dashboard/overdraft-requests?id=' + id;
    case 'B2B_DEPOSIT_REQUEST':
      return '/dashboard/deposit-request';
    case 'B2B_GROUP_BOOKING':
      return '/dashboard/group-fare-all-bookings';
    default:
      return undefined;
  }
}
