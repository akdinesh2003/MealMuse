'use client';

import { createContext, useContext, useReducer, useEffect, type ReactNode, type Dispatch } from "react";
import { type AppState, type Action, initialState, reducer } from "@/lib/state";

const AppContext = createContext<{
  state: AppState;
  dispatch: Dispatch<Action>;
} | undefined>(undefined);

const APP_STATE_KEY = 'mealMuseAppState';

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    try {
      const storedState = localStorage.getItem(APP_STATE_KEY);
      if (storedState) {
        dispatch({ type: 'INITIALIZE_STATE', payload: JSON.parse(storedState) });
      }
    } catch (error) {
      console.error("Could not load state from localStorage", error);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(APP_STATE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error("Could not save state to localStorage", error);
    }
  }, [state]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}
