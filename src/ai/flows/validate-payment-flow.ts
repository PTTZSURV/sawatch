
'use server';
/**
 * @fileOverview A payment validation AI agent.
 *
 * - validatePayment - A function that handles the M-PESA payment validation process.
 * - ValidatePaymentInput - The input type for the validatePayment function.
 * - ValidatePaymentOutput - The return type for the validatePayment function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ValidatePaymentInputSchema = z.object({
  message: z.string().describe('The M-PESA confirmation message.'),
  planName: z.string().describe('The name of the plan the user is trying to purchase.'),
  planPrice: z.string().describe('The price of the plan the user is trying to purchase.'),
  tillName: z.string().describe('The M-PESA Till Name the payment should be made to.'),
});
export type ValidatePaymentInput = z.infer<typeof ValidatePaymentInputSchema>;

const ValidatePaymentOutputSchema = z.object({
  isValid: z.boolean().describe('Whether or not the payment message is valid for the given plan.'),
  reason: z.string().describe('The reason why the payment is invalid. Empty if valid.'),
});
export type ValidatePaymentOutput = z.infer<typeof ValidatePaymentOutputSchema>;

export async function validatePayment(input: ValidatePaymentInput): Promise<ValidatePaymentOutput> {
  return validatePaymentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'validatePaymentPrompt',
  input: {schema: ValidatePaymentInputSchema},
  output: {schema: ValidatePaymentOutputSchema},
  prompt: `You are a payment validation expert for a service called PesaWatch.
Your task is to validate an M-PESA payment confirmation message.

A valid message must meet the following criteria:
1. It must be a legitimate M-PESA confirmation message.
2. The merchant name must be '{{{tillName}}}'.
3. The amount paid must be exactly Kshs {{{planPrice}}}. The currency must be Kshs.

Do NOT check for the plan name in the message. Only the amount and merchant name matter.

Analyze the following message and determine if it is valid based on these criteria.

M-PESA Message:
"""
{{{message}}}
"""

If the message is not valid, provide a brief, user-friendly reason. For example, "The merchant name is incorrect.", "The amount paid is incorrect for the selected plan.", or "The message does not seem to be a valid M-PESA confirmation."
If the message is valid, set isValid to true and the reason to an empty string.
`,
});

const validatePaymentFlow = ai.defineFlow(
  {
    name: 'validatePaymentFlow',
    inputSchema: ValidatePaymentInputSchema,
    outputSchema: ValidatePaymentOutputSchema,
  },
  async (input) => {
    if (!input.message) {
      return { isValid: false, reason: 'Please enter your M-PESA confirmation message.' };
    }
    const {output} = await prompt(input);
    return output!;
  }
);
