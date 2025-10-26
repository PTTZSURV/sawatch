
'use server';
/**
 * @fileOverview A flow to award a referral bonus to a user.
 *
 * - awardReferral - A function that finds a user by referral code and awards them a bonus.
 * - AwardReferralInput - The input type for the awardReferral function.
 * - AwardReferralOutput - The return type for the awardReferral function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { getFirestore, collection, query, where, getDocs, updateDoc, doc, addDoc, serverTimestamp } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';

const AwardReferralInputSchema = z.object({
  referralCode: z.string().describe('The referral code used during signup.'),
  newUser: z.object({
      id: z.string(),
      name: z.string(),
  }).describe("The new user who just signed up.")
});
export type AwardReferralInput = z.infer<typeof AwardReferralInputSchema>;

const AwardReferralOutputSchema = z.object({
  success: z.boolean().describe('Whether the referral award was successful.'),
  reason: z.string().optional().describe('The reason for failure, if any.'),
});
export type AwardReferralOutput = z.infer<typeof AwardReferralOutputSchema>;

export async function awardReferral(input: AwardReferralInput): Promise<AwardReferralOutput> {
  return awardReferralFlow(input);
}


const awardReferralFlow = ai.defineFlow(
  {
    name: 'awardReferralFlow',
    inputSchema: AwardReferralInputSchema,
    outputSchema: AwardReferralOutputSchema,
  },
  async ({ referralCode, newUser }) => {
    try {
      const { firestore } = initializeFirebase();
      const usersRef = collection(firestore, 'users');

      // 1. Find the referrer by their referral code
      const q = query(usersRef, where('referralCode', '==', referralCode));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        return { success: false, reason: 'Referral code not found.' };
      }

      const referrerDoc = querySnapshot.docs[0];
      const referrerData = referrerDoc.data();

      // 2. Define the referral bonus
      const referralBonus = 30;

      // 3. Create the referral record
      const newReferral = {
        referredUserId: newUser.id,
        referredUserName: newUser.name,
        date: new Date().toISOString(),
        amount: referralBonus,
      };

      // 4. Add the referral record to the referrer's subcollection
      const referrerId = referrerDoc.id;
      const referralsColRef = collection(firestore, 'users', referrerId, 'referrals');
      await addDoc(referralsColRef, newReferral);

      // 5. Update the referrer's total referral earnings
      const newReferralEarnings = (referrerData.referralEarnings || 0) + referralBonus;
      await updateDoc(doc(firestore, 'users', referrerId), {
        referralEarnings: newReferralEarnings,
      });

      return { success: true };

    } catch (error) {
        console.error("Error in awardReferralFlow: ", error);
        return { success: false, reason: 'An internal error occurred.' };
    }
  }
);
