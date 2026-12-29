export type EditorField = {
  key: string;
  label: string;
  kind?: 'number' | 'select' | 'codes' | 'choices';
  options?: { value: string; label: string }[];
  required?: boolean;
  initial?: string;
  lookup?: 'airlines' | 'airports';
  single?: boolean;
  disabled?: boolean;
};
export const typeOptions = [
  { value: 'PER', label: 'Percentage' },
  { value: 'FLAT', label: 'Flat' }
];
export const modeOptions = [
  { value: 'INCREASE', label: 'Increase' },
  { value: 'DECREASE', label: 'Decrease' }
];
export const activeOptions = [
  { value: 'true', label: 'Active' },
  { value: 'false', label: 'Inactive' }
];
export const statusField: EditorField = {
  key: 'status',
  label: 'Status',
  kind: 'select',
  options: activeOptions,
  initial: 'true'
};
export const rateFields: EditorField[] = [
  ...['domestic', 'from_dac', 'to_dac', 'soto'].map((key) => ({
    key: 'com_' + key,
    label: key.replaceAll('_', ' ').toUpperCase(),
    kind: 'number' as const,
    initial: '0',
    required: true
  })),
  {
    key: 'com_type',
    label: 'Commission type',
    kind: 'select',
    options: typeOptions,
    initial: 'PER'
  },
  {
    key: 'com_mode',
    label: 'Commission mode',
    kind: 'select',
    options: modeOptions,
    initial: 'INCREASE'
  }
];
export const boolField = (key: string, label: string, initial = 'false'): EditorField => ({
  key,
  label,
  kind: 'select',
  options: [
    { value: 'true', label: 'Yes' },
    { value: 'false', label: 'No' }
  ],
  initial
});
