import { Sun, Moon, Plus, PanelLeft } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/base';
import type { TopbarProps } from '@/types';

export function Topbar({
  appName = 'Kronos',
  onAddTask,
  onToggleTheme,
  onToggleSidebar,
  isDark = true,
  isLoggedIn = false,
}: TopbarProps) {
  const handleToggleTheme = () => onToggleTheme(!isDark);

  return (
    <header className="inset-x-0 top-0 z-50 border-b border-border bg-background">
      <div className="flex h-11 items-center justify-between gap-4 px-6">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand/10">
            <span className="text-sm font-bold text-brand">{appName.charAt(0).toUpperCase()}</span>
          </div>
          <span className="text-lg font-bold text-foreground">{appName}</span>
        </div>
        {isLoggedIn && (
          <Button variant="outline" size="sm" onClick={onAddTask}>
            <Plus className="size-4" />
            Add task
          </Button>
        )}
        {isLoggedIn && (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={onToggleSidebar}
              aria-label="Toggle sidebar"
              className="md:hidden"
            >
              <PanelLeft className="size-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={handleToggleTheme}
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
