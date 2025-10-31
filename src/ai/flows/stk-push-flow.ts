
'use server';
/**
 * @fileOverview A flow to initiate an M-PESA STK push via the Payhero API.
 *
 * - requestStkPush - A function that triggers the STK push.
 * - StkPushInput - The input type for the requestStkPush function.
 * - StkPushOutput - The return type for the requestStkPush function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import axios from 'axios';

const StkPushInputSchema = z.object({
    amount: z.string().describe('The amount to be charged.'),
    phoneNumber: z.string().describe('The M-PESA phone number to charge (e.g., 2547xxxxxxxx).'),
    transactionDesc: z.string().describe('A description for the transaction.'),
});
export type StkPushInput = z.infer<typeof StkPushInputSchema>;

const StkPushOutputSchema = z.object({
    success: z.boolean().describe('Whether the STK push was initiated successfully.'),
    error: z.string().optional().describe('The reason for failure, if any.'),
});
export type StkPushOutput = z.infer<typeof StkPushOutputSchema>;


export async function requestStkPush(input: StkPushInput): Promise<StkPushOutput> {
    return stkPushFlow(input);
}


const stkPushFlow = ai.defineFlow(
    {
        name: 'stkPushFlow',
        inputSchema: StkPushInputSchema,
        outputSchema: StkPushOutputSchema,
    },
    async ({ amount, phoneNumber, transactionDesc }) => {
        const username = process.env.PAYHERO_API_USERNAME;
        const password = process.env.PAYHERO_API_PASSWORD;

        if (!username || !password) {
            console.error("Payhero API credentials are not set in .env.local");
            return { success: false, error: 'Server configuration error.' };
        }

        const auth = Buffer.from(`${username}:${password}`).toString('base64');
        const url = 'https://api.payhero.co.ke/v1/mpesa/stk/push';

        const payload = {
            account_id: 3115,
            amount: parseInt(amount, 10),
            phone_number: phoneNumber,
            transaction_desc: transactionDesc,
            callback_url: 'https://pesawatch.com/api/payment-callback', // A placeholder callback
        };

        try {
            const response = await axios.post(url, payload, {
                headers: {
                    'Authorization': `Basic ${auth}`,
                    'Content-Type': 'application/json',
                },
            });

            if (response.status === 200 && response.data) {
                // Payhero API success response might vary, adjust based on their documentation
                // Assuming success if we get a 200 OK.
                return { success: true };
            } else {
                // Handle non-200 responses that don't throw errors
                const errorMessage = response.data?.message || `API returned status ${response.status}`;
                return { success: false, error: errorMessage };
            }

        } catch (error) {
            console.error('STK Push API call failed:', error);
            if (axios.isAxiosError(error) && error.response) {
                 // Log the detailed error from Payhero
                console.error('Payhero Error Response:', error.response.data);
                const apiError = error.response.data?.message || 'An unknown error occurred with the payment provider.';
                return { success: false, error: apiError };
            }
            return { success: false, error: 'An unexpected server error occurred.' };
        }
    }
);
