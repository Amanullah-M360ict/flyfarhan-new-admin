'use client';

import { useState } from 'react';
import PageContainer from '@/components/layout/page-container';
import { LoadingButton } from '@/components/ui/loading-button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { useNotifications } from '../hooks/use-notifications';
import { NotificationList } from './notification-list';

export default function NotificationsPage() {
  const state = useNotifications();
  const [tab, setTab] = useState('all');
  const [type, setType] = useState('all');
  const items = state.notifications.filter(
    (item) =>
      (type === 'all' || item.ref_type === type) &&
      (tab === 'all' || (tab === 'unread' ? !item.read : item.read))
  );
  return (
    <PageContainer
      pageTitle='Notifications'
      pageDescription='View and manage all your Farhan admin notifications.'
      pageHeaderAction={
        state.unreadCount > 0 ? (
          <LoadingButton
            variant='outline'
            size='sm'
            loading={state.markAllRead.isPending}
            disabled={state.markRead.isPending}
            onClick={() => state.markAllRead.mutate()}
          >
            Mark all as read
          </LoadingButton>
        ) : undefined
      }
    >
      <Tabs value={tab} onValueChange={(value) => setTab(String(value))}>
        <div className='flex flex-wrap items-center justify-between gap-2'>
          <TabsList>
            <TabsTrigger value='all'>All ({state.total})</TabsTrigger>
            <TabsTrigger value='unread'>Unread ({state.unreadCount})</TabsTrigger>
            <TabsTrigger value='read'>
              Read ({Math.max(0, state.total - state.unreadCount)})
            </TabsTrigger>
          </TabsList>
          <Select value={type} onValueChange={(value) => setType(value || 'all')}>
            <SelectTrigger aria-label='Notification type'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>All activities</SelectItem>
              <SelectItem value='B2B_FLIGHT_BOOKING'>B2B flight bookings</SelectItem>
              <SelectItem value='B2C_FLIGHT_BOOKING'>B2C flight bookings</SelectItem>
              <SelectItem value='B2C_VISA_APPLICATION'>B2C visa applications</SelectItem>
              <SelectItem value='B2B_STATUS_CHANGE'>B2B status changes</SelectItem>
              <SelectItem value='B2B_OVERDRAFT_REQUEST'>Overdraft requests</SelectItem>
              <SelectItem value='B2B_DEPOSIT_REQUEST'>Deposit requests</SelectItem>
              <SelectItem value='B2B_GROUP_BOOKING'>Group bookings</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {['all', 'unread', 'read'].map((value) => (
          <TabsContent key={value} value={value} className='mt-4'>
            {tab === value && <NotificationList items={items} state={state} />}
          </TabsContent>
        ))}
      </Tabs>
    </PageContainer>
  );
}
