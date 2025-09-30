'use server';
/**
 * @fileOverview An AI advisor for farmer profile creation, suggesting realistic funding goals.
 *
 * - getFundingGoals - A function that suggests funding goals based on farmer's input.
 * - FundingGoalsInput - The input type for the getFundingGoals function.
 * - FundingGoalsOutput - The return type for the getFundingGoals function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FundingGoalsInputSchema = z.object({
  crop: z.string().describe('The type of crop being cultivated.'),
  soilType: z.string().describe('The type of soil on the farm.'),
  historicalYield: z.number().describe('The historical yield of the crop in kg/hectare.'),
  weatherData: z.string().describe('Recent weather data for the farm location.'),
});
export type FundingGoalsInput = z.infer<typeof FundingGoalsInputSchema>;

const FundingGoalsOutputSchema = z.object({
  suggestedFundingGoal: z
    .number()
    .describe('The suggested funding goal in USD based on the provided data.'),
  reasoning: z.string().describe('The reasoning behind the suggested funding goal.'),
});
export type FundingGoalsOutput = z.infer<typeof FundingGoalsOutputSchema>;

export async function getFundingGoals(input: FundingGoalsInput): Promise<FundingGoalsOutput> {
  return getFundingGoalsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'fundingGoalsPrompt',
  input: {schema: FundingGoalsInputSchema},
  output: {schema: FundingGoalsOutputSchema},
  prompt: `You are an AI advisor helping farmers determine realistic funding goals for their tokenization efforts.

  Based on the following information, suggest a funding goal in USD and explain your reasoning:

  Crop Type: {{{crop}}}
  Soil Type: {{{soilType}}}
  Historical Yield: {{{historicalYield}}} kg/hectare
  Weather Data: {{{weatherData}}}

  Consider factors such as typical market prices for the crop, potential risks, and the farmer's historical performance.
  Provide a single number (without additional text) for suggestedFundingGoal.
  Provide a short (one or two sentences) for reasoning.
  `,
});

const getFundingGoalsFlow = ai.defineFlow(
  {
    name: 'getFundingGoalsFlow',
    inputSchema: FundingGoalsInputSchema,
    outputSchema: FundingGoalsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
