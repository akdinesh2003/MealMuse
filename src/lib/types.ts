export interface Ingredient {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  expiryDate?: string;
}

export interface RecipeIngredient {
  name: string;
  quantity: number;
  unit: string;
}

export interface Recipe {
  id: string;
  name:string;
  prepTime?: string;
  tags?: string[];
  ingredients: RecipeIngredient[];
  steps: string;
}

export interface Meal {
    id: string;
    name: string;
    ingredients: RecipeIngredient[];
}

export interface Badge {
    id: string;
    name: string;
    date: string;
}

export interface GroceryItem {
    id: string;
    name: string;
    quantity: number;
    unit: string;
    checked: boolean;
}
