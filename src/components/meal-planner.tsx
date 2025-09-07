'use client';

import { suggestRecipes } from "@/ai/flows/mood-based-recipe-suggestions";
import { useAppContext } from "@/contexts/app-context";
import { useToast } from "@/hooks/use-toast";
import { type DragEvent, useState, useTransition } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Checkbox } from "./ui/checkbox";
import { Label } from "./ui/label";
import { ScrollArea } from "./ui/scroll-area";
import { Separator } from "./ui/separator";
import { Skeleton } from "./ui/skeleton";
import { Wand2, Sparkles } from "lucide-react";
import { type Recipe } from "@/lib/types";
import { generateAffirmation } from "@/ai/flows/personalized-affirmations";

const flavorTags = ['Spicy', 'Sweet', 'Savory', 'Sour', 'Bitter'];
const dietFilters = ['Vegan', 'Gluten-Free', 'High-Protein', 'Low-Carb'];

export default function MealPlanner() {
  const { state, dispatch } = useAppContext();
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const [selectedFlavors, setSelectedFlavors] = useState<string[]>([]);
  const [selectedDiets, setSelectedDiets] = useState<string[]>([]);

  const handleGenerateSuggestions = () => {
    startTransition(async () => {
      try {
        const pantryIngredients = state.pantry.map(i => i.name);
        if (pantryIngredients.length === 0) {
            toast({
                title: 'Your pantry is empty!',
                description: 'Add some ingredients to your pantry to get meal suggestions.',
                variant: 'destructive'
            });
            return;
        }

        const result = await suggestRecipes({
          mood: state.settings.mood,
          pantryIngredients,
          flavorTags: selectedFlavors,
          dietFilters: selectedDiets
        });
        setSuggestions(result.recipes);
      } catch (error) {
        toast({
          title: 'Error generating suggestions',
          description: 'Could not connect to the AI model. Please try again later.',
          variant: 'destructive',
        });
        console.error(error);
      }
    });
  };

  const handleDragStart = (e: DragEvent<HTMLDivElement>, recipeName: string) => {
    e.dataTransfer.setData("text/plain", recipeName);
  };
  
  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const triggerAffirmation = () => {
    startTransition(async () => {
        try {
            const pantryStatus = state.pantry.length > 5 ? 'well-stocked' : 'getting low';
            const {affirmation, triggerReason} = await generateAffirmation({
                mood: state.settings.mood,
                pantryStatus,
                mealType: 'Quick Meal',
                cookingStreak: state.gamification.cookingStreak,
                timeOfDay: new Date().getHours() < 12 ? 'morning' : 'evening'
            });

            toast({
                title: (
                    <div className="flex items-center gap-2">
                        <Sparkles className="text-accent w-5 h-5" />
                        A little encouragement!
                    </div>
                ),
                description: `"${affirmation}"`,
                duration: 5000,
            });
        } catch (e) {
            // Silently fail if affirmation generation fails
            console.error("Failed to generate affirmation", e);
        }
    });
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>, day: string) => {
    e.preventDefault();
    const recipeName = e.dataTransfer.getData("text/plain");

    const fullRecipe: Recipe | undefined = state.recipes.find(r => r.name === recipeName);

    dispatch({
      type: 'ADD_MEAL_TO_PLAN',
      payload: {
        day,
        meal: {
          id: Date.now().toString(),
          name: recipeName,
          ingredients: fullRecipe?.ingredients || [],
        },
      },
    });
    
    triggerAffirmation();
  };

  const handleRemoveMeal = (day: string, mealId: string) => {
    dispatch({ type: 'REMOVE_MEAL_FROM_PLAN', payload: { day, mealId } });
  };

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
      <Card className="lg:col-span-1 h-full flex flex-col">
        <CardHeader>
          <CardTitle>Meal Muse</CardTitle>
          <CardDescription>Get meal ideas based on your mood and pantry.</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col gap-4">
            <div>
                <Label className="font-semibold">Flavor Tags</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                    {flavorTags.map(tag => (
                        <Button key={tag} variant={selectedFlavors.includes(tag) ? 'default' : 'outline'} size="sm" onClick={() => setSelectedFlavors(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag])}>{tag}</Button>
                    ))}
                </div>
            </div>
            <div>
                <Label className="font-semibold">Dietary Filters</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                    {dietFilters.map(filter => (
                        <Button key={filter} variant={selectedDiets.includes(filter) ? 'default' : 'outline'} size="sm" onClick={() => setSelectedDiets(prev => prev.includes(filter) ? prev.filter(f => f !== filter) : [...prev, filter])}>{filter}</Button>
                    ))}
                </div>
            </div>
            <Button onClick={handleGenerateSuggestions} disabled={isPending}>
                <Wand2 className="mr-2 h-4 w-4" />
                {isPending ? 'Summoning Ideas...' : 'Generate Meal Ideas'}
            </Button>
            <Separator />
            <ScrollArea className="flex-1 -mx-6">
                <div className="px-6 space-y-2">
                    {isPending && (
                        Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)
                    )}
                    {!isPending && suggestions.map((recipe, index) => (
                        <div
                            key={index}
                            draggable
                            onDragStart={(e) => handleDragStart(e, recipe)}
                            className="p-3 bg-card border rounded-lg cursor-grab active:cursor-grabbing"
                        >
                            <p className="font-medium">{recipe}</p>
                        </div>
                    ))}
                    {!isPending && suggestions.length === 0 && (
                        <p className="text-center text-sm text-muted-foreground pt-4">Click "Generate" to see meal suggestions here.</p>
                    )}
                </div>
            </ScrollArea>
        </CardContent>
      </Card>
      
      <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4">
        {daysOfWeek.map(day => {
          const dayKey = day.toLowerCase();
          const mealsForDay = state.weeklyPlan[dayKey] || [];
          return (
            <div key={day} onDragOver={handleDragOver} onDrop={(e) => handleDrop(e, day)} className="bg-card rounded-lg border flex flex-col">
              <h3 className="p-3 font-semibold text-center border-b">{day}</h3>
              <ScrollArea className="flex-1">
                  <div className="p-2 space-y-2">
                  {mealsForDay.map(meal => (
                      <div key={meal.id} className="text-sm p-2 bg-background rounded-md relative group">
                          {meal.name}
                          <Button variant="ghost" size="icon" className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100" onClick={() => handleRemoveMeal(day.toLowerCase(), meal.id)}>
                              <span className="sr-only">Remove meal</span>
                              &times;
                          </Button>
                      </div>
                  ))}
                  {mealsForDay.length === 0 && (
                      <div className="h-24 flex items-center justify-center">
                          <p className="text-xs text-muted-foreground text-center">Drop a meal here</p>
                      </div>
                  )}
                  </div>
              </ScrollArea>
            </div>
          )
        })}
      </div>
    </div>
  );
}
