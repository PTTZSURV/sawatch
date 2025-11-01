
'use server';
/**
 * @fileOverview A flow to initiate an M-PESA STK push via the PesaFlux API.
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
        const apiKey = process.env.PESAFLUX_API_KEY;
        const email = process.env.PESAFLUX_EMAIL;

        if (!apiKey || !email) {
            console.error("PesaFlux API credentials are not set in .env file");
            return { success: false, error: 'Server configuration error.' };
        }
        
        const externalReference = `PW-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        const callbackUrl = 'https://pesawatch.com/api/payment-callback';

        const payload = {
          api_key: apiKey,
          email: email,
          amount: amount.toString(),
          msisdn: phoneNumber,
          reference: externalReference,
          callback_url: callbackUrl,
        };
        
        const url = 'https://api.pesaflux.co.ke/v1/initiatestk';
        console.log('Sending STK Push payload to PesaFlux:', JSON.stringify(payload, null, 2));

        try {
            const response = await axios.post(url, payload, {
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
            });

            console.log('PesaFlux API Response:', JSON.stringify(response.data, null, 2));
            const data = response.data;
            
            // PesaFlux returns success as a string "200"
            if (data.success === '200' || data.success === 200) {
                 try {
                    const { firestore } = initializeFirebase();
                    await addDoc(collection(firestore, 'transactions'), {
                        transaction_request_id: data.transaction_request_id,
                        status: 'pending',
                        amount: amount,
                        phone: phoneNumber,
                        email: email,
                        reference: externalReference,
                        description: transactionDesc,
                        createdAt: new Date().toISOString(),
                    });
                     console.log('Transaction stored in database:', data.transaction_request_id);
                } catch (dbError) {
                    console.error('Database insert error:', dbError);
                    // We don't fail the whole flow if DB write fails, but we log it.
                }

                return { 
                    success: true, 
                    message: 'Payment initiated successfully',
                    transaction_request_id: data.transaction_request_id,
                };

            } else {
                 const errorMessage = data.massage || data.message || 'Payment initiation failed';
                 console.error('PesaFlux error:', data);
                 return {
                    success: false,
                    error: errorMessage,
                };
            }

        } catch (error) {
            console.error('PesaFlux API call failed:', error);
            if (axios.isAxiosError(error) && error.response) {
                console.error('PesaFlux Error Response Body:', error.response.data);
                const apiError = error.response.data?.message || 'An unknown error occurred with the payment provider.';
                return { success: false, error: apiError };
            }
            return { success: false, error: 'An unexpected server error occurred.' };
        }
    }
);
