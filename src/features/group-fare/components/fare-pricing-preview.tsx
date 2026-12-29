import { tripName } from '../booking-format';
const amount = (value: string | undefined) => {
  const number = Number(value);
  return Number.isFinite(number)
    ? number.toLocaleString('en-BD', { maximumFractionDigits: 2 })
    : '-';
};
export function FarePricingPreview({ flight }: { flight: Record<string, string> }) {
  const rows = [
    { label: 'Adult', vendor: 'adult_vendor_cost', b2b: 'b2b_price', b2c: 'b2c_price' },
    { label: 'Child', vendor: 'child_vendor_cost', b2b: 'child_b2b_price', b2c: 'child_b2c_price' },
    {
      label: 'Infant',
      vendor: 'infant_vendor_cost',
      b2b: 'infant_b2b_price',
      b2c: 'infant_b2c_price'
    }
  ];
  return (
    <section
      aria-label='Fare pricing overview'
      className='overflow-hidden rounded-lg border border-border/70 bg-background'
    >
      <div className='flex flex-wrap items-center justify-between gap-2 border-b border-border/60 px-3 py-2.5'>
        <h2 className='text-[13px] font-semibold'>Fare overview</h2>
        <span className='text-xs text-muted-foreground'>{tripName(flight.type)}</span>
      </div>
      <div className='overflow-x-auto'>
        <table aria-label='Per passenger prices in BDT' className='w-full text-xs'>
          <thead className='bg-primary/10'>
            <tr>
              {['Passenger', 'Vendor', 'B2B', 'B2C'].map((label, index) => (
                <th
                  key={label}
                  scope='col'
                  className={
                    index === 0
                      ? 'px-3 py-2 text-left font-medium'
                      : 'px-3 py-2 text-right font-medium'
                  }
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className='border-b border-border/50 last:border-0'>
                <th scope='row' className='px-3 py-2.5 text-left font-normal'>
                  {row.label}
                </th>
                {[row.vendor, row.b2b, row.b2c].map((key) => (
                  <td key={key} className='px-3 py-2.5 text-right tabular-nums'>
                    {amount(flight[key])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className='flex flex-wrap items-center justify-between gap-2 bg-primary/5 px-3 py-2 text-xs'>
        <span>
          Seats <strong className='font-medium'>{flight.total_seats || '0'}</strong>
          <span className='mx-2 text-muted-foreground'>/</span>Reserved{' '}
          <strong className='font-medium'>{flight.reserved_seats || '0'}</strong>
        </span>
        <span className='text-muted-foreground'>Per passenger ? BDT</span>
      </div>
    </section>
  );
}
