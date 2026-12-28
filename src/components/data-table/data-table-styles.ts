// Subtle cell separators shared by API lists and TanStack tables.
export const dataTableBorderClassName =
  '[&_th:not(:last-child)]:border-r [&_td:not(:last-child)]:border-r [&_th]:border-border/70 [&_td]:border-border/70 [&_tr]:border-border/70';

// Match the old admin's 12px text, 28px header and compact cell padding.
export const dataTableDensityClassName =
  'text-xs [&_th]:h-7 [&_th]:px-2 [&_th]:py-1 [&_th]:text-xs [&_th]:font-semibold [&_th]:bg-primary/10 [&_th]:text-foreground [&_th]:border-primary/15 [&_td]:px-2 [&_td]:py-1 [&_td]:text-xs [&>tbody>tr:nth-child(even)]:bg-muted/30';
export const dataTableFilterClassName =
  'text-xs [&_label]:text-xs [&_input]:h-7 [&_input]:text-xs [&_button]:h-7 [&_button]:px-2 [&_button]:text-xs [&_button_svg]:size-3.5';
