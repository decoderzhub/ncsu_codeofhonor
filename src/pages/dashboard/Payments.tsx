import React from 'react';
import { Check, CreditCard, Star, Shield, Calendar, DollarSign } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useSubscription } from '../../hooks/useSubscription';
import { useOrders } from '../../hooks/useOrders';
import { createCheckoutSession } from '../../lib/stripe';
import { products } from '../../stripe-config';
import ProtectedContent from '../../components/ProtectedContent';
import Button from '../../components/Button';

const Payments: React.FC = () => {
  const { user } = useAuth();
  const { subscription, loading: subscriptionLoading, hasActiveSubscription, getSubscriptionPlan } = useSubscription();
  const { orders, loading: ordersLoading, formatAmount } = useOrders();

  // Redirect admins away from payments page
  if (user?.role === 'admin') {
    return (
      <ProtectedContent requireEmailVerification={true}>
        <div className="text-center py-12">
          <Shield className="mx-auto h-12 w-12 text-purple-500" />
          <h3 className="mt-2 text-lg font-medium text-gray-900">Admin Account</h3>
          <p className="mt-1 text-sm text-gray-500">
            As an administrator, you have full access to all features without requiring a payment plan.
          </p>
          <div className="mt-6">
            <Button variant="primary" to="/dashboard/projects">
              View Projects
            </Button>
          </div>
        </div>
      </ProtectedContent>
    );
  }

  const handleSelectPlan = async (priceId: string) => {
    try {
      console.log('🛒 Starting checkout for price ID:', priceId);
      await createCheckoutSession(priceId);
    } catch (error: any) {
      console.error('❌ Checkout error:', error);
      
      // Show user-friendly error messages
      if (error.message.includes('session has expired') || error.message.includes('sign in again')) {
        alert('Your session has expired. Please refresh the page and sign in again.');
        window.location.reload();
      } else {
        alert(`Payment error: ${error.message}`);
      }
    }
  };

  const getCurrentPlanName = (paymentStatus: string) => {
    switch (paymentStatus) {
      case 'basic_launch':
        return 'Basic Launch';
      case 'business_builder':
        return 'Business Builder';
      case 'mission_critical':
        return 'Mission Critical';
      default:
        return 'No Plan Selected';
    }
  };

  const isCurrentPlan = (productName: string) => {
    const planMapping: { [key: string]: string } = {
      'Basic Launch': 'basic_launch',
      'Business Builder': 'business_builder',
      'Mission Critical': 'mission_critical'
    };
    return planMapping[productName] === user?.paymentStatus;
  };

  const planFeatures = {
    'Basic Launch': [
      'AI-Generated Website (5 pages)',
      'Up to 3 Revisions',
      'Domain Setup Assistance',
      'Basic SEO Optimization',
      'Hosting Setup',
      'Basic Training Session',
      'Veterans Discount'
    ],
    'Business Builder': [
      'AI-Generated Website (10 pages)',
      'Up to 6 Revisions',
      'Domain Setup Assistance',
      'Advanced SEO Optimization',
      'Hosting Setup & Management',
      'Personalized Training Session',
      'Veterans Discount',
      'Advanced Customizations',
      'E-commerce Features',
      'Business Email Setup'
    ],
    'Mission Critical': [
      'AI-Generated Website (Unlimited pages)',
      'Unlimited Revisions',
      'Domain Setup Assistance',
      'Premium SEO Optimization',
      'Hosting Setup & Priority Management',
      'Multiple Training Sessions',
      'Veterans Discount',
      'Advanced Customizations',
      'E-commerce Features',
      'Business Email Setup',
      'Premium Support'
    ],
    'No Site Left Behind': [
      'Monthly website maintenance',
      'Security updates & monitoring',
      'Performance optimization',
      'Up to 30 minutes direct support',
      'Priority email support',
      'Monthly backup verification',
      'Content updates assistance',
      'Technical troubleshooting'
    ]
  };

  return (
    <ProtectedContent requireEmailVerification={true}>
      <div>
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-2">Payment Plans & History</h2>
          <p className="text-gray-600">
            Manage your subscriptions and view your purchase history.
          </p>
        </div>

        {/* Current Plan Status */}
        <div className="mb-8 p-6 bg-primary-50 border border-primary-200 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-primary-900">Current Plan</h3>
              <p className="text-primary-700">
                {getCurrentPlanName(user?.paymentStatus || 'unpaid')}
              </p>
              {hasActiveSubscription() && (
                <p className="text-sm text-primary-600 mt-1">
                  Active Subscription: {getSubscriptionPlan()}
                </p>
              )}
            </div>
            <div className="flex items-center">
              {user?.paymentStatus !== 'unpaid' || hasActiveSubscription() ? (
                <div className="flex items-center text-green-600">
                  <Check className="h-5 w-5 mr-2" />
                  <span className="font-medium">Active</span>
                </div>
              ) : (
                <div className="text-yellow-600 font-medium">
                  No Active Plan
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Subscription Status */}
        {!subscriptionLoading && subscription && (
          <div className="mb-8 p-6 bg-white border border-gray-200 rounded-lg">
            <h3 className="text-lg font-semibold mb-4">Subscription Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Plan</p>
                <p className="font-medium">{getSubscriptionPlan()}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Status</p>
                <p className={`font-medium ${
                  subscription.subscription_status === 'active' ? 'text-green-600' : 'text-yellow-600'
                }`}>
                  {subscription.subscription_status?.replace('_', ' ').toUpperCase()}
                </p>
              </div>
              {subscription.current_period_end && (
                <div>
                  <p className="text-sm text-gray-600">Next Billing Date</p>
                  <p className="font-medium">
                    {new Date(subscription.current_period_end * 1000).toLocaleDateString()}
                  </p>
                </div>
              )}
              {subscription.payment_method_last4 && (
                <div>
                  <p className="text-sm text-gray-600">Payment Method</p>
                  <p className="font-medium">
                    {subscription.payment_method_brand?.toUpperCase()} •••• {subscription.payment_method_last4}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Order History */}
        {!ordersLoading && orders.length > 0 && (
          <div className="mb-8">
            <h3 className="text-lg font-semibold mb-4">Order History</h3>
            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Amount
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Order ID
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {orders.map((order) => (
                      <tr key={order.order_id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {new Date(order.order_date).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatAmount(order.amount_total, order.currency)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            order.order_status === 'completed' 
                              ? 'bg-green-100 text-green-800'
                              : order.order_status === 'pending'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {order.order_status.charAt(0).toUpperCase() + order.order_status.slice(1)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          #{order.order_id}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Available Plans */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold mb-4">Available Plans</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product, index) => {
              const isPopular = product.name === 'Business Builder';
              const isCurrent = isCurrentPlan(product.name);
              const isSubscription = product.mode === 'subscription';
              const hasSubscriptionActive = hasActiveSubscription() && getSubscriptionPlan() === product.name;
              
              return (
                <div
                  key={product.id}
                  className={`relative bg-white rounded-xl shadow-lg overflow-hidden border ${
                    isPopular ? 'border-gold-500 ring-2 ring-gold-200' : 'border-gray-200'
                  } ${isCurrent || hasSubscriptionActive ? 'ring-2 ring-green-200 border-green-300' : ''}`}
                >
                  {isPopular && (
                    <div className="bg-gold-500 text-white text-center py-2 font-medium text-sm flex items-center justify-center">
                      <Star className="h-4 w-4 mr-1" />
                      Most Popular
                    </div>
                  )}
                  
                  {(isCurrent || hasSubscriptionActive) && (
                    <div className="bg-green-500 text-white text-center py-2 font-medium text-sm flex items-center justify-center">
                      <Check className="h-4 w-4 mr-1" />
                      {isSubscription ? 'Active Subscription' : 'Current Plan'}
                    </div>
                  )}

                  <div className="p-6">
                    <h3 className="text-lg font-bold mb-2">{product.name}</h3>
                    <div className="mb-4">
                      <span className="text-2xl font-bold">{product.price}</span>
                      {isSubscription && <span className="text-gray-500 ml-1">monthly</span>}
                      {!isSubscription && <span className="text-gray-500 ml-1">one-time</span>}
                    </div>

                    <ul className="space-y-2 mb-6 text-sm">
                      {(planFeatures[product.name as keyof typeof planFeatures] || []).slice(0, 4).map((feature, featureIndex) => (
                        <li key={featureIndex} className="flex items-start">
                          <Check size={16} className="text-green-500 flex-shrink-0 mt-0.5 mr-2" />
                          <span className="text-gray-700">{feature}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-auto">
                      {isCurrent || hasSubscriptionActive ? (
                        <div className="w-full py-2 px-4 bg-green-100 text-green-800 rounded-md text-center font-medium text-sm">
                          {isSubscription ? 'Active Subscription' : 'Current Plan'}
                        </div>
                      ) : (
                        <Button
                          variant={isPopular ? 'gold' : 'primary'}
                          size="sm"
                          fullWidth
                          onClick={() => handleSelectPlan(product.priceId)}
                          className="flex items-center justify-center"
                        >
                          <CreditCard className="h-4 w-4 mr-2" />
                          {isSubscription ? 'Subscribe' : 'Purchase'}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Additional Information */}
        <div className="bg-gray-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4">Payment Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-gray-600">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">One-Time Payments</h4>
              <p>Website development packages are one-time payments with no recurring fees. You own your website once the project is complete.</p>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Subscriptions</h4>
              <p>Monthly maintenance and support subscriptions can be cancelled at any time. No long-term contracts required.</p>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Veteran Discount</h4>
              <p>All prices already include our veteran discount. Additional discounts may apply for qualifying service members.</p>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Support</h4>
              <p>All plans include email support. Subscription plans include phone support and priority assistance.</p>
            </div>
          </div>
        </div>
      </div>
    </ProtectedContent>
  );
};

export default Payments;