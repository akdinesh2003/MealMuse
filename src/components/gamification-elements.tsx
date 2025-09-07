
'use client';

import { Flame, Star } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Button } from './ui/button';
import { useAppContext } from '@/contexts/app-context';
import { Badge } from './ui/badge';

export function GamificationElements() {
  const { state } = useAppContext();

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1 text-sm font-medium text-amber-600">
        <Flame className="w-5 h-5" />
        <span>{state.gamification.cookingStreak}</span>
      </div>
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="icon" className="relative">
            <Star className="w-5 h-5 text-yellow-500" />
            {state.gamification.badges.length > 0 && (
              <span className="absolute top-0 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-accent-foreground text-xs">
                {state.gamification.badges.length}
              </span>
            )}
            <span className="sr-only">Achievements</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80">
          <div className="grid gap-4">
            <div className="space-y-2">
              <h4 className="font-medium leading-none">Achievements</h4>
              <p className="text-sm text-muted-foreground">
                Badges you've unlocked on your culinary journey.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {state.gamification.badges.length > 0 ? (
                state.gamification.badges.map(badge => (
                  <Badge key={badge.id} variant="secondary" className="text-sm">
                    {badge.name}
                  </Badge>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No badges yet. Keep cooking!</p>
              )}
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
