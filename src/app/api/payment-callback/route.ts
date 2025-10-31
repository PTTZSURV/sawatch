import { NextResponse, type NextRequest } from 'next/server';

/**
 * Handles the incoming callback from the Payhero payment gateway.
 * @param request The incoming request from Payhero.
 * @returns A NextResponse to acknowledge receipt of the callback.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Log the entire callback body for debugging purposes.
    // In a production environment, you would use a proper logging service.
    console.log('Received Payhero Callback:', JSON.stringify(body, null, 2));

    // Here, you would typically:
    // 1. Verify the signature of the request to ensure it's from Payhero.
    // 2. Check the payment status (`success`, `failed`, etc.).
    // 3. If successful, find the user associated with the transaction.
    // 4. Update the user's account in Firestore (e.g., set `isPhoneVerified` to true or upgrade their plan).
    // 5. If the payment failed, you might log it or notify the user.

    // For now, we'll just acknowledge the request.
    // Payhero expects a 200 OK response to know the callback was received.
    return NextResponse.json({ message: 'Callback received successfully' }, { status: 200 });

  } catch (error) {
    console.error('Error processing Payhero callback:', error);
    // Return a server error status if something goes wrong.
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
