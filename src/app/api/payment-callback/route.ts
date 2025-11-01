
import { NextResponse, type NextRequest } from 'next/server';
import { initializeFirebase } from '@/firebase';
import { collection, query, where, getDocs, updateDoc, doc } from 'firebase/firestore';


/**
 * Handles the incoming callback from the Pesaflux payment gateway.
 * @param request The incoming request from Pesaflux.
 * @returns A NextResponse to acknowledge receipt of the callback.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Log the entire callback body for debugging purposes.
    console.log('Received Pesaflux Callback:', JSON.stringify(body, null, 2));
    
    const { success, transaction_request_id, status } = body;

    if (!transaction_request_id) {
        console.error("Callback is missing transaction_request_id");
        return NextResponse.json({ message: 'Callback received but missing ID' }, { status: 400 });
    }

    const { firestore } = initializeFirebase();
    const transactionsRef = collection(firestore, 'transactions');
    const q = query(transactionsRef, where("transaction_request_id", "==", transaction_request_id));
    
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      console.error(`Transaction with transaction_request_id ${transaction_request_id} not found.`);
      return NextResponse.json({ message: 'Transaction not found' }, { status: 404 });
    }

    // Assuming transaction_request_id is unique, so we take the first doc.
    const transactionDoc = querySnapshot.docs[0];
    const transactionDocRef = doc(firestore, 'transactions', transactionDoc.id);

    // Update the transaction status in Firestore
    await updateDoc(transactionDocRef, {
      status: status, // e.g., 'completed', 'failed'
      callbackData: body, // Store the full callback for auditing
      updatedAt: new Date().toISOString(),
    });

    if (success && status === 'completed') {
      console.log(`Transaction ${transaction_request_id} completed successfully.`);
      // TODO: Find the user associated with this transaction and update their account.
      // e.g., `const userRef = doc(firestore, 'users', transactionDoc.data().userId);`
      // `await updateDoc(userRef, { isPhoneVerified: true });` or update their plan.
    } else {
       console.log(`Transaction ${transaction_request_id} failed or has status: ${status}.`);
    }

    // Pesaflux expects a 200 OK response to know the callback was received.
    return NextResponse.json({ message: 'Callback processed successfully' }, { status: 200 });

  } catch (error) {
    console.error('Error processing Pesaflux callback:', error);
    // Return a server error status if something goes wrong.
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
