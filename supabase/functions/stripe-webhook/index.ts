import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import Stripe from 'npm:stripe@17.7.0';
import { createClient } from 'npm:@supabase/supabase-js@2.49.1';

const stripeSecret = Deno.env.get('STRIPE_SECRET_KEY')!;
const stripeWebhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET')!;
const stripe = new Stripe(stripeSecret, {
  appInfo: {
    name: 'CodeOfHonor.ai',
    version: '1.0.0',
  },
});

const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

// Price ID to payment status mapping
const PRICE_TO_PAYMENT_STATUS: { [key: string]: string } = {
  'price_1RQ6w1Q5mqf5daDJyKBclAuK': 'basic_launch',      // Basic Launch - $199
  'price_1RQ6xQQ5mqf5daDJfR87ONe5': 'business_builder',  // Business Builder - $349
  'price_1RQ73FQ5mqf5daDJx6Z3GCvz': 'mission_critical',  // Mission Critical - $699
  'price_1Rge20Q5mqf5daDJr3EOkGWM': 'free_plan',         // No Site Left Behind - $49.99/month
};

Deno.serve(async (req) => {
  try {
    // Handle OPTIONS request for CORS preflight
    if (req.method === 'OPTIONS') {
      return new Response(null, { status: 204 });
    }

    if (req.method !== 'POST') {
      return new Response('Method not allowed', { status: 405 });
    }

    // get the signature from the header
    const signature = req.headers.get('stripe-signature');

    if (!signature) {
      return new Response('No signature found', { status: 400 });
    }

    // get the raw body
    const body = await req.text();

    // verify the webhook signature
    let event: Stripe.Event;

    try {
      event = await stripe.webhooks.constructEventAsync(body, signature, stripeWebhookSecret);
    } catch (error: any) {
      console.error(`Webhook signature verification failed: ${error.message}`);
      return new Response(`Webhook signature verification failed: ${error.message}`, { status: 400 });
    }

    console.log(`🔔 Webhook event received: ${event.type}`);

    EdgeRuntime.waitUntil(handleEvent(event));

    return Response.json({ received: true });
  } catch (error: any) {
    console.error('Error processing webhook:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

async function handleEvent(event: Stripe.Event) {
  const stripeData = event?.data?.object ?? {};

  if (!stripeData) {
    console.log('❌ No data in webhook event');
    return;
  }

  if (!('customer' in stripeData)) {
    console.log('❌ No customer in webhook event');
    return;
  }

  const { customer: customerId } = stripeData;

  if (!customerId || typeof customerId !== 'string') {
    console.error(`❌ No customer received on event: ${JSON.stringify(event)}`);
    return;
  }

  console.log(`🔄 Processing event for customer: ${customerId}`);

  // Handle checkout session completed
  if (event.type === 'checkout.session.completed') {
    const session = stripeData as Stripe.Checkout.Session;
    const { mode, payment_status } = session;

    console.log(`📦 Checkout session completed - Mode: ${mode}, Payment Status: ${payment_status}`);

    if (mode === 'subscription') {
      console.log('🔄 Processing subscription checkout');
      await syncCustomerFromStripe(customerId);
    } else if (mode === 'payment' && payment_status === 'paid') {
      console.log('💰 Processing one-time payment');
      await handleOneTimePayment(session, customerId);
    }
  }

  // Handle subscription events
  if (event.type.startsWith('customer.subscription.') || event.type.startsWith('invoice.')) {
    console.log('🔄 Processing subscription event');
    await syncCustomerFromStripe(customerId);
  }

  // Handle payment intent succeeded for one-time payments
  if (event.type === 'payment_intent.succeeded' && event.data.object.invoice === null) {
    const paymentIntent = stripeData as Stripe.PaymentIntent;
    console.log('💳 Payment intent succeeded for one-time payment');
    
    // Get the checkout session to get more details
    const sessions = await stripe.checkout.sessions.list({
      payment_intent: paymentIntent.id,
      limit: 1,
    });

    if (sessions.data.length > 0) {
      await handleOneTimePayment(sessions.data[0], customerId);
    }
  }
}

async function handleOneTimePayment(session: Stripe.Checkout.Session, customerId: string) {
  try {
    const {
      id: checkout_session_id,
      payment_intent,
      amount_subtotal,
      amount_total,
      currency,
      payment_status,
    } = session;

    console.log(`💰 Processing one-time payment for session: ${checkout_session_id}`);

    // Get the line items to determine which product was purchased
    const lineItems = await stripe.checkout.sessions.listLineItems(checkout_session_id, {
      expand: ['data.price'],
    });

    let priceId = '';
    if (lineItems.data.length > 0 && lineItems.data[0].price) {
      priceId = lineItems.data[0].price.id;
    }

    console.log(`🏷️ Price ID: ${priceId}`);

    // Insert the order into the stripe_orders table
    const { error: orderError } = await supabase.from('stripe_orders').upsert({
      checkout_session_id,
      payment_intent_id: payment_intent,
      customer_id: customerId,
      amount_subtotal,
      amount_total,
      currency,
      payment_status,
      status: 'completed',
    }, {
      onConflict: 'checkout_session_id'
    });

    if (orderError) {
      console.error('❌ Error inserting/updating order:', orderError);
      return;
    }

    console.log('✅ Order record created/updated successfully');

    // Update user's payment status based on the price ID
    const paymentStatus = PRICE_TO_PAYMENT_STATUS[priceId];
    
    if (paymentStatus && paymentStatus !== 'subscription') {
      console.log(`🔄 Updating user payment status to: ${paymentStatus}`);
      
      // Get the user ID from the customer mapping
      const { data: customerData, error: customerError } = await supabase
        .from('stripe_customers')
        .select('user_id')
        .eq('customer_id', customerId)
        .single();

      if (customerError || !customerData) {
        console.error('❌ Error finding user for customer:', customerError);
        return;
      }

      // Update the user's payment status
      const { error: updateError } = await supabase
        .from('user_profiles')
        .update({
          payment_status: paymentStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', customerData.user_id);

      if (updateError) {
        console.error('❌ Error updating user payment status:', updateError);
        return;
      }

      console.log(`✅ User payment status updated to: ${paymentStatus}`);
    } else {
      console.log(`⚠️ No payment status mapping found for price ID: ${priceId}`);
    }

    console.log(`✅ Successfully processed one-time payment for session: ${checkout_session_id}`);
  } catch (error) {
    console.error('❌ Error processing one-time payment:', error);
  }
}

// based on the excellent https://github.com/t3dotgg/stripe-recommendations
async function syncCustomerFromStripe(customerId: string) {
  try {
    console.log(`🔄 Syncing customer from Stripe: ${customerId}`);
    
    // fetch latest subscription data from Stripe
    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
      limit: 1,
      status: 'all',
      expand: ['data.default_payment_method'],
    });

    if (subscriptions.data.length === 0) {
      console.log(`ℹ️ No subscriptions found for customer: ${customerId}`);
      const { error: noSubError } = await supabase.from('stripe_subscriptions').upsert(
        {
          customer_id: customerId,
          status: 'not_started',
        },
        {
          onConflict: 'customer_id',
        },
      );

      if (noSubError) {
        console.error('❌ Error updating subscription status:', noSubError);
        throw new Error('Failed to update subscription status in database');
      }
      return;
    }

    // assumes that a customer can only have a single subscription
    const subscription = subscriptions.data[0];

    console.log(`📋 Subscription status: ${subscription.status}`);

    // store subscription state
    const { error: subError } = await supabase.from('stripe_subscriptions').upsert(
      {
        customer_id: customerId,
        subscription_id: subscription.id,
        price_id: subscription.items.data[0].price.id,
        current_period_start: subscription.current_period_start,
        current_period_end: subscription.current_period_end,
        cancel_at_period_end: subscription.cancel_at_period_end,
        ...(subscription.default_payment_method && typeof subscription.default_payment_method !== 'string'
          ? {
              payment_method_brand: subscription.default_payment_method.card?.brand ?? null,
              payment_method_last4: subscription.default_payment_method.card?.last4 ?? null,
            }
          : {}),
        status: subscription.status,
      },
      {
        onConflict: 'customer_id',
      },
    );

    if (subError) {
      console.error('❌ Error syncing subscription:', subError);
      throw new Error('Failed to sync subscription in database');
    }
    
    console.log(`✅ Successfully synced subscription for customer: ${customerId}`);
  } catch (error) {
    console.error(`❌ Failed to sync subscription for customer ${customerId}:`, error);
    throw error;
  }
}