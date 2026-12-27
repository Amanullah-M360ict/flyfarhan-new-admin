/* oxlint-disable shadcn/no-raw-colors -- Original flight booking document palette. */
'use client';

import { motion } from 'motion/react';
import { CheckCircle, AlertCircle, Clock, User } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import type { AgencyInfo, Tracking } from '@/features/flight-booking/api';
import Link from 'next/link';
import Image from 'next/image';

interface FlightTrackingProps {
  trackings: Tracking[];
  agency_info: AgencyInfo;
  trackingFor?: string;
}

export default function FlightTracking({
  trackings,
  agency_info,
  trackingFor
}: FlightTrackingProps) {
  const sortedTrackings = [...trackings].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  return (
    <div>
      <div className='mb-2 bg-white dark:bg-card text-gray-900 dark:text-card-foreground p-4'>
        <div className='flex items-center gap-2'>
          <h1>{trackingFor === 'b2c' ? 'User Info:' : 'Agency Info:'}</h1>
          <Link
            href={
              trackingFor === 'b2c'
                ? `/dashboard/users?q=${agency_info?.name}`
                : `/dashboard/agency/${agency_info?.id}`
            }
            className='text-blue-600 dark:text-primary'
          >
            {agency_info?.name}
          </Link>
          {agency_info?.phone ? (
            <>
              <a
                href={'https://wa.me/' + agency_info.phone.replace(/\D/g, '')}
                target='_blank'
                rel='noreferrer'
                aria-label='Chat on WhatsApp'
                className='flex items-center justify-center'
              >
                <Image src='/whatsapp.png' alt='WhatsApp' width={30} height={30} />
              </a>

              <Link
                href={`tel:${agency_info?.phone}`}
                className='text-green-600 dark:text-emerald-300 underline'
              >
                {agency_info?.phone}
              </Link>
            </>
          ) : (
            'N/A'
          )}
        </div>
      </div>

      <div className='rounded-lg border border-gray-100 dark:border-border bg-white dark:bg-card text-gray-900 dark:text-card-foreground p-4 shadow-sm'>
        <h3 className='mb-3 text-sm font-medium text-gray-700 dark:text-foreground'>
          Booking Timeline
        </h3>

        <div className='relative'>
          {/* Vertical line */}
          <div className='absolute left-2 top-0 h-full w-[2px] bg-gradient-to-b from-blue-400 dark:from-primary via-purple-400 dark:via-primary/60 to-pink-400 dark:to-primary/30'></div>

          {sortedTrackings.map((event, index) => {
            // Determine icon and colors based on message
            let Icon = Clock;
            let iconColor = 'text-blue-500 dark:text-primary';
            let bgColor = 'bg-blue-50 dark:bg-primary/10';
            let borderColor = 'border-blue-200 dark:border-primary/30';

            if ((event.message || '').includes('canceled')) {
              Icon = AlertCircle;
              iconColor = 'text-red-500 dark:text-red-300';
              bgColor = 'bg-red-50 dark:bg-red-950/40';
              borderColor = 'border-red-200 dark:border-red-800/70';
            } else if ((event.message || '').includes('created')) {
              Icon = CheckCircle;
              iconColor = 'text-green-500 dark:text-emerald-300';
              bgColor = 'bg-green-50 dark:bg-emerald-950/40';
              borderColor = 'border-green-200 dark:border-emerald-800/70';
            }

            // Format date
            const date = parseISO(event.created_at.replace(' ', 'T'));
            const formattedDate = format(date, 'MMM d');
            const formattedTime = format(date, 'h:mm a');

            return (
              <motion.div
                key={index}
                className='relative mb-2 pl-8'
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                {/* Timeline dot */}
                <div
                  className={`absolute left-0 top-2 z-10 flex h-4 w-4 items-center justify-center rounded-full ${bgColor} border ${borderColor}`}
                >
                  <Icon className={`h-2.5 w-2.5 ${iconColor}`} />
                </div>

                {/* Content */}
                <div className={`rounded-md border ${borderColor} ${bgColor} p-2`}>
                  <div className='flex items-center justify-between text-xs'>
                    <span className='font-medium'>{event.message}</span>
                    <div className='flex items-center gap-1 text-gray-500 dark:text-muted-foreground'>
                      <Clock className='h-3 w-3' />
                      <span>
                        {formattedDate}, {formattedTime}
                      </span>
                    </div>
                  </div>

                  <div className='mt-1 flex items-center justify-between text-xs text-gray-500 dark:text-muted-foreground'>
                    <div className='flex items-center gap-1'>
                      <User className='h-3 w-3' />
                      <span>{event.action_taker_name}</span>
                    </div>
                    <span className='rounded-full bg-gray-100 dark:bg-muted px-1.5 py-0.5 text-[10px] font-medium'>
                      {event.action_taker_type}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
