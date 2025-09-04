import React, { useState } from 'react';
import { Package, Clock, Star, Shield, CheckCircle, CreditCard } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useSubscription } from '../../hooks/useSubscription';
import { createCheckoutSession } from '../../lib/stripe';
import { products } from '../../stripe-config';
import Button from '../../components/Button';

const AddOns: React.FC = () => {
  const { user } = useAuth();
  const { hasActiveSubscription, getSubscriptionPlan } = useSubscription();
  const [isProcessing, setIsProcessing] = useState(false);

  // Get the subscription product from our products list
  const subscriptionProduct = products.find(p => p.mode === 'subscription');

  const handleSubscribe = async () => {
    if (user?.role === 'admin') {
      alert('Admin accounts have full access to all features without requiring subscriptions.');
      return;
    }

    if (!subscriptionProduct) {
      alert('Subscription product not found.');
      return;
    }

    setIsProcessing(true);
    
    try {
      await createCheckoutSession(subscriptionProduct.priceId);
    } catch (error: any) {
      console.error('Error creating subscription:', error);
      alert('Failed to start subscription process. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Coming soon add-ons
  const comingSoonAddOns = [
    {
      id: 1,
      name: 'Analytics Dashboard Pro',
      description: 'Advanced website analytics and visitor insights with custom reporting',
      price: '$29/month',
      features: [
        'Real-time visitor tracking',
        'Conversion analytics',
        'Custom reports & dashboards',
        'Heat maps & user behavior',
        'SEO performance metrics',
        'Competitor analysis'
      ],
      comingSoon: true,
      popular: false,
    },
    {
      id: 2,
      name: 'SEO Optimization Suite',
      description: 'Comprehensive SEO tools to boost your search rankings',
      price: '$39/month',
      features: [
        'Keyword research & tracking',
        'Content optimization suggestions',
        'Backlink analysis & monitoring',
        'Local SEO optimization',
        'Technical SEO audits',
        'Monthly SEO reports'
      ],
      comingSoon: true,
      popular: false,
    },
    {
      id: 3,
      name: 'Security Shield',
      description: 'Enhanced security features to protect your website from threats',
      price: '$35/month',
      features: [
        'Advanced DDoS protection',
        'Malware scanning & removal',
        'SSL certificate management',
        '24/7 security monitoring',
        'Firewall configuration',
        'Security incident response'
      ],
      comingSoon: true,
      popular: false,
    },
    {
      id: 4,
      name: 'E-commerce Accelerator',
      description: 'Advanced e-commerce features for online stores',
      price: '$59/month',
      features: [
        'Advanced inventory management',
        'Multiple payment gateways',
        'Shipping rate calculator',
        'Customer analytics dashboard',
        'Abandoned cart recovery',
        'Product recommendation engine'
      ],
      comingSoon: true,
      popular: false,
    },
    {
      id: 5,
      name: 'Marketing Automation Hub',
      description: 'Automated marketing tools to grow your business',
      price: '$45/month',
      features: [
        'Email marketing campaigns',
        'Social media scheduling',
        'Lead generation funnels',
        'Customer segmentation',
        'A/B testing tools',
        'ROI tracking & analytics'
      ],
      comingSoon: true,
      popular: false,
    },
    {
      id: 6,
      name: 'Priority Support Plus',
      description: '24/7 priority support with dedicated account management',
      price: '$99/month',
      features: [
        '24/7 phone & chat support',
        'Dedicated account manager',
        'Priority response times',
        'Monthly strategy consultations',
        'Custom training sessions',
        'Emergency support hotline'
      ],
      comingSoon: true,
      popular: false,
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-2">Add-Ons & Services</h2>
        <p className="text-gray-600">
          Enhance your website with powerful add-on features and ongoing support services.
        </p>
      </div>

      {/* Featured Service - No Site Left Behind */}
      {subscriptionProduct && (
        <div className="mb-12">
          <div className="bg-gradient-to-r from-primary-500 to-accent-500 text-white rounded-lg p-6 mb-6">
            <div className="flex items-center justify-center mb-4">
              <Shield className="h-8 w-8 mr-3" />
              <h3 className="text-xl font-bold">Featured Service</h3>
            </div>
            <p className="text-center text-primary-100">
              Keep your website running smoothly with our comprehensive maintenance service
            </p>
          </div>

          <div className="bg-white border-2 border-primary-200 rounded-lg p-8 shadow-lg">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center">
                <div className="bg-primary-100 text-primary-600 p-3 rounded-lg mr-4">
                  <Shield className="h-8 w-8" />
                </div>
                <div>
                  <div className="flex items-center mb-2">
                    <h3 className="text-2xl font-bold text-gray-900 mr-3">{subscriptionProduct.name}</h3>
                    <span className="bg-gold-100 text-gold-800 text-sm font-medium px-3 py-1 rounded-full flex items-center">
                      <Star className="h-4 w-4 mr-1" />
                      Most Popular
                    </span>
                  </div>
                  <p className="text-gray-600 text-lg">{subscriptionProduct.description}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-primary-600">{subscriptionProduct.price}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-4">What's Included:</h4>
                <ul className="space-y-3">
                  {[
                    'Monthly website maintenance',
                    'Security updates & monitoring',
                    'Performance optimization',
                    'Up to 30 minutes direct support'
                  ].map((feature, index) => (
                    <li key={index} className="flex items-center text-gray-700">
                      <CheckCircle className="h-5 w-5 text-green-500 mr-3 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Additional Benefits:</h4>
                <ul className="space-y-3">
                  {[
                    'Priority email support',
                    'Monthly backup verification',
                    'Content updates assistance',
                    'Technical troubleshooting'
                  ].map((feature, index) => (
                    <li key={index} className="flex items-center text-gray-700">
                      <CheckCircle className="h-5 w-5 text-green-500 mr-3 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="bg-primary-50 border border-primary-200 rounded-lg p-4 mb-6">
              <div className="flex items-start">
                <Shield className="h-5 w-5 text-primary-600 mr-2 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="font-medium text-primary-900">Peace of Mind Guarantee</h4>
                  <p className="text-sm text-primary-700 mt-1">
                    Your website will be monitored, maintained, and supported by veteran developers who understand your business needs. Cancel anytime with 30 days notice.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-center">
              {user?.role === 'admin' ? (
                <div className="text-center">
                  <div className="bg-purple-100 text-purple-800 px-6 py-3 rounded-lg font-medium">
                    Admin Account - Full Access Included
                  </div>
                  <p className="text-sm text-gray-600 mt-2">
                    As an administrator, you have access to all features and services.
                  </p>
                </div>
              ) : hasActiveSubscription() && getSubscriptionPlan() === subscriptionProduct.name ? (
                <div className="text-center">
                  <div className="bg-green-100 text-green-800 px-6 py-3 rounded-lg font-medium flex items-center">
                    <CheckCircle className="h-5 w-5 mr-2" />
                    Active Subscription
                  </div>
                  <p className="text-sm text-gray-600 mt-2">
                    You are currently subscribed to this service.
                  </p>
                </div>
              ) : (
                <Button
                  variant="primary"
                  size="lg"
                  onClick={handleSubscribe}
                  disabled={isProcessing}
                  className="flex items-center px-8 py-3"
                >
                  {isProcessing ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Processing...
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-5 w-5 mr-2" />
                      Subscribe Now
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Coming Soon Section */}
      <div className="mb-8">
        <div className="bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-lg p-6 mb-6">
          <div className="flex items-center justify-center mb-4">
            <Clock className="h-8 w-8 mr-3" />
            <h3 className="text-xl font-bold">Coming Soon</h3>
          </div>
          <p className="text-center text-gray-100">
            We're working hard to bring you these amazing add-on features. Stay tuned for updates!
          </p>
        </div>

        {/* Coming Soon Add-Ons Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {comingSoonAddOns.map((addon) => (
            <div 
              key={addon.id} 
              className="relative border border-gray-200 rounded-lg p-6 bg-gray-50 opacity-60"
            >
              {/* Coming Soon Badge */}
              <div className="absolute top-4 right-4">
                <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2 py-1 rounded-full">
                  Coming Soon
                </span>
              </div>

              <div className="flex items-center mb-4">
                <Package className="h-6 w-6 text-gray-400 mr-3" />
                <div>
                  <h3 className="text-lg font-medium text-gray-600">{addon.name}</h3>
                  <p className="text-sm text-gray-500">{addon.description}</p>
                </div>
              </div>
              
              <div className="mb-4">
                <p className="text-2xl font-bold text-gray-500">{addon.price}</p>
              </div>
              
              <div className="mb-6">
                <h4 className="text-sm font-medium text-gray-600 mb-2">Features</h4>
                <ul className="space-y-1">
                  {addon.features.map((feature, index) => (
                    <li key={index} className="flex items-center text-sm text-gray-500">
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full mr-2 flex-shrink-0"></span>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
              
              <button
                disabled
                className="w-full py-2 px-4 bg-gray-200 text-gray-500 rounded-md cursor-not-allowed text-sm font-medium"
              >
                Coming Soon
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Newsletter Signup */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 text-center">
        <h3 className="text-lg font-semibold mb-2">Get Notified When New Add-Ons Launch</h3>
        <p className="text-gray-600 mb-4">
          Be the first to know when these powerful add-ons become available.
        </p>
        <div className="max-w-md mx-auto flex gap-2">
          <input
            type="email"
            placeholder="Enter your email"
            className="flex-1 border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-primary-500 focus:border-primary-500"
            disabled
          />
          <button
            disabled
            className="px-4 py-2 bg-gray-200 text-gray-500 rounded-md text-sm font-medium cursor-not-allowed"
          >
            Notify Me
          </button>
        </div>
        <p className="text-xs text-gray-500 mt-2">
          Email notifications will be available soon
        </p>
      </div>
    </div>
  );
};

export default AddOns;