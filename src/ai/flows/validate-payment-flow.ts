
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
  message: z.string().describe('The M-PESA or other mobile money confirmation message.'),
  planName: z.string().describe('The name of the plan or service the user is trying to purchase (e.g., "Phone Verification").'),
  planPrice: z.string().describe('The price of the plan the user is trying to purchase.'),
  tillName: z.string().describe('The recipient name the payment should be made to (e.g., "Spesa Bulks").'),
});
export type ValidatePaymentInput = z.infer<typeof ValidatePaymentInputSchema>;

const ValidatePaymentOutputSchema = z.object({
  isValid: z.boolean().describe('Whether or not the payment message is valid for the given plan.'),
  transactionCode: z.string().describe('The unique transaction code from the message. Should be an empty string if not found.'),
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
Your task is to validate a mobile money payment confirmation message (like M-PESA, Airtel, MTN) and extract its unique transaction code.

A valid message must meet the following criteria:
1. It must be a legitimate mobile money confirmation message.
2. The recipient's name must be '{{{tillName}}}' or reference Payhero with Account ID 3115.
3. The amount paid must be equal to or greater than KShs {{{planPrice}}}. The currency must be in a Kenyan Shilling (Ksh, KES) equivalent.

Do NOT check for the plan name in the message. Only the amount and recipient name matter.

Analyze the following message and determine if it is valid based on these criteria.

Message:
"""
{{{message}}}
"""

First, extract the unique transaction code (e.g., TH13FP8WPN, RII21X4L9P, MP2407...). Set the 'transactionCode' field to this value. If no code is found, set it to an empty string.

Then, validate the message. If the message is not valid, provide a brief, user-friendly reason. For example, "The recipient name is incorrect.", "The amount paid is incorrect.", or "The message does not seem to be a valid payment confirmation."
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
      return { isValid: false, transactionCode: '', reason: 'Please enter your payment confirmation message.' };
    }
    const {output} = await prompt(input);
    return output!;
  }
);
