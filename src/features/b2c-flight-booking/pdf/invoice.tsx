'use client';
import { Document, Page, Text, View, StyleSheet, pdf } from '@react-pdf/renderer';
import type { TB2CInvoice } from '../api/types';
import { overdraftDate, overdraftMoney } from '@/features/agency-overdraft/utils';
const styles = StyleSheet.create({
  page: { padding: 36, fontFamily: 'Helvetica', fontSize: 10, color: '#172b42' },
  title: { fontSize: 20, marginBottom: 8, color: '#143d67' },
  box: { padding: 12, backgroundColor: '#f5f7fa', marginTop: 14 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, marginBottom: 8 }
});
export async function createInvoicePdf(invoice: TB2CInvoice) {
  return pdf(
    <Document title={invoice.invoice_number}>
      <Page size='A4' style={styles.page}>
        <Text style={styles.title}>Fly Farhan</Text>
        <Text>Invoice {invoice.invoice_number}</Text>
        <Text>{overdraftDate(invoice.created_at)}</Text>
        <Text>{invoice.description}</Text>
        <View style={styles.box}>
          {Object.entries({
            Total: invoice.total_amount,
            Paid: invoice.amount_paid,
            Refunded: invoice.amount_refunded ?? invoice.refund_amount,
            Due: invoice.due
          }).map(([label, value]) => (
            <View key={label} style={styles.row}>
              <Text>{label}</Text>
              <Text>{overdraftMoney(value)}</Text>
            </View>
          ))}
        </View>
        {invoice.payments?.map((p) => (
          <View key={p.id} style={styles.box} wrap={false}>
            <Text>
              {overdraftDate(p.date)} | {p.type} | {overdraftMoney(p.amount)}
            </Text>
            <Text>
              {p.details} | {p.ref}
            </Text>
          </View>
        ))}
      </Page>
    </Document>
  ).toBlob();
}
