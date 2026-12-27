import { apiClient } from '@/lib/api-client';
import { NOTIFICATION_PAGE_SIZE, type NotificationPage } from './types';

export function getNotifications(skip: number, signal?: AbortSignal) {
  const query = new URLSearchParams({ skip: String(skip), limit: String(NOTIFICATION_PAGE_SIZE) });
  return apiClient<NotificationPage>('/notifications?' + query, { signal, cache: 'no-store' });
}

export function markNotificationRead(id: number) {
  return apiClient<{ success: boolean }>('/notifications', {
    method: 'POST',
    body: JSON.stringify({ notification_id: id })
  });
}

export function markAllNotificationsRead() {
  return apiClient<{ success: boolean }>('/notifications/seen-all', { method: 'POST' });
}
