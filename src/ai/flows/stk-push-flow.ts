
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
    amount: z.number().int().describe('The integer amount to be charged.'),
    phoneNumber: z.string().describe('The M-PESA phone number to charge (e.g., 2547xxxxxxxx).'),
    transactionDesc: z.string().describe('A description for the transaction.'),
});
export type StkPushInput = z.infer<typeof StkPushInputSchema>;

const StkPushOutputSchema = z.object({
    success: z.boolean().describe('Whether the STK push was initiated successfully.'),
    error: z.string().optional().describe('The reason for failure, if any.'),
    message: z.string().optional().describe('A success or informational message from the provider.'),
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
            console.error("Payhero API credentials are not set in .env");
            return { success: false, error: 'Server configuration error.' };
        }

        const auth = Buffer.from(`${username}:${password}`).toString('base64');
        const url = 'https://api.payhero.co.ke/v1/mpesa/stk/push';
        
        // Generate a unique transaction ID as required by the documentation
        const transactionId = `PW${Date.now()}${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

        const payload = {
            account_id: '3115',
            amount: amount,
            phone_number: phoneNumber,
            transaction_id: transactionId,
            transaction_desc: transactionDesc,
            callback_url: 'https://pesawatch.com/api/payment-callback',
        };

        console.log('Sending STK Push payload:', JSON.stringify(payload, null, 2));

        try {
            const response = await axios.post(url, payload, {
                headers: {
                    'Authorization': `Basic ${auth}`,
                    'Content-Type': 'application/json',
                },
            });

            console.log('Payhero API Response:', JSON.stringify(response.data, null, 2));

            // According to Payhero docs, a 200 status can still contain business logic errors.
            // A successful initiation will have a `status` of `success` in the body.
            if (response.status === 200 && response.data?.status === 'success') {
                return { success: true, message: response.data.message || 'STK push initiated successfully.' };
            } else {
                // Capture error message from the API response body if it exists
                const errorMessage = response.data?.message || `API returned status ${response.status} with no message.`;
                return { success: false, error: errorMessage };
            }

        } catch (error) {
            console.error('STK Push API call failed:', error);
            if (axios.isAxiosError(error) && error.response) {
                // Log the detailed error response from Payhero
                console.error('Payhero Error Response Body:', error.response.data);
                const apiError = error.response.data?.message || 'An unknown error occurred with the payment provider.';
                return { success: false, error: apiError };
            }
            return { success: false, error: 'An unexpected server error occurred.' };
        }
    }
);
