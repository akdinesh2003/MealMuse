'use server';

/**
 * @fileOverview AI flow for suggesting recipes based on mood and pantry ingredients.
 *
 * - suggestRecipes - A function that suggests recipes based on mood and available ingredients.
 * - MoodBasedRecipeSuggestionsInput - The input type for the suggestRecipes function.
 * - MoodBasedRecipeSuggestionsOutput - The return type for the suggestRecipes function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MoodBasedRecipeSuggestionsInputSchema = z.object({
  mood: z
    .string()
    .describe('The current mood of the user (e.g., happy, sad, energetic).'),
  pantryIngredients: z
    .array(z.string())
    .describe('A list of ingredients currently available in the user\'s pantry.'),
  flavorTags: z
    .array(z.string())
    .describe('A list of desired flavors for the meal (e.g., Spicy, Sweet, Savory).'),
  dietFilters: z
    .array(z.string())
    .describe('A list of dietary restrictions (e.g., Vegan, Gluten-Free, High-Protein).'),
});
export type MoodBasedRecipeSuggestionsInput = z.infer<
  typeof MoodBasedRecipeSuggestionsInputSchema
>;

const MoodBasedRecipeSuggestionsOutputSchema = z.object({
  recipes: z
    .array(z.string())
    .describe(
      'A list of suggested recipes that match the user\'s mood, pantry ingredients, flavor tags, and dietary restrictions.'
    ),
});
export type MoodBasedRecipeSuggestionsOutput = z.infer<
  typeof MoodBasedRecipeSuggestionsOutputSchema
>;

export async function suggestRecipes(
  input: MoodBasedRecipeSuggestionsInput
): Promise<MoodBasedRecipeSuggestionsOutput> {
  return moodBasedRecipeSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'moodBasedRecipeSuggestionsPrompt',
  input: {schema: MoodBasedRecipeSuggestionsInputSchema},
  output: {schema: MoodBasedRecipeSuggestionsOutputSchema},
  prompt: `You are a personal meal assistant. Suggest recipes based on the user's current mood, available pantry ingredients, desired flavor tags, and dietary restrictions.

  Mood: {{{mood}}}
  Pantry Ingredients: {{#each pantryIngredients}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
  Flavor Tags: {{#each flavorTags}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
  Dietary Restrictions: {{#each dietFilters}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}

  Suggest recipes that utilize the available pantry ingredients and match the specified flavor tags and dietary restrictions, while also aligning with the user's mood. The response should only contain a list of suggested recipes.
  `,
});

const moodBasedRecipeSuggestionsFlow = ai.defineFlow(
  {
    name: 'moodBasedRecipeSuggestionsFlow',
    inputSchema: MoodBasedRecipeSuggestionsInputSchema,
    outputSchema: MoodBasedRecipeSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
