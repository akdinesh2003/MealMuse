'use client';

import { useAppContext } from "@/contexts/app-context";
import { type Recipe } from "@/lib/types";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "./ui/card";
import { PlusCircle, Trash2, Edit } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "./ui/dialog";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "./ui/form";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { useState } from "react";
import { ScrollArea } from "./ui/scroll-area";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./ui/accordion";

const recipeSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Recipe name is required."),
  prepTime: z.string().optional(),
  tags: z.string().optional(),
  ingredients: z.array(z.object({
    name: z.string().min(1, 'required'),
    quantity: z.coerce.number().min(0.1),
    unit: z.string().min(1, 'required'),
  })).min(1, "At least one ingredient is required."),
  steps: z.string().min(1, "Preparation steps are required."),
});

type RecipeFormData = z.infer<typeof recipeSchema>;

function RecipeForm({
  onSubmit,
  initialValues,
  onClose,
}: {
  onSubmit: (data: RecipeFormData) => void;
  initialValues: RecipeFormData;
  onClose: () => void;
}) {
  const form = useForm<RecipeFormData>({
    resolver: zodResolver(recipeSchema),
    defaultValues: initialValues
  });

  const { fields, append, remove } = useFieldArray({ control: form.control, name: "ingredients" });
  
  const handleFormSubmit = (data: RecipeFormData) => {
    onSubmit(data);
    form.reset();
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-4">
        <ScrollArea className="h-[60vh] pr-6">
          <div className="space-y-4">
            <FormField control={form.control} name="name" render={({ field }) => (
              <FormItem><FormLabel>Recipe Name</FormLabel><FormControl><Input placeholder="e.g., Pancakes" {...field} /></FormControl><FormMessage /></FormItem>
            )} />

            <div className="flex gap-4">
              <FormField control={form.control} name="prepTime" render={({ field }) => (
                <FormItem className="flex-1"><FormLabel>Prep Time</FormLabel><FormControl><Input placeholder="e.g., 20 mins" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="tags" render={({ field }) => (
                <FormItem className="flex-1"><FormLabel>Tags</FormLabel><FormControl><Input placeholder="Breakfast, Sweet (comma-separated)" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
            </div>
            
            <div>
              <FormLabel>Ingredients</FormLabel>
              <div className="space-y-2 mt-2">
                {fields.map((item, index) => (
                  <div key={item.id} className="flex items-start gap-2">
                    <FormField control={form.control} name={`ingredients.${index}.name`} render={({ field }) => (
                      <FormItem className="flex-1"><FormControl><Input placeholder="Ingredient" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name={`ingredients.${index}.quantity`} render={({ field }) => (
                      <FormItem className="w-24"><FormControl><Input type="number" placeholder="Qty" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name={`ingredients.${index}.unit`} render={({ field }) => (
                      <FormItem className="w-24"><FormControl><Input placeholder="Unit" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                      <Trash2 className="w-4 h-4"/>
                      <span className="sr-only">Remove Ingredient</span>
                    </Button>
                  </div>
                ))}
              </div>
              <Button type="button" size="sm" variant="outline" onClick={() => append({ name: '', quantity: 1, unit: '' })} className="mt-2">Add Ingredient</Button>
               {form.formState.errors.ingredients && <p className="text-sm font-medium text-destructive">{form.formState.errors.ingredients.message}</p>}
            </div>

            <FormField control={form.control} name="steps" render={({ field }) => (
              <FormItem><FormLabel>Preparation Steps</FormLabel><FormControl><Textarea placeholder="1. Mix flour and eggs..." {...field} rows={8}/></FormControl><FormMessage /></FormItem>
            )} />
          </div>
        </ScrollArea>
        <DialogFooter className="pt-4">
          <DialogClose asChild><Button type="button" variant="ghost" onClick={onClose}>Cancel</Button></DialogClose>
          <Button type="submit">Save Recipe</Button>
        </DialogFooter>
      </form>
    </Form>
  );
}

export default function RecipeManager() {
  const { state, dispatch } = useAppContext();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);

  const handleFormSubmit = (data: RecipeFormData) => {
    const recipeData = {
      ...data,
      id: data.id || Date.now().toString(),
      tags: data.tags ? data.tags.split(',').map(t => t.trim()) : [],
    }
    dispatch({
      type: data.id ? 'UPDATE_RECIPE' : 'ADD_RECIPE',
      payload: recipeData as Recipe
    });
    setIsDialogOpen(false);
    setEditingRecipe(null);
  };
  
  const handleEditClick = (recipe: Recipe) => {
    setEditingRecipe(recipe);
    setIsDialogOpen(true);
  };
  
  const handleAddNewClick = () => {
    setEditingRecipe(null);
    setIsDialogOpen(true);
  };

  const handleDeleteClick = (id: string) => {
    dispatch({ type: 'REMOVE_RECIPE', payload: id });
  };
  
  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingRecipe(null);
  }

  const getInitialFormValues = (): RecipeFormData => {
    if (editingRecipe) {
      return {
        ...editingRecipe,
        tags: editingRecipe.tags?.join(', ')
      };
    }
    return { name: '', ingredients: [{ name: '', quantity: 1, unit: '' }], steps: '', prepTime: '', tags: '' };
  };
  
  return (
    <>
      <Card className="h-full flex flex-col">
        <CardHeader>
          <CardTitle>My Recipes</CardTitle>
          <CardDescription>Your personal collection of recipes. Create and manage them here.</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 min-h-0">
          <ScrollArea className="h-full -mx-6">
            <div className="px-6">
                {state.recipes.length === 0 ? (
                    <div className="flex items-center justify-center h-full py-16 text-muted-foreground">
                        <p>You haven't added any recipes yet.</p>
                    </div>
                ) : (
                    <Accordion type="single" collapsible className="w-full">
                    {state.recipes.map(recipe => (
                        <AccordionItem value={recipe.id} key={recipe.id}>
                            <AccordionTrigger>
                                <div className="flex justify-between items-center w-full pr-4">
                                    <span>{recipe.name}</span>
                                    <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
                                        <Button variant="ghost" size="icon" onClick={() => handleEditClick(recipe)}>
                                            <Edit className="w-4 h-4" />
                                            <span className="sr-only">Edit Recipe</span>
                                        </Button>
                                        <Button variant="ghost" size="icon" onClick={() => handleDeleteClick(recipe.id)}>
                                          <Trash2 className="w-4 h-4" />
                                          <span className="sr-only">Delete Recipe</span>
                                        </Button>
                                    </div>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className="space-y-4">
                                <div className="text-sm text-muted-foreground">
                                    {recipe.prepTime && <span>Prep time: {recipe.prepTime}</span>}
                                    {recipe.tags && recipe.tags.length > 0 && <p>Tags: {recipe.tags.join(', ')}</p>}
                                </div>
                                <div>
                                    <h4 className="font-semibold">Ingredients</h4>
                                    <ul className="list-disc pl-5 mt-1 text-sm">
                                        {recipe.ingredients.map((ing, i) => <li key={i}>{ing.quantity} {ing.unit} {ing.name}</li>)}
                                    </ul>
                                </div>
                                <div>
                                    <h4 className="font-semibold">Steps</h4>
                                    <p className="whitespace-pre-wrap text-sm">{recipe.steps}</p>
                                </div>
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                    </Accordion>
                )}
            </div>
          </ScrollArea>
        </CardContent>
        <CardFooter>
            <Button onClick={handleAddNewClick}>
              <PlusCircle className="mr-2 h-4 w-4" /> Add New Recipe
            </Button>
        </CardFooter>
      </Card>
      
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingRecipe ? 'Edit Recipe' : 'Create a New Recipe'}</DialogTitle>
            <DialogDescription>Add the details for your recipe below.</DialogDescription>
          </DialogHeader>
          <RecipeForm 
            onSubmit={handleFormSubmit}
            initialValues={getInitialFormValues()}
            onClose={closeDialog}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
