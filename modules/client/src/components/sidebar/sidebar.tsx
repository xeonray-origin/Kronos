import { CalendarCheck, CalendarDays, Inbox, PanelLeft } from 'lucide-react';

import { useState } from 'react';

import { Avatar, AvatarBadge, AvatarFallback, AvatarImage, Button } from '@/components/base';
import { cn } from '@/lib/utils';
import type { NavLink, SidebarProps } from '@/types';
import { hideInRail, railCenter, railPadding, railTooltip } from './styles';

const defaultLinks: NavLink[] = [
  { icon: Inbox, label: 'Inbox', count: 8 },
  { icon: CalendarCheck, label: 'Today', count: 2, active: true },
  { icon: CalendarDays, label: 'Upcoming' },
];

function NavItem({ icon: Icon, label, count, active }: NavLink) {
  return (
    <button
      data-tooltip={label}
      aria-label={label}
      className={cn(
        'flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-sm font-medium transition-colors',
        railTooltip,
        active ? 'bg-brand/15 text-brand' : 'text-sidebar-foreground/90 hover:bg-sidebar-accent',
      )}
    >
      <Icon
        className={cn('size-[18px] shrink-0', active ? 'text-brand' : 'text-muted-foreground')}
      />
      <span className={cn('flex-1 truncate text-left', hideInRail)}>{label}</span>
      {count != null && (
        <span
          className={cn('text-xs', hideInRail, active ? 'text-brand' : 'text-muted-foreground')}
        >
          {count}
        </span>
      )}
    </button>
  );
}

export function Sidebar({
  user = { name: 'Xeonray' },
  links = defaultLinks,
  isOpen = false,
  onClose,
}: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <>
      {isOpen && (
        <button
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-x-0 top-11 bottom-0 z-30 bg-black/50 md:hidden"
        />
      )}
      <aside
        data-collapsed={isCollapsed}
        className={cn(
          'group/sb',
          'fixed top-11 bottom-0 left-0 z-40 flex w-60 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-transform',
          'md:relative md:top-auto md:bottom-auto md:h-full md:w-14 md:translate-x-0 lg:w-60 lg:data-[collapsed=true]:w-14',
          isOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div
          className={cn(
            'flex items-center justify-between gap-1 px-3 pt-3 pb-1',
            railCenter,
            railPadding,
          )}
        >
          <button
            className={cn(
              'flex min-w-0 items-center gap-2 rounded-md px-1.5 py-1 transition-colors hover:bg-sidebar-accent',
              railTooltip,
            )}
            data-tooltip={user.name}
          >
            <Avatar>
              {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt={user.name} />}
              <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
              <AvatarBadge className="bg-orange-500" />
            </Avatar>
            <span className={cn('truncate font-semibold', hideInRail)}>{user.name}</span>
          </button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Toggle sidebar"
            onClick={onClose}
            className="cursor-pointer md:hidden"
          >
            <PanelLeft className="text-muted-foreground" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Collapse sidebar"
            onClick={() => setIsCollapsed(true)}
            className="hidden cursor-pointer lg:inline-flex lg:group-data-[collapsed=true]/sb:hidden"
          >
            <PanelLeft className="text-muted-foreground" />
          </Button>
        </div>

        <div className="hidden justify-center px-2 pt-1 lg:group-data-[collapsed=true]/sb:flex">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Expand sidebar"
            data-tooltip="Expand sidebar"
            onClick={() => setIsCollapsed(false)}
            className={railTooltip}
          >
            <PanelLeft className="text-muted-foreground" />
          </Button>
        </div>

        <nav className={cn('mt-6 flex flex-col gap-0.5 px-3', railPadding)}>
          {links.map((link) => (
            <NavItem key={link.label} {...link} />
          ))}
        </nav>
      </aside>
    </>
  );
}
