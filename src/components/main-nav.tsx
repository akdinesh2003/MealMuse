'use client';

import { Calendar, ChefHat, BookOpen, ShoppingCart } from 'lucide-react';
import { SidebarMenu, SidebarMenuItem, SidebarMenuButton } from './ui/sidebar';

interface MainNavProps {
  activeView: string;
  setActiveView: (view: string) => void;
}

const navItems = [
  { id: 'planner', label: 'Meal Planner', icon: Calendar },
  { id: 'pantry', label: 'My Pantry', icon: ChefHat },
  { id: 'recipes', label: 'My Recipes', icon: BookOpen },
  { id: 'grocery', label: 'Grocery List', icon: ShoppingCart },
];

export default function MainNav({ activeView, setActiveView }: MainNavProps) {
  return (
    <SidebarMenu>
      {navItems.map(item => (
        <SidebarMenuItem key={item.id}>
          <SidebarMenuButton
            onClick={() => setActiveView(item.id)}
            isActive={activeView === item.id}
            className="w-full justify-start"
            tooltip={item.label}
          >
            <item.icon className="h-5 w-5" />
            <span className="truncate">{item.label}</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}
