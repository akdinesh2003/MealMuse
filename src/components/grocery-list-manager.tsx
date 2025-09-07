'use client';

import { useAppContext } from '@/contexts/app-context';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Checkbox } from './ui/checkbox';
import { Trash2 } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';

export default function GroceryListManager() {
  const { state, dispatch } = useAppContext();

  const handleToggleItem = (id: string) => {
    dispatch({ type: 'TOGGLE_GROCERY_ITEM', payload: id });
  };

  const handleClearChecked = () => {
    dispatch({ type: 'CLEAR_CHECKED_GROCERY_ITEMS' });
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Grocery List</CardTitle>
        <CardDescription>Items needed for your planned meals. Items are added automatically when you plan a meal with missing ingredients.</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col min-h-0">
        <ScrollArea className="flex-1 -mx-6">
          <div className="px-6 space-y-4">
            {state.groceryList.length === 0 ? (
              <div className="flex items-center justify-center h-full py-16 text-muted-foreground">
                <p>Your grocery list is empty.</p>
              </div>
            ) : (
              <ul className="space-y-2">
                {state.groceryList.map(item => (
                  <li
                    key={item.id}
                    className={`flex items-center gap-3 p-3 rounded-md transition-colors ${item.checked ? 'bg-muted/50' : 'bg-card'}`}
                  >
                    <Checkbox
                      id={item.id}
                      checked={item.checked}
                      onCheckedChange={() => handleToggleItem(item.id)}
                    />
                    <label
                      htmlFor={item.id}
                      className={`flex-1 text-sm font-medium leading-none cursor-pointer ${item.checked ? 'line-through text-muted-foreground' : ''}`}
                    >
                      {item.name} <span className="text-xs text-muted-foreground">({item.quantity} {item.unit})</span>
                    </label>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </ScrollArea>
      </CardContent>
      <CardFooter>
        <Button onClick={handleClearChecked} disabled={!state.groceryList.some(i => i.checked)}>
          <Trash2 className="mr-2 h-4 w-4" /> Clear Checked Items
        </Button>
      </CardFooter>
    </Card>
  );
}
