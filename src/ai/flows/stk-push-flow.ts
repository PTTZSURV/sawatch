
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
import { getFirestore, collection, addDoc } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';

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
    transaction_request_id: z.string().optional().describe('The unique ID for the transaction request.'),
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
        const accountId = process.env.PAYHERO_ACCOUNT_ID;

        if (!username || !password || !accountId) {
            console.error("Payhero API credentials are not set in .env file");
            return { success: false, error: 'Server configuration error.' };
        }

        const transactionId = `PW-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        const callbackUrl = 'https://pesawatch.com/api/payment-callback';

        const payload = {
            phone_number: phoneNumber,
            amount: amount,
            account_id: accountId,
            transaction_id: transactionId,
            callback_url: callbackUrl,
            transaction_desc: transactionDesc
        };

        const url = 'https://api.payhero.co.ke/v1/mpesa/stk/push';
        console.log('Sending STK Push payload to Payhero:', JSON.stringify(payload, null, 2));

        try {
            const response = await axios.post(url, payload, {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Basic ${Buffer.from(`${username}:${password}`).toString('base64')}`
                },
            });

            console.log('Payhero API Response:', JSON.stringify(response.data, null, 2));
            const data = response.data;

            // Assuming Payhero returns a 200 OK for successful initiation
            if (response.status === 200 && data) {
                 try {
                    const { firestore } = initializeFirebase();
                    await addDoc(collection(firestore, 'transactions'), {
                        transaction_request_id: transactionId, // Use our generated ID
                        status: 'pending',
                        amount: amount,
                        phone: phoneNumber,
                        reference: transactionId,
                        description: transactionDesc,
                        createdAt: new Date().toISOString(),
                    });
                     console.log('Transaction stored in database:', transactionId);
                } catch (dbError) {
                    console.error('Database insert error:', dbError);
                    // We don't fail the whole flow if DB write fails, but we log it.
                }

                return {
                    success: true,
                    message: 'Payment initiated successfully. Please check your phone.',
                    transaction_request_id: transactionId,
                };

            } else {
                 const errorMessage = data?.message || 'Payment initiation failed';
                 console.error('Payhero error:', data);
                 return {
                    success: false,
                    error: errorMessage,
                };
            }

        } catch (error) {
            console.error('Payhero API call failed:', error);
            if (axios.isAxiosError(error) && error.response) {
                console.error('Payhero Error Response Body:', error.response.data);
                const apiError = error.response.data?.message || 'An unknown error occurred with the payment provider.';
                return { success: false, error: apiError };
            }
            return { success: false, error: 'An unexpected server error occurred.' };
        }
    }
);
