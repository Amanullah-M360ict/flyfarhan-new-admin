import type { Rule, RuleKind, MutationInput } from '../api/types';
import type { EditorField } from './editor-config';
import { rateFields, statusField, typeOptions, modeOptions, boolField } from './editor-config';
import { codes, numeric, rowId, text } from '../utils';
import { mutationSchema } from '../schema';
const airlineField: EditorField = { key: 'airline', label: 'Airline', kind: 'codes', single: true };
export const ruleLabels: Record<RuleKind, string> = {
  airlines: 'Airline commission',
  routes: 'Route commission',
  blocks: 'Issue / booking blocks',
  preferences: 'Airline filters',
  tax: 'Tax fares'
};
export function ruleFields(kind: RuleKind, row?: Rule): EditorField[] {
  let fields: EditorField[] = [];
  if (kind === 'airlines')
    fields = [
      { key: 'airlines', label: 'Airlines', kind: 'codes', required: true, single: !!row },
      ...rateFields,
      ...(row ? [statusField] : [])
    ];
  if (kind === 'routes')
    fields = [
      ...['departure', 'arrival'].map((key) => ({
        key,
        label: key === 'departure' ? 'Departure airports' : 'Arrival airports',
        kind: 'codes' as const,
        lookup: 'airports' as const,
        required: true,
        single: !!row
      })),
      airlineField,
      { key: 'commission', label: 'Commission', kind: 'number', initial: '0', required: true },
      { key: 'com_type', label: 'Type', kind: 'select', options: typeOptions, initial: 'PER' },
      { key: 'com_mode', label: 'Mode', kind: 'select', options: modeOptions, initial: 'INCREASE' },
      boolField('one_way', 'One way', 'true'),
      boolField('round_trip', 'Round trip'),
      ...(row ? [statusField] : [])
    ];
  if (kind === 'blocks')
    fields = [
      { key: 'airline', label: 'Airlines', kind: 'codes', required: true, single: !!row },
      boolField('issue_block', 'Block issue'),
      boolField('booking_block', 'Block booking'),
      statusField
    ];
  if (kind === 'preferences')
    fields = [
      {
        key: 'airlines_code',
        label: 'Airlines',
        kind: row ? undefined : 'codes',
        required: true,
        disabled: !!row
      },
      {
        key: 'preference_type',
        label: 'Preference',
        kind: 'select',
        options: [
          { value: 'PREFERRED', label: 'Preferred' },
          { value: 'BLOCKED', label: 'Blocked' }
        ],
        initial: 'PREFERRED'
      },
      ...['domestic', 'from_dac', 'to_dac', 'soto'].map((key) =>
        boolField(key, key.replaceAll('_', ' ').toUpperCase())
      ),
      ...(row ? [statusField] : [])
    ];
  if (kind === 'tax')
    fields = [
      { key: 'airline_codes', label: 'Airlines', kind: 'codes', required: true },
      { key: 'tax_codes', label: 'Tax codes (comma separated)', required: true },
      {
        key: 'route_types',
        label: 'Routes',
        kind: 'choices',
        options: ['DOMESTIC', 'FROM_DAC', 'TO_DAC', 'SOTO'].map((value) => ({
          value,
          label: (
            {
              DOMESTIC: 'Domestic',
              FROM_DAC: 'From DAC',
              TO_DAC: 'To DAC',
              SOTO: 'SOTO'
            } as Record<string, string>
          )[value]
        })),
        initial: 'DOMESTIC,FROM_DAC,TO_DAC,SOTO',
        required: true
      },
      { key: 'markup', label: 'Markup', kind: 'number', initial: '0', required: true },
      {
        key: 'markup_type',
        label: 'Markup type',
        kind: 'select',
        options: typeOptions,
        initial: 'PER'
      },
      { key: 'commission', label: 'Commission', kind: 'number', initial: '0', required: true },
      {
        key: 'commission_type',
        label: 'Commission type',
        kind: 'select',
        options: typeOptions,
        initial: 'PER'
      },
      statusField
    ];
  return fields.map((field) => ({
    ...field,
    initial: row
      ? field.key === 'airlines'
        ? text(row.airline)
        : field.key === 'airline' && kind === 'blocks'
          ? text(row.airline_code)
          : row[field.key] === undefined
            ? field.initial
            : text(row[field.key])
      : field.initial
  }));
}
export function ruleMutation(
  kind: RuleKind,
  id: number,
  setId: number,
  values: Record<string, string>,
  row?: Rule
): MutationInput {
  const rates =
    kind === 'airlines'
      ? Object.fromEntries(
          rateFields.map((field) => [
            field.key,
            field.kind === 'number' ? numeric(values[field.key]) : values[field.key]
          ])
        )
      : {};
  const bool = (key: string) => values[key] === 'true';
  let path = kind + '/' + id,
    method: MutationInput['method'] = row ? 'PATCH' : 'POST',
    body: unknown;
  if (kind === 'airlines') {
    method = 'POST';
    body = row
      ? { update: [{ ...rates, id: rowId(row), airline: values.airlines, status: bool('status') }] }
      : { add: [{ ...rates, airlines: codes(values.airlines) }] };
  }
  if (kind === 'routes') {
    if (!row && (!Number.isSafeInteger(setId) || setId < 1))
      throw new Error('Open this API from a commission set before adding a route');
    const route = {
      departure: row ? values.departure : codes(values.departure),
      arrival: row ? values.arrival : codes(values.arrival),
      airline: values.airline || '',
      commission: numeric(values.commission),
      com_type: values.com_type,
      com_mode: values.com_mode,
      one_way: bool('one_way'),
      round_trip: bool('round_trip'),
      ...(row ? { status: bool('status') } : {})
    };
    path += '/' + (row ? rowId(row) : 'batch/' + setId);
    body = row ? route : { routes: route };
  }
  if (kind === 'blocks') {
    path = row ? 'blocks/' + rowId(row) : 'blocks';
    body = {
      airline: row ? values.airline : codes(values.airline),
      issue_block: bool('issue_block'),
      booking_block: bool('booking_block'),
      status: bool('status'),
      ...(!row ? { set_flight_api_id: id } : {})
    };
  }
  if (kind === 'preferences') {
    path = row ? 'preferences/' + rowId(row) : 'preferences';
    const entry = {
      preference_type: values.preference_type,
      domestic: bool('domestic'),
      from_dac: bool('from_dac'),
      to_dac: bool('to_dac'),
      soto: bool('soto')
    };
    body = row
      ? { ...entry, status: bool('status') }
      : {
          body: [
            {
              ...entry,
              airlines_code: codes(values.airlines_code).join(','),
              dynamic_fare_supplier_id: id
            }
          ]
        };
  }
  if (kind === 'tax') {
    if (row) path += '/' + rowId(row);
    body = {
      airline_codes: codes(values.airline_codes).join(','),
      tax_codes: codes(values.tax_codes).join(','),
      route_types: codes(values.route_types),
      markup: numeric(values.markup),
      commission: numeric(values.commission),
      markup_type: values.markup_type,
      commission_type: values.commission_type,
      status: bool('status')
    };
  }
  return {
    path,
    method,
    body: mutationSchema(path, method).parse(body),
    invalidate: [['commission-set', 'rules', kind + '/' + id]]
  };
}
export function deleteRule(kind: RuleKind, id: number, row: Rule): MutationInput {
  const key = rowId(row);
  return {
    path:
      kind === 'airlines'
        ? 'airlines/' + id
        : kind === 'routes'
          ? 'routes/' + id + '/' + key
          : kind === 'tax'
            ? 'tax/' + id + '/' + key
            : kind + '/' + key,
    method: kind === 'airlines' ? 'POST' : 'DELETE',
    body: kind === 'airlines' ? { remove: [key] } : undefined,
    invalidate: [['commission-set', 'rules', kind + '/' + id]]
  };
}
