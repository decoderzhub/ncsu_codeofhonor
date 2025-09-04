import { loadStripe } from '@stripe/stripe-js';
import { products } from '../stripe-config';
import { supabase } from './supabase';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

export async function createCheckoutSession(priceId: string) {
  const product = products.find((p) => p.priceId === priceId);

  if (!product) {
    throw new Error('Invalid price ID');
  }

  const stripe = await stripePromise;
  if (!stripe) {
    throw new Error('Stripe failed to load');
  }

  // Get the current session instead of relying on localStorage
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  
  if (sessionError || !session?.access_token) {
    console.error('❌ No valid session found:', sessionError);
    throw new Error('Please sign in again to continue');
  }

  console.log('🔄 Creating checkout session for:', product.name);
  console.log('🔑 Using fresh session token:', session.access_token.substring(0, 10) + '...');

  try {
    const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/stripe-checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({
        price_id: priceId,
        success_url: `${window.location.origin}/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${window.location.origin}/pricing`,
        mode: product.mode,
      }),
    });

    console.log('📡 Response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Server response error:', errorText);
      
      let errorData;
      try {
        errorData = JSON.parse(errorText);
      } catch {
        errorData = { error: errorText };
      }
      
      // Handle specific JWT errors
      if (response.status === 401) {
        throw new Error('Your session has expired. Please sign in again.');
      }
      
      throw new Error(errorData.error || `Server error: ${response.status}`);
    }

    const data = await response.json();
    console.log('📦 Response data:', data);

    const { sessionId, url, error } = data;

    if (error) {
      throw new Error(error);
    }

    // Check if we have either a URL or sessionId before proceeding
    if (!url && !sessionId) {
      console.error('❌ Invalid response from server:', data);
      throw new Error('Server did not return a valid checkout session or redirect URL');
    }

    if (url) {
      console.log('🔗 Redirecting to Stripe URL:', url);
      window.location.href = url;
      return;
    }

    // Only call redirectToCheckout if we have a valid sessionId
    if (sessionId) {
      console.log('🔗 Redirecting to checkout with session ID:', sessionId);
      const { error: stripeError } = await stripe.redirectToCheckout({ sessionId });

      if (stripeError) {
        throw new Error(stripeError.message);
      }
    }
  } catch (error: any) {
    console.error('❌ Checkout error:', error);
    throw error;
  }
}