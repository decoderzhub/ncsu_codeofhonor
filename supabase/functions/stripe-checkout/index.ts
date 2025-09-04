import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import Stripe from 'npm:stripe@17.7.0';
import { createClient } from 'npm:@supabase/supabase-js@2.49.1';

const supabase = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '');
const stripeSecret = Deno.env.get('STRIPE_SECRET_KEY')!;

// Helper function to create responses with CORS headers
function corsResponse(body: string | object | null, status = 200) {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': '*',
  };

  // For 204 No Content, don't include Content-Type or body
  if (status === 204) {
    return new Response(null, { status, headers });
  }

  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...headers,
      'Content-Type': 'application/json',
    },
  });
}

Deno.serve(async (req) => {
  try {
    if (req.method === 'OPTIONS') {
      return corsResponse({}, 204);
    }

    if (req.method !== 'POST') {
      return corsResponse({ error: 'Method not allowed' }, 405);
    }

    // Debug logging
    console.log('🔍 Environment check:');
    console.log('SUPABASE_URL:', Deno.env.get('SUPABASE_URL') ? 'Set' : 'Missing');
    console.log('SUPABASE_SERVICE_ROLE_KEY:', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ? 'Set' : 'Missing');
    console.log('STRIPE_SECRET_KEY:', stripeSecret ? `Set (${stripeSecret.substring(0, 7)}...)` : 'Missing');

    if (!stripeSecret) {
      console.error('❌ STRIPE_SECRET_KEY is missing');
      return corsResponse({ error: 'Stripe configuration missing' }, 500);
    }

    const stripe = new Stripe(stripeSecret, {
      appInfo: {
        name: 'CodeOfHonor.ai',
        version: '1.0.0',
      },
    });

    const { price_id, success_url, cancel_url, mode } = await req.json();

    console.log('📝 Request data:', { price_id, success_url, cancel_url, mode });

    const error = validateParameters(
      { price_id, success_url, cancel_url, mode },
      {
        cancel_url: 'string',
        price_id: 'string',
        success_url: 'string',
        mode: { values: ['payment', 'subscription'] },
      },
    );

    if (error) {
      console.error('❌ Validation error:', error);
      return corsResponse({ error }, 400);
    }

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      console.error('❌ No authorization header');
      return corsResponse({ error: 'Authorization header required' }, 401);
    }

    const token = authHeader.replace('Bearer ', '');
    console.log('🔑 Auth token:', token ? `${token.substring(0, 10)}...` : 'Missing');

    const {
      data: { user },
      error: getUserError,
    } = await supabase.auth.getUser(token);

    if (getUserError) {
      console.error('❌ Auth error:', getUserError);
      return corsResponse({ error: 'Failed to authenticate user' }, 401);
    }

    if (!user) {
      console.error('❌ No user found');
      return corsResponse({ error: 'User not found' }, 404);
    }

    console.log('✅ User authenticated:', user.email);

    const { data: customer, error: getCustomerError } = await supabase
      .from('stripe_customers')
      .select('customer_id')
      .eq('user_id', user.id)
      .is('deleted_at', null)
      .maybeSingle();

    if (getCustomerError) {
      console.error('❌ Customer fetch error:', getCustomerError);
      return corsResponse({ error: 'Failed to fetch customer information' }, 500);
    }

    let customerId;

    if (!customer || !customer.customer_id) {
      console.log('🆕 Creating new Stripe customer');
      
      try {
        const newCustomer = await stripe.customers.create({
          email: user.email,
          metadata: {
            userId: user.id,
          },
        });

        console.log(`✅ Created Stripe customer: ${newCustomer.id}`);

        const { error: createCustomerError } = await supabase.from('stripe_customers').insert({
          user_id: user.id,
          customer_id: newCustomer.id,
        });

        if (createCustomerError) {
          console.error('❌ Customer DB insert error:', createCustomerError);
          await stripe.customers.del(newCustomer.id);
          return corsResponse({ error: 'Failed to create customer mapping' }, 500);
        }

        if (mode === 'subscription') {
          const { error: createSubscriptionError } = await supabase.from('stripe_subscriptions').insert({
            customer_id: newCustomer.id,
            status: 'not_started',
          });

          if (createSubscriptionError) {
            console.error('❌ Subscription DB insert error:', createSubscriptionError);
            await stripe.customers.del(newCustomer.id);
            return corsResponse({ error: 'Unable to save the subscription in the database' }, 500);
          }
        }

        customerId = newCustomer.id;
      } catch (stripeError: any) {
        console.error('❌ Stripe customer creation error:', stripeError);
        return corsResponse({ error: `Stripe error: ${stripeError.message}` }, 500);
      }
    } else {
      customerId = customer.customer_id;
      console.log('✅ Using existing customer:', customerId);

      if (mode === 'subscription') {
        const { data: subscription, error: getSubscriptionError } = await supabase
          .from('stripe_subscriptions')
          .select('status')
          .eq('customer_id', customerId)
          .maybeSingle();

        if (getSubscriptionError) {
          console.error('❌ Subscription fetch error:', getSubscriptionError);
          return corsResponse({ error: 'Failed to fetch subscription information' }, 500);
        }

        if (!subscription) {
          const { error: createSubscriptionError } = await supabase.from('stripe_subscriptions').insert({
            customer_id: customerId,
            status: 'not_started',
          });

          if (createSubscriptionError) {
            console.error('❌ Subscription creation error:', createSubscriptionError);
            return corsResponse({ error: 'Failed to create subscription record for existing customer' }, 500);
          }
        }
      }
    }

    console.log('🛒 Creating checkout session...');
    console.log('Customer ID:', customerId);
    console.log('Price ID:', price_id);
    console.log('Mode:', mode);

    try {
      // Create Checkout Session
      const session = await stripe.checkout.sessions.create({
        customer: customerId,
        payment_method_types: ['card'],
        line_items: [
          {
            price: price_id,
            quantity: 1,
          },
        ],
        mode,
        success_url,
        cancel_url,
      });

      console.log(`✅ Checkout session created: ${session.id}`);
      console.log('Session URL:', session.url);

      return corsResponse({ 
        sessionId: session.id, 
        url: session.url,
        success: true 
      });

    } catch (stripeError: any) {
      console.error('❌ Stripe checkout session error:', stripeError);
      return corsResponse({ 
        error: `Failed to create checkout session: ${stripeError.message}`,
        details: stripeError.type || 'unknown_error'
      }, 500);
    }

  } catch (error: any) {
    console.error(`❌ Unexpected error: ${error.message}`);
    console.error('Stack:', error.stack);
    return corsResponse({ 
      error: error.message || 'Internal server error',
      type: 'unexpected_error'
    }, 500);
  }
});

type ExpectedType = 'string' | { values: string[] };
type Expectations<T> = { [K in keyof T]: ExpectedType };

function validateParameters<T extends Record<string, any>>(values: T, expected: Expectations<T>): string | undefined {
  for (const parameter in values) {
    const expectation = expected[parameter];
    const value = values[parameter];

    if (expectation === 'string') {
      if (value == null) {
        return `Missing required parameter ${parameter}`;
      }
      if (typeof value !== 'string') {
        return `Expected parameter ${parameter} to be a string got ${JSON.stringify(value)}`;
      }
    } else {
      if (!expectation.values.includes(value)) {
        return `Expected parameter ${parameter} to be one of ${expectation.values.join(', ')}`;
      }
    }
  }

  return undefined;
}