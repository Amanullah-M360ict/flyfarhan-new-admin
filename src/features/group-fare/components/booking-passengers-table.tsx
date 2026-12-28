import { ApiDataTable, type ApiDataColumn } from '@/components/data-table/api-data-table';
import type { TAllGroupFareBookingPax } from '../api/all-bookings-types';
import { groupDate } from '../booking-format';
const columns: ApiDataColumn<TAllGroupFareBookingPax>[] = [
  { accessorKey: 'reference', header: 'Ref' },
  { accessorKey: 'first_name', header: 'First name' },
  { accessorKey: 'last_name', header: 'Last name' },
  { accessorKey: 'gender', header: 'Gender' },
  { accessorKey: 'date_of_birth', header: 'DOB', cell: (pax) => groupDate(pax.date_of_birth) },
  { accessorKey: 'passport_number', header: 'Passport no.' },
  {
    accessorKey: 'passport_exp_date',
    header: 'Passport expiry',
    cell: (pax) => groupDate(pax.passport_exp_date)
  },
  { accessorKey: 'email', header: 'Email' },
  { accessorKey: 'phone', header: 'Phone' }
];
export function BookingPassengersTable({ passengers }: { passengers: TAllGroupFareBookingPax[] }) {
  return (
    <ApiDataTable
      columns={columns}
      data={passengers}
      caption='Booking passengers'
      emptyMessage='No passengers available.'
    />
  );
}
