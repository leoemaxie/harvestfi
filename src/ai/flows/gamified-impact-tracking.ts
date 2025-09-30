'use server';
/**
 * @fileOverview An AI agent that creates a gamified impact report for investors.
 *
 * - generateImpactReport - A function that generates the impact report.
 * - GenerateImpactReportInput - The input type for the generateImpactReport function.
 * - GenerateImpactReportOutput - The return type for the generateImpactReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateImpactReportInputSchema = z.object({
  hectaresFunded: z
    .number()
    .describe('The number of hectares of farmland funded by the investor.'),
  cropType: z.string().describe('The type of crop being grown.'),
  familiesSustained: z
    .number()
    .describe('The number of families sustained by the investment.'),
});
export type GenerateImpactReportInput = z.infer<
  typeof GenerateImpactReportInputSchema
>;

const GenerateImpactReportOutputSchema = z.object({
  impactReport: z
    .string()
    .describe(
      'A gamified impact report with a storytelling layer and simple infographics.'
    ),
});
export type GenerateImpactReportOutput = z.infer<
  typeof GenerateImpactReportOutputSchema
>;

export async function generateImpactReport(
  input: GenerateImpactReportInput
): Promise<GenerateImpactReportOutput> {
  return generateImpactReportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateImpactReportPrompt',
  input: {schema: GenerateImpactReportInputSchema},
  output: {schema: GenerateImpactReportOutputSchema},
  prompt: `You are an AI assistant that generates engaging and gamified impact reports for investors.

  Based on the following data, create a short, storytelling-based impact report with simple infographic elements to highlight the real-world benefits of the investment:

  - Hectares of farmland funded: {{{hectaresFunded}}}
  - Type of crop grown: {{{cropType}}}
  - Number of families sustained: {{{familiesSustained}}}

  The report should be investor-friendly and emphasize the tangible impact of their contribution. Use creative language and visual metaphors to make the report more appealing and understandable. For example, you can say:
  "Thanks to your investment, {{hectaresFunded}} hectares of land are now flourishing with {{cropType}}, providing sustenance and livelihoods for {{familiesSustained}} families."
  `,
});

const generateImpactReportFlow = ai.defineFlow(
  {
    name: 'generateImpactReportFlow',
    inputSchema: GenerateImpactReportInputSchema,
    outputSchema: GenerateImpactReportOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
