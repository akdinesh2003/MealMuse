
'use client';

import { useState, type ReactNode } from 'react';
import { Sidebar, SidebarContent, SidebarHeader, SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { Button } from './ui/button';
import MainNav from './main-nav';
import { MealMuseLogo } from './logo';
import MealPlanner from './meal-planner';
import PantryManager from './pantry-manager';
import RecipeManager from './recipe-manager';
import GroceryListManager from './grocery-list-manager';
import { GamificationElements } from './gamification-elements';
import { useAppContext } from '@/contexts/app-context';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Smile, Zap, Coffee, PanelLeft } from 'lucide-react';

const views: Record<string, { title: string; component: ReactNode }> = {
  planner: { title: 'Meal Planner', component: <MealPlanner /> },
  pantry: { title: 'Pantry', component: <PantryManager /> },
  recipes: { title: 'My Recipes', component: <RecipeManager /> },
  grocery: { title: 'Grocery List', component: <GroceryListManager /> },
};

export default function AppLayout() {
  const [activeView, setActiveView] = useState('planner');
  const { state, dispatch } = useAppContext();

  const handleMoodChange = (mood: 'Calm' | 'Cozy' | 'Energetic') => {
    dispatch({ type: 'SET_MOOD', payload: mood });
  };

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader className="p-4">
          <div className="flex items-center gap-2">
            <MealMuseLogo className="w-8 h-8 text-primary" />
            <h1 className="text-xl font-bold font-headline">MealMuse</h1>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <MainNav activeView={activeView} setActiveView={setActiveView} />
        </SidebarContent>
      </Sidebar>
      <SidebarInset className="flex flex-col">
        <header className="sticky top-0 z-10 flex items-center justify-between h-16 px-4 bg-background/80 backdrop-blur-sm border-b">
          <div className="flex items-center gap-4">
            <SidebarTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon">
                <>
                  <PanelLeft />
                  <span className="sr-only">Toggle Sidebar</span>
                </>
              </Button>
            </SidebarTrigger>
            <h2 className="text-lg font-semibold">{views[activeView].title}</h2>
          </div>
          <div className="flex items-center gap-4">
            <Select onValueChange={handleMoodChange} defaultValue={state.settings.mood}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Select your mood" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Calm">
                  <div className="flex items-center gap-2">
                    <Smile className="w-4 h-4" /> Calm
                  </div>
                </SelectItem>
                <SelectItem value="Cozy">
                  <div className="flex items-center gap-2">
                    <Coffee className="w-4 h-4" /> Cozy
                  </div>
                </SelectItem>
                <SelectItem value="Energetic">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4" /> Energetic
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
            <GamificationElements />
          </div>
        </header>
        <main className="flex-1 p-4 overflow-auto md:p-6">
          {views[activeView].component}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
