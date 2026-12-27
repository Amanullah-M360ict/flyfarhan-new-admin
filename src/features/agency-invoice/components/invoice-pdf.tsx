'use client';

import {
  Document,
  Image as PdfImage,
  Page,
  StyleSheet,
  Text,
  View,
  pdf
} from '@react-pdf/renderer';
import type { TInvoiceDetails } from '../api/types';

const navy = '#063766';
const ink = '#172b42';
const muted = '#65758b';
const border = '#dbe3ec';

const styles = StyleSheet.create({
  page: {
    padding: 36,
    paddingBottom: 52,
    fontFamily: 'Helvetica',
    fontSize: 10,
    color: ink
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingBottom: 20,
    borderBottomWidth: 2,
    borderBottomColor: navy
  },
  logo: {
    width: 154,
    height: 35,
    objectFit: 'contain',
    objectPosition: 'left'
  },
  issuer: { fontSize: 11, color: navy, fontWeight: 'bold', marginTop: 6 },
  invoiceTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: navy,
    textAlign: 'right',
    letterSpacing: 1
  },
  invoiceNumber: {
    fontSize: 11,
    fontWeight: 'bold',
    marginTop: 5,
    textAlign: 'right'
  },
  date: { fontSize: 10, color: muted, marginTop: 4, textAlign: 'right' },
  parties: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 21,
    marginBottom: 23,
    gap: 20
  },
  billTo: { width: '55%' },
  details: {
    width: '45%',
    backgroundColor: '#f0f5f9',
    borderRadius: 4,
    padding: 7
  },
  eyebrow: {
    fontSize: 9,
    color: muted,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 7
  },
  agencyName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: navy,
    marginBottom: 5
  },
  contact: { fontSize: 10, lineHeight: 1.5, color: ink },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 4
  },
  metaLabel: { color: muted, fontSize: 9 },
  metaValue: {
    fontWeight: 'bold',
    textAlign: 'right',
    flexShrink: 1,
    fontSize: 10
  },
  status: {
    marginTop: 5,
    borderRadius: 3,
    paddingVertical: 3,
    paddingHorizontal: 6,
    alignSelf: 'flex-end',
    fontSize: 9,
    fontWeight: 'bold'
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: navy,
    color: '#ffffff',
    fontSize: 9,
    fontWeight: 'bold',
    paddingVertical: 4,
    paddingHorizontal: 8
  },
  itemRow: {
    flexDirection: 'row',
    paddingVertical: 13,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: border
  },
  itemDesc: { width: '72%', paddingRight: 10, lineHeight: 1.4 },
  itemAmount: { width: '28%', textAlign: 'right', fontWeight: 'bold' },
  totals: {
    width: '55%',
    alignSelf: 'flex-end',
    marginTop: 16,
    marginBottom: 22
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: border,
    gap: 8
  },
  totalLabel: { color: muted },
  balance: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: navy,
    color: '#fff',
    paddingVertical: 6,
    paddingHorizontal: 8,
    fontSize: 12,
    fontWeight: 'bold',
    gap: 8
  },
  sectionTitle: {
    color: navy,
    fontWeight: 'bold',
    fontSize: 12,
    marginBottom: 8
  },
  paymentRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: border,
    fontSize: 9,
    lineHeight: 1.4
  },
  paymentDate: { width: '19%', paddingRight: 5 },
  paymentType: { width: '13%', paddingRight: 5 },
  paymentDetails: { width: '45%', paddingRight: 8 },
  paymentAmount: { width: '23%', textAlign: 'right' },
  footer: {
    position: 'absolute',
    bottom: 24,
    left: 36,
    right: 36,
    borderTopWidth: 1,
    borderTopColor: border,
    paddingTop: 9,
    flexDirection: 'row',
    justifyContent: 'space-between',
    color: muted,
    fontSize: 9
  }
});

function money(value: string | number) {
  return `BDT ${Number(value).toLocaleString('en-BD', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

function invoiceDate(value?: string | null) {
  if (!value) return '—';
  const date = new Date(`${value.slice(0, 10)}T00:00:00Z`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC'
      });
}

export function InvoicePdf({ data, logo }: { data: TInvoiceDetails; logo: string }) {
  const agency = data.agency_info;
  const hasDue = Number(data.due) > 0;
  const status = !data.is_active
    ? 'INACTIVE'
    : hasDue
      ? 'BALANCE DUE'
      : Number(data.amount_paid) > Number(data.amount_refunded)
        ? 'PAID'
        : 'NO BALANCE DUE';

  return (
    <Document title={`Invoice ${data.invoice_number}`} author='Farhan Tours & Travels'>
      <Page size='A4' style={styles.page}>
        <View style={styles.header}>
          <View>
            <PdfImage src={logo} style={styles.logo} />
            <Text style={styles.issuer}>Farhan Tours &amp; Travels</Text>
          </View>
          <View>
            <Text style={styles.invoiceTitle}>INVOICE</Text>
            <Text style={styles.invoiceNumber}>{data.invoice_number}</Text>
            <Text style={styles.date}>Issued {invoiceDate(data.created_at)}</Text>
          </View>
        </View>

        <View style={styles.parties}>
          <View style={styles.billTo}>
            <Text style={styles.eyebrow}>BILL TO</Text>
            <Text style={styles.agencyName}>
              {agency?.agency_name || `Agency #${data.agency_id}`}
            </Text>
            {agency?.address && <Text style={styles.contact}>{agency.address}</Text>}
            {agency?.email && <Text style={styles.contact}>{agency.email}</Text>}
            {agency?.phone && <Text style={styles.contact}>{agency.phone}</Text>}
            <Text style={styles.contact}>Agency ID: {data.agency_id}</Text>
          </View>
          <View style={styles.details}>
            <Text style={styles.eyebrow}>INVOICE DETAILS</Text>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Reference</Text>
              <Text style={styles.metaValue}>
                {data.ref_type.replace(/_/g, ' ')} #{data.ref_id}
              </Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Due date</Text>
              <Text style={styles.metaValue}>{invoiceDate(data.due_clear_last_date)}</Text>
            </View>
            <Text
              style={[
                styles.status,
                {
                  color: hasDue ? '#9a3412' : '#166534',
                  backgroundColor: hasDue ? '#ffedd5' : '#dcfce7'
                }
              ]}
            >
              {status}
            </Text>
          </View>
        </View>

        <View style={styles.tableHeader}>
          <Text style={{ width: '72%', paddingRight: 8 }}>DESCRIPTION</Text>
          <Text style={styles.itemAmount}>AMOUNT</Text>
        </View>
        <View style={styles.itemRow} wrap={false}>
          <Text style={styles.itemDesc}>{data.description}</Text>
          <Text style={styles.itemAmount}>{money(data.total_amount)}</Text>
        </View>

        <View style={styles.totals} wrap={false}>
          {(
            [
              ['Invoice total', data.total_amount],
              ['Amount paid', data.amount_paid],
              ['Amount refunded', data.amount_refunded]
            ] as const
          ).map(([label, amount]) => (
            <View key={label} style={styles.totalRow}>
              <Text style={styles.totalLabel}>{label}</Text>
              <Text>{money(amount)}</Text>
            </View>
          ))}
          <View style={styles.balance}>
            <Text>Balance due</Text>
            <Text>{money(data.due)}</Text>
          </View>
        </View>

        {!!data.payments?.length && (
          <View>
            <View wrap={false}>
              <Text style={styles.sectionTitle}>Payment history</Text>
              <View style={styles.tableHeader}>
                <Text style={styles.paymentDate}>DATE</Text>
                <Text style={styles.paymentType}>TYPE</Text>
                <Text style={styles.paymentDetails}>DETAILS / REFERENCE</Text>
                <Text style={styles.paymentAmount}>AMOUNT</Text>
              </View>
            </View>
            {data.payments.map((payment) => (
              <View key={payment.id} style={styles.paymentRow} wrap={false}>
                <Text style={styles.paymentDate}>{invoiceDate(payment.date)}</Text>
                <Text style={styles.paymentType}>{payment.type.toUpperCase()}</Text>
                <View style={styles.paymentDetails}>
                  <Text>{payment.details}</Text>
                  {payment.ref && (
                    <Text style={{ color: muted, marginTop: 3 }}>Ref: {payment.ref}</Text>
                  )}
                </View>
                <Text style={styles.paymentAmount}>{money(payment.amount)}</Text>
              </View>
            ))}
          </View>
        )}

        <View style={styles.footer} fixed>
          <Text>Computer-generated invoice • Farhan Tours &amp; Travels</Text>
          <Text render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
}

export async function createInvoicePdf(data: TInvoiceDetails) {
  const logo = `${window.location.origin}/fly-farhan.png`;
  return pdf(<InvoicePdf data={data} logo={logo} />).toBlob();
}
