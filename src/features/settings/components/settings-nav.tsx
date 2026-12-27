'use client';

import { Icons } from '@/components/icons';
import { IconShieldLock } from '@tabler/icons-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { parseAsStringLiteral, useQueryState } from 'nuqs';
import { PROFILE_TABS } from '../api/types';

const profilePath = '/dashboard/settings/profile';

export const SETTINGS_SECTIONS = [
  { title: 'Profile', url: profilePath, tab: 'personal-info', icon: Icons.user },
  {
    title: 'Change password',
    url: profilePath + '?tabs=change-password',
    tab: 'change-password',
    icon: Icons.lock
  },
  { title: 'Sessions', url: profilePath + '?tabs=sessions', tab: 'sessions', icon: Icons.laptop },
  {
    title: 'OTP settings',
    url: profilePath + '?tabs=agency-otp',
    tab: 'agency-otp',
    icon: IconShieldLock
  },
  {
    title: 'Appearance',
    url: '/dashboard/settings/appearance',
    tab: undefined,
    icon: Icons.palette
  }
] as const;

/** Vertical settings navigation on desktop, scrollable navigation on smaller screens. */
export function SettingsNav() {
  const pathname = usePathname();
  const [tab, setTab] = useQueryState(
    'tabs',
    parseAsStringLiteral([...PROFILE_TABS])
      .withDefault('personal-info')
      .withOptions({ history: 'push', shallow: true })
  );

  return (
    <nav
      aria-label='Settings'
      className='no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:px-0'
    >
      {SETTINGS_SECTIONS.map(({ title, url, tab: sectionTab, icon: Icon }) => {
        const active = sectionTab
          ? pathname === profilePath && tab === sectionTab
          : pathname === url;
        return (
          <Link
            key={url}
            href={url}
            prefetch={false}
            aria-current={active ? 'page' : undefined}
            onClick={(event) => {
              if (
                !sectionTab ||
                pathname !== profilePath ||
                event.defaultPrevented ||
                event.button !== 0 ||
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
              )
                return;
              event.preventDefault();
              void setTab(sectionTab);
            }}
            className={cn(
              'flex h-9 shrink-0 items-center gap-2 rounded-lg px-3 text-sm whitespace-nowrap transition-colors',
              'focus-visible:ring-ring/50 outline-none focus-visible:ring-3',
              active
                ? 'bg-muted text-foreground font-medium'
                : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
            )}
          >
            <Icon className='size-4' />
            {title}
          </Link>
        );
      })}
    </nav>
  );
}
