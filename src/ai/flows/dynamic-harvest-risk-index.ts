'use server';

/**
 * @fileOverview An AI-powered risk index for each harvest listing that evaluates drought, crop disease, and market volatility.
 *
 * - getHarvestRiskIndex - A function that returns the risk index for a given harvest.
 * - GetHarvestRiskIndexInput - The input type for the getHarvestRiskIndex function.
 * - GetHarvestRiskIndexOutput - The return type for the getHarvestRiskIndex function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GetHarvestRiskIndexInputSchema = z.object({
  cropType: z.string().describe('The type of crop being harvested.'),
  location: z.string().describe('The geographical location of the harvest.'),
  historicalYield: z.number().describe('The historical yield of the harvest in tons per hectare.'),
  marketVolatility: z.string().describe('The current market volatility for the crop (low, medium, high).'),
  soilType: z.string().describe('The type of soil the crop is grown on.'),
  weatherConditions: z.string().describe('The current weather conditions at the location.'),
});
export type GetHarvestRiskIndexInput = z.infer<typeof GetHarvestRiskIndexInputSchema>;

const GetHarvestRiskIndexOutputSchema = z.object({
  riskIndex: z.number().describe('A numerical risk index between 0 and 100, with 0 being the lowest risk and 100 being the highest risk.'),
  riskFactors: z.array(z.string()).describe('An array of risk factors that contribute to the risk index.'),
  recommendations: z.string().describe('Recommendations for mitigating the identified risks.'),
});
export type GetHarvestRiskIndexOutput = z.infer<typeof GetHarvestRiskIndexOutputSchema>;

export async function getHarvestRiskIndex(input: GetHarvestRiskIndexInput): Promise<GetHarvestRiskIndexOutput> {
  return getHarvestRiskIndexFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getHarvestRiskIndexPrompt',
  input: {schema: GetHarvestRiskIndexInputSchema},
  output: {schema: GetHarvestRiskIndexOutputSchema},
  prompt: `You are an AI assistant that helps investors assess the risk associated with funding a particular harvest.

You will be provided with the following information about the harvest:
- Crop Type: {{{cropType}}}
- Location: {{{location}}}
- Historical Yield: {{{historicalYield}}}
- Market Volatility: {{{marketVolatility}}}
- Soil Type: {{{soilType}}}
- Weather Conditions: {{{weatherConditions}}}

Based on this information, you will generate a risk index between 0 and 100, with 0 being the lowest risk and 100 being the highest risk. You will also identify the risk factors that contribute to the risk index and provide recommendations for mitigating the identified risks.

Ensure that the risk index, risk factors, and recommendations are tailored to the specific details of the harvest.

Output the result in JSON format.
`,
});

const getHarvestRiskIndexFlow = ai.defineFlow(
  {
    name: 'getHarvestRiskIndexFlow',
    inputSchema: GetHarvestRiskIndexInputSchema,
    outputSchema: GetHarvestRiskIndexOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
