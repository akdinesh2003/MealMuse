
'use client';

import { useAppContext } from "@/contexts/app-context";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./ui/card";
import { PlusCircle, Trash2, Edit, CalendarIcon, AlertTriangle } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "./ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "./ui/form";
import { Input } from "./ui/input";
import IngredientIcon from "./ingredient-icon";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Calendar } from "./ui/calendar";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useState } from "react";
import { type Ingredient } from "@/lib/types";
import { ScrollArea } from "./ui/scroll-area";

const ingredientSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Ingredient name is required."),
  quantity: z.coerce.number().min(0, "Quantity can't be negative."),
  unit: z.string().min(1, "Unit is required (e.g., pcs, grams, ml)."),
  expiryDate: z.date().optional(),
});

type IngredientFormData = z.infer<typeof ingredientSchema>;

export default function PantryManager() {
  const { state, dispatch } = useAppContext();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingIngredient, setEditingIngredient] = useState<Ingredient | null>(null);

  const form = useForm<IngredientFormData>({
    resolver: zodResolver(ingredientSchema),
    defaultValues: {
      name: '',
      quantity: 1,
      unit: 'pcs',
    }
  });

  const onSubmit = (data: IngredientFormData) => {
    dispatch({
      type: data.id ? 'UPDATE_PANTRY_ITEM' : 'ADD_PANTRY_ITEM',
      payload: { ...data, id: data.id || Date.now().toString() } as Ingredient
    });
    setIsDialogOpen(false);
    setEditingIngredient(null);
    form.reset({ name: '', quantity: 1, unit: 'pcs', expiryDate: undefined, id: undefined });
  };

  const handleEditClick = (ingredient: Ingredient) => {
    setEditingIngredient(ingredient);
    form.reset({
      ...ingredient,
      expiryDate: ingredient.expiryDate ? new Date(ingredient.expiryDate) : undefined,
    });
    setIsDialogOpen(true);
  };
  
  const handleAddNewClick = () => {
    setEditingIngredient(null);
    form.reset({ name: '', quantity: 1, unit: 'pcs', expiryDate: undefined, id: undefined });
    setIsDialogOpen(true);
  }

  const handleDeleteClick = (id: string) => {
    dispatch({ type: 'REMOVE_PANTRY_ITEM', payload: id });
  };
  
  const getExpiryStatus = (expiryDate?: string | Date) => {
      if (!expiryDate) return 'none';
      const today = new Date();
      const expiry = new Date(expiryDate);
      const diffDays = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 3600 * 24));
      if (diffDays < 0) return 'expired';
      if (diffDays <= 3) return 'warning';
      return 'good';
  }

  return (
    <Dialog open={isDialogOpen} onOpenChange={(isOpen) => {
        setIsDialogOpen(isOpen);
        if (!isOpen) {
            setEditingIngredient(null);
            form.reset({ name: '', quantity: 1, unit: 'pcs', expiryDate: undefined, id: undefined });
        }
    }}>
      <Card className="h-full flex flex-col">
        <CardHeader>
          <CardTitle>My Pantry</CardTitle>
          <CardDescription>Keep track of your ingredients to get smart meal suggestions.</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col min-h-0">
          <ScrollArea className="flex-1 -mx-6">
            <div className="px-6 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {state.pantry.length === 0 ? (
                <div className="col-span-full flex items-center justify-center h-full py-16 text-muted-foreground">
                  <p>Your pantry is empty. Add some ingredients!</p>
                </div>
              ) : (
                state.pantry.map(item => {
                  const expiryStatus = getExpiryStatus(item.expiryDate);
                  return (
                    <Card key={item.id} className="flex flex-col">
                      <CardHeader className="flex-row items-center gap-4 space-y-0 pb-2">
                        <IngredientIcon name={item.name} className="w-8 h-8 text-muted-foreground" />
                        <CardTitle className="text-lg">{item.name}</CardTitle>
                      </CardHeader>
                      <CardContent className="flex-1">
                        <p className="text-2xl font-bold">{item.quantity} <span className="text-sm font-normal text-muted-foreground">{item.unit}</span></p>
                        {item.expiryDate && (
                            <div className={cn("mt-2 flex items-center text-xs", {
                                'text-red-600': expiryStatus === 'expired',
                                'text-amber-600': expiryStatus === 'warning',
                                'text-muted-foreground': expiryStatus === 'good',
                            })}>
                                <AlertTriangle className={cn("w-4 h-4 mr-1", expiryStatus === 'good' && 'hidden')} />
                                Exp: {format(new Date(item.expiryDate), "PPP")}
                            </div>
                        )}
                      </CardContent>
                      <CardFooter className="flex justify-end gap-2">
                        <DialogTrigger asChild>
                            <Button variant="ghost" size="icon" onClick={() => handleEditClick(item)}>
                              <Edit className="w-4 h-4" />
                              <span className="sr-only">Edit Item</span>
                            </Button>
                        </DialogTrigger>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteClick(item.id)}>
                          <Trash2 className="w-4 h-4" />
                          <span className="sr-only">Delete Item</span>
                        </Button>
                      </CardFooter>
                    </Card>
                  )
                })
              )}
            </div>
          </ScrollArea>
        </CardContent>
        <CardFooter>
          <DialogTrigger asChild>
            <Button onClick={handleAddNewClick}>
              <PlusCircle className="mr-2 h-4 w-4" /> Add New Item
            </Button>
          </DialogTrigger>
        </CardFooter>
      </Card>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>{editingIngredient ? 'Edit Ingredient' : 'Add New Ingredient'}</DialogTitle>
          <DialogDescription>Fill in the details of your ingredient.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField control={form.control} name="name" render={({ field }) => (
              <FormItem>
                <FormLabel>Ingredient Name</FormLabel>
                <FormControl><Input placeholder="e.g., Eggs" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <div className="flex gap-4">
              <FormField control={form.control} name="quantity" render={({ field }) => (
                <FormItem className="flex-1">
                  <FormLabel>Quantity</FormLabel>
                  <FormControl><Input type="number" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="unit" render={({ field }) => (
                <FormItem className="flex-1">
                  <FormLabel>Unit</FormLabel>
                  <FormControl><Input placeholder="pcs, g, ml" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>
            <FormField control={form.control} name="expiryDate" render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Expiration Date</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                        {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )} />
            <DialogFooter>
                <DialogClose asChild><Button type="button" variant="ghost">Cancel</Button></DialogClose>
                <Button type="submit">Save Ingredient</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
