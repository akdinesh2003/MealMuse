'use server';

/**
 * @fileOverview This file defines a Genkit flow for providing personalized affirmations to users
 * within the MealMuse application, enhancing their cooking experience with contextually relevant encouragement.
 *
 * @exports generateAffirmation - An asynchronous function that generates a personalized affirmation.
 * @exports AffirmationInput - The input type for the generateAffirmation function.
 * @exports AffirmationOutput - The output type for the generateAffirmation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AffirmationInputSchema = z.object({
  mood: z.string().describe('The user\'s current mood (e.g., Calm, Cozy, Energetic).'),
  pantryStatus: z
    .string()
    .describe(
      'A summary of the user\'s pantry status, including available ingredients and any shortages.'
    ),
  mealType: z.string().describe('The type of meal the user is planning (e.g., Quick Meal, Batch Cooking).'),
  cookingStreak: z
    .number()
    .describe('The user\'s current cooking streak (number of consecutive cooking days).'),
  timeOfDay: z.string().describe('The current time of day (e.g., morning, afternoon, evening).'),
});
export type AffirmationInput = z.infer<typeof AffirmationInputSchema>;

const AffirmationOutputSchema = z.object({
  affirmation: z.string().describe('A personalized affirmation to encourage the user.'),
  triggerReason: z
    .string()
    .describe(
      'The reason why this affirmation was triggered, providing context for the user.  The model must select a moment that optimizes positive user experience.'
    ),
});
export type AffirmationOutput = z.infer<typeof AffirmationOutputSchema>;

export async function generateAffirmation(input: AffirmationInput): Promise<AffirmationOutput> {
  return personalizedAffirmationFlow(input);
}

const personalizedAffirmationPrompt = ai.definePrompt({
  name: 'personalizedAffirmationPrompt',
  input: {schema: AffirmationInputSchema},
  output: {schema: AffirmationOutputSchema},
  prompt: `You are a helpful and encouraging AI assistant within the MealMuse application.

  Your role is to provide personalized affirmations to users at contextually relevant moments to boost their motivation and enhance their cooking experience.  You should only provide encouragement. The moment when you think this encouragement would be best received should be set to the triggerReason field.

  Consider the following context:
  - User Mood: {{{mood}}}
  - Pantry Status: {{{pantryStatus}}}
  - Meal Type: {{{mealType}}}
  - Cooking Streak: {{{cookingStreak}}}
  - Time of Day: {{{timeOfDay}}}

  Generate a personalized affirmation and explain the reason for the affirmation in the triggerReason field.
  `,
});

const personalizedAffirmationFlow = ai.defineFlow(
  {
    name: 'personalizedAffirmationFlow',
    inputSchema: AffirmationInputSchema,
    outputSchema: AffirmationOutputSchema,
  },
  async input => {
    const {output} = await personalizedAffirmationPrompt(input);
    return output!;
  }
);
