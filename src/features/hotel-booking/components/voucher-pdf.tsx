/* oxlint-disable jsx-a11y/alt-text -- React PDF Image has no HTML alt attribute. */
'use client';
import { Document, Page, Text, View, Image, StyleSheet, pdf } from '@react-pdf/renderer';
import type { IHotelBookingDetails } from '../api/types';
import { hotelDate, hotelMoney, hotelNights, hotelImage, travelerType } from '../utils';
const styles = StyleSheet.create({
  page: { padding: 30, paddingBottom: 45, fontFamily: 'Helvetica', fontSize: 9, color: '#172b42' },
  header: { backgroundColor: '#143d67', padding: 16, color: '#ffffff', marginBottom: 14 },
  title: { fontSize: 17, fontWeight: 'bold', marginBottom: 7 },
  heading: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#143d67',
    borderBottomWidth: 1,
    borderBottomColor: '#dce4ee',
    paddingBottom: 5,
    marginBottom: 7,
    marginTop: 12
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 10, marginBottom: 4 },
  muted: { color: '#65758b' },
  box: { backgroundColor: '#f5f7fa', padding: 9, marginBottom: 6 },
  image: { width: 100, height: 70, objectFit: 'cover' },
  footer: {
    position: 'absolute',
    bottom: 20,
    left: 30,
    right: 30,
    fontSize: 8,
    color: '#65758b',
    textAlign: 'center'
  }
});
function Line({ label, value }: { label: string; value?: string | number | null }) {
  return (
    <View style={styles.row}>
      <Text style={styles.muted}>{label}</Text>
      <Text>{value == null || value === '' ? '-' : String(value)}</Text>
    </View>
  );
}
function HotelVoucherPdf({ data, issuedAt }: { data: IHotelBookingDetails; issuedAt: string }) {
  const contact = data.hotel_data?.contact_details;
  return (
    <Document title={'Hotel voucher ' + data.booking_ref} author='Fly Farhan'>
      <Page size='A4' style={styles.page} wrap>
        <View style={styles.header}>
          <Text style={styles.title}>HOTEL ACCOMMODATION VOUCHER</Text>
          <Text>
            Booking reference {data.booking_ref} | Status {data.status}
          </Text>
          <Text>Issued {hotelDate(issuedAt)}</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          {data.hotel_data?.images?.main_image && (
            <Image src={hotelImage(data.hotel_data.images.main_image)} style={styles.image} />
          )}
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, fontWeight: 'bold', marginBottom: 5 }}>
              {data.hotel_name || data.hotel_data?.name || '-'}
            </Text>
            <Text>{contact?.address || '-'}</Text>
            <Text>Phone {contact?.phone || '-'}</Text>
            <Text>Email {contact?.email || '-'}</Text>
          </View>
        </View>
        <Text style={styles.heading}>BOOKING DETAILS</Text>
        <Line label='Check-in' value={hotelDate(data.checkin_date)} />
        <Line label='Check-out' value={hotelDate(data.checkout_date)} />
        <Line label='Nights' value={hotelNights(data.checkin_date, data.checkout_date)} />
        <Line label='Supplier' value={data.supplier} />
        <Line label='Agency' value={data.agency_name} />
        <Line label='Booking agent' value={data.created_by_name} />
        <Line label='Confirmation number' value={data.confirmation_no} />
        <Text style={styles.heading}>ROOM INFORMATION</Text>
        {data.rooms?.map((room, index) => (
          <View key={index} style={styles.box} wrap={false}>
            <Text style={{ fontWeight: 'bold', marginBottom: 5 }}>
              {room.room_type || 'Room ' + (index + 1)}
            </Text>
            <Text>
              Adults {room.no_of_adults ?? 0} | Children {room.no_of_children ?? 0} | Rooms{' '}
              {room.no_of_rooms ?? 0}
            </Text>
            <Text>{room.description || '-'}</Text>
          </View>
        ))}
        <Text style={styles.heading}>GUEST INFORMATION</Text>
        <View style={styles.box} wrap={false}>
          <Text style={{ fontWeight: 'bold', marginBottom: 4 }}>Booking holder</Text>
          <Text>
            {[data.holder?.title, data.holder?.name, data.holder?.surname]
              .filter(Boolean)
              .join(' ') || '-'}
          </Text>
          <Text>
            {data.holder?.email || '-'} | {data.holder?.phone_number || '-'}
          </Text>
          <Text>Nationality {data.holder?.client_nationality || '-'}</Text>
        </View>
        {data.travelers?.map((guest) => (
          <View key={guest.id} style={styles.box} wrap={false}>
            <Text>
              {[guest.title, guest.name, guest.surname].filter(Boolean).join(' ')} |{' '}
              {travelerType(guest.type)} | Room {guest.room ?? '-'}
            </Text>
          </View>
        ))}
        <View wrap={false}>
          <Text style={styles.heading}>PRICE SUMMARY</Text>
          <Line label='Room price' value={hotelMoney(data.sell_price?.price)} />
          <Line label='Tax' value={hotelMoney(data.sell_price?.tax)} />
          <Line label='Discount' value={hotelMoney(data.sell_price?.discount)} />
          <Line label='Total price' value={hotelMoney(data.sell_price?.total_price)} />
        </View>
        <Text style={styles.heading}>CANCELLATION POLICY</Text>
        <Text>
          {data.refundable ? 'Refundable booking' : 'Non-refundable booking'} |{' '}
          {data.free_cancellation ? 'Free cancellation available' : 'Cancellation fees apply'}
        </Text>
        <Line
          label='Free cancellation until'
          value={hotelDate(data.free_cancellation_last_date, true)}
        />
        {data.supplier_cancellation_data?.details?.map((rule, index) => (
          <View key={index} wrap={false}>
            <Line label={'After ' + hotelDate(rule.from_date, true)} value={hotelMoney(rule.fee)} />
          </View>
        ))}
        <Line
          label='No-show fee'
          value={hotelMoney(data.supplier_cancellation_data?.no_show_fee)}
        />
        <Text
          style={styles.footer}
          fixed
          render={({ pageNumber, totalPages }) =>
            'Fly Farhan | ' + data.booking_ref + ' | Page ' + pageNumber + ' of ' + totalPages
          }
        />
      </Page>
    </Document>
  );
}
export async function createHotelVoucher(data: IHotelBookingDetails) {
  return pdf(<HotelVoucherPdf data={data} issuedAt={new Date().toISOString()} />).toBlob();
}
