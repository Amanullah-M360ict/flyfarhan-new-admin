import type { AccountFormValues } from '../schema';
// The old API keeps account type and number immutable after creation.
export function buildAccountFormData(value: AccountFormValues, editing: boolean) {
  const body = new FormData();
  body.set('is_active', String(value.is_active));
  body.set('account_name', value.account_name.trim());
  body.set('branch_name', value.branch_name.trim());
  if (!editing) {
    body.set('type', value.type);
    if (value.type !== 'CASH') body.set('account_number', value.account_number.trim());
  }
  if (value.type === 'BANK') {
    body.set('bank_name', value.bank_name.trim());
    body.set('routing_number', value.routing_number.trim());
  }
  if (value.logo[0]) body.set('logo', value.logo[0]);
  if (value.type === 'MFS' && value.qr_code[0]) body.set('qr_code', value.qr_code[0]);
  return body;
}
