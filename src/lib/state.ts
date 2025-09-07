import { type Ingredient, type Recipe, type Meal, type Badge, type GroceryItem } from './types';

export interface AppState {
  pantry: Ingredient[];
  recipes: Recipe[];
  weeklyPlan: Record<string, Meal[]>;
  gamification: {
    cookingStreak: number;
    badges: Badge[];
  };
  groceryList: GroceryItem[];
  settings: {
    mood: 'Calm' | 'Cozy' | 'Energetic';
  };
}

export type Action =
  | { type: 'INITIALIZE_STATE'; payload: AppState }
  | { type: 'ADD_PANTRY_ITEM'; payload: Ingredient }
  | { type: 'UPDATE_PANTRY_ITEM'; payload: Ingredient }
  | { type: 'REMOVE_PANTRY_ITEM'; payload: string }
  | { type: 'ADD_RECIPE'; payload: Recipe }
  | { type: 'UPDATE_RECIPE'; payload: Recipe }
  | { type: 'REMOVE_RECIPE'; payload: string }
  | { type: 'ADD_MEAL_TO_PLAN'; payload: { day: string; meal: Meal } }
  | { type: 'REMOVE_MEAL_FROM_PLAN'; payload: { day: string; mealId: string } }
  | { type: 'TOGGLE_GROCERY_ITEM'; payload: string }
  | { type: 'CLEAR_CHECKED_GROCERY_ITEMS' }
  | { type: 'SET_MOOD'; payload: 'Calm' | 'Cozy' | 'Energetic' };

export const initialState: AppState = {
  pantry: [],
  recipes: [],
  weeklyPlan: {
    monday: [],
    tuesday: [],
    wednesday: [],
    thursday: [],
    friday: [],
    saturday: [],
    sunday: [],
  },
  gamification: {
    cookingStreak: 0,
    badges: [],
  },
  groceryList: [],
  settings: {
    mood: 'Calm',
  },
};

const awardBadge = (state: AppState, badgeName: string): AppState => {
    const badgeId = badgeName.toLowerCase().replace(' ', '-');
    if (!state.gamification.badges.find(b => b.id === badgeId)) {
        return {
            ...state,
            gamification: {
                ...state.gamification,
                badges: [...state.gamification.badges, { id: badgeId, name: badgeName, date: new Date().toISOString() }],
            }
        };
    }
    return state;
}

export const reducer = (state: AppState, action: Action): AppState => {
  switch (action.type) {
    case 'INITIALIZE_STATE':
        return action.payload;
    case 'ADD_PANTRY_ITEM': {
      let newState = { ...state, pantry: [...state.pantry, action.payload] };
      if (newState.pantry.length >= 5) {
        newState = awardBadge(newState, 'Pantry Starter');
      }
      if (newState.pantry.length >= 20) {
        newState = awardBadge(newState, 'Pantry Pro');
      }
      return newState;
    }
    case 'UPDATE_PANTRY_ITEM':
      return {
        ...state,
        pantry: state.pantry.map(item =>
          item.id === action.payload.id ? action.payload : item
        ),
      };
    case 'REMOVE_PANTRY_ITEM':
      return { ...state, pantry: state.pantry.filter(item => item.id !== action.payload) };
    case 'ADD_RECIPE': {
      let newState = { ...state, recipes: [...state.recipes, action.payload] };
      if (newState.recipes.length >= 1) {
        newState = awardBadge(newState, 'First Recipe');
      }
      if (newState.recipes.length >= 5) {
        newState = awardBadge(newState, 'Recipe Collector');
      }
      return newState;
    }
    case 'UPDATE_RECIPE':
      return {
        ...state,
        recipes: state.recipes.map(recipe =>
          recipe.id === action.payload.id ? action.payload : recipe
        ),
      };
    case 'REMOVE_RECIPE':
      return { ...state, recipes: state.recipes.filter(recipe => recipe.id !== action.payload) };
    case 'ADD_MEAL_TO_PLAN': {
      const { day, meal } = action.payload;
      const dayKey = day.toLowerCase();

      // Update meal plan
      const updatedDayPlan = [...(state.weeklyPlan[dayKey] || []), meal];
      const newWeeklyPlan = { ...state.weeklyPlan, [dayKey]: updatedDayPlan };
      
      // Update cooking streak (simplified: any meal plan update increments streak)
      const newStreak = state.gamification.cookingStreak + 1;
      
      // Add missing ingredients to grocery list
      let newGroceryList = [...state.groceryList];
      meal.ingredients.forEach(ing => {
        const pantryItem = state.pantry.find(p => p.name.toLowerCase() === ing.name.toLowerCase());
        if (!pantryItem) {
            // Avoid adding duplicates to grocery list
            if (!newGroceryList.find(g => g.name.toLowerCase() === ing.name.toLowerCase())) {
                newGroceryList.push({
                    id: `${ing.name}-${Date.now()}`,
                    name: ing.name,
                    quantity: ing.quantity,
                    unit: ing.unit,
                    checked: false,
                });
            }
        }
      });

      let newState = { ...state, weeklyPlan: newWeeklyPlan, groceryList: newGroceryList, gamification: { ...state.gamification, cookingStreak: newStreak } };
      
      if (newStreak >= 3) {
        newState = awardBadge(newState, '3-Day Streak');
      }
      if (newStreak >= 7) {
        newState = awardBadge(newState, 'Weekly Chef');
      }

      return newState;
    }
    case 'REMOVE_MEAL_FROM_PLAN': {
      const { day, mealId } = action.payload;
      const dayKey = day.toLowerCase();
      const updatedDayPlan = (state.weeklyPlan[dayKey] || []).filter(meal => meal.id !== mealId);
      return { ...state, weeklyPlan: { ...state.weeklyPlan, [dayKey]: updatedDayPlan } };
    }
    case 'TOGGLE_GROCERY_ITEM':
        return {
            ...state,
            groceryList: state.groceryList.map(item => item.id === action.payload ? { ...item, checked: !item.checked } : item)
        };
    case 'CLEAR_CHECKED_GROCERY_ITEMS':
        return {
            ...state,
            groceryList: state.groceryList.filter(item => !item.checked)
        }
    case 'SET_MOOD':
        return { ...state, settings: { ...state.settings, mood: action.payload }};
    default:
      return state;
  }
};
