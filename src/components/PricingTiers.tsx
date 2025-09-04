import React from 'react';
import { Check, X } from 'lucide-react';
import AnimatedSection from './AnimatedSection';
import Button from './Button';

interface PricingFeature {
  name: string;
  included: boolean;
}

interface PricingTier {
  name: string;
  price: string;
  description: string;
  features: PricingFeature[];
  popular?: boolean;
  buttonVariant: 'primary' | 'accent' | 'gold';
}

const PricingTiers: React.FC = () => {
  const pricingTiers: PricingTier[] = [
    {
      name: 'Basic Launch',
      price: '$199',
      description: 'Perfect for veterans just starting out who need a simple professional website.',
      buttonVariant: 'primary',
      features: [
        { name: 'AI-Generated Website (5 pages)', included: true },
        { name: 'Up to 3 Revisions', included: true },
        { name: 'Domain Setup Assistance', included: true },
        { name: 'Basic SEO Optimization', included: true },
        { name: 'Hosting Setup', included: true },
        { name: 'Basic Training Session', included: true },
        { name: 'Veterans Discount', included: true },
        { name: 'Advanced Customizations', included: false },
        { name: 'E-commerce Features', included: false },
        { name: 'Business Email Setup', included: false },
        { name: 'Premium Support', included: false },
      ],
    },
    {
      name: 'Business Builder',
      price: '$349',
      description: 'Comprehensive solution for established veteran businesses with more complex needs.',
      popular: true,
      buttonVariant: 'gold',
      features: [
        { name: 'AI-Generated Website (10 pages)', included: true },
        { name: 'Up to 6 Revisions', included: true },
        { name: 'Domain Setup Assistance', included: true },
        { name: 'Advanced SEO Optimization', included: true },
        { name: 'Hosting Setup & Management', included: true },
        { name: 'Personalized Training Session', included: true },
        { name: 'Veterans Discount', included: true },
        { name: 'Advanced Customizations', included: true },
        { name: 'E-commerce Features', included: true },
        { name: 'Business Email Setup', included: true },
        { name: 'Premium Support', included: false },
      ],
    },
    {
      name: 'Mission Critical',
      price: '$699',
      description: 'All-inclusive package for veteran entrepreneurs who need maximum impact and support.',
      buttonVariant: 'accent',
      features: [
        { name: 'AI-Generated Website (Unlimited pages)', included: true },
        { name: 'Unlimited Revisions', included: true },
        { name: 'Domain Setup Assistance', included: true },
        { name: 'Premium SEO Optimization', included: true },
        { name: 'Hosting Setup & Priority Management', included: true },
        { name: 'Multiple Training Sessions', included: true },
        { name: 'Veterans Discount', included: true },
        { name: 'Advanced Customizations', included: true },
        { name: 'E-commerce Features', included: true },
        { name: 'Business Email Setup', included: true },
        { name: 'Premium Support', included: true },
      ],
    },
  ];

  return (
    <section className="py-20 bg-gray-50" id="pricing">
      <div className="container mx-auto px-4">
        <AnimatedSection className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Transparent Pricing for Veterans</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Choose the plan that fits your needs. All plans include our veteran discount and AI-powered website creation.
          </p>
        </AnimatedSection>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {pricingTiers.map((tier, index) => (
            <AnimatedSection
              key={tier.name}
              className={`bg-white rounded-xl shadow-lg overflow-hidden border ${
                tier.popular ? 'border-gold-500' : 'border-gray-200'
              } h-full flex flex-col`}
              delay={0.2 * index}
            >
              {tier.popular && (
                <div className="bg-gold-500 text-white text-center py-2 font-medium text-sm">
                  Most Popular
                </div>
              )}
              <div className={`p-8 ${tier.popular ? '' : 'pt-12'} flex-grow`}>
                <h3 className="text-xl font-bold mb-4">{tier.name}</h3>
                <div className="mb-4">
                  <span className="text-4xl font-bold">{tier.price}</span>
                  <span className="text-gray-500 ml-2">one-time</span>
                </div>
                <p className="text-gray-600 mb-6">{tier.description}</p>
                <ul className="space-y-3 mb-8">
                  {tier.features.map((feature) => (
                    <li key={feature.name} className="flex items-start">
                      {feature.included ? (
                        <Check size={20} className="text-green-500 flex-shrink-0 mt-0.5 mr-2" />
                      ) : (
                        <X size={20} className="text-gray-400 flex-shrink-0 mt-0.5 mr-2" />
                      )}
                      <span className={feature.included ? 'text-gray-700' : 'text-gray-500'}>
                        {feature.name}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="px-8 pb-8 mt-auto">
                <Button variant={tier.buttonVariant} size="lg" fullWidth to="/cart">
                  Get Started
                </Button>
              </div>
            </AnimatedSection>
          ))}
        </div>

        <AnimatedSection className="text-center mt-12">
          <div className="bg-primary-900 text-white rounded-lg p-8 max-w-3xl mx-auto">
            <h3 className="text-xl font-bold mb-2">Need a Custom Solution?</h3>
            <p className="mb-4">
              We offer custom packages for veteran-owned organizations with specific requirements.
            </p>
            <Button variant="outline" className="border-white text-white hover:bg-white/10" to="/contact">
              Contact Us
            </Button>
          </div>
        </AnimatedSection>
      </div>
    </section>
  );
};

export default PricingTiers;