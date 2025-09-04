import React from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import AnimatedSection from '../components/AnimatedSection';
import PricingTiers from '../components/PricingTiers';

const Pricing: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Pricing | CodeOfHonor.ai - Affordable Website Solutions for Veterans</title>
        <meta name="description" content="Transparent pricing for veteran-owned businesses. Professional AI-powered websites starting at $199. Basic Launch, Business Builder, and Mission Critical packages available." />
        <meta name="keywords" content="veteran website pricing, affordable website design, military website cost, veteran business websites" />
        <meta property="og:title" content="Pricing | CodeOfHonor.ai - Affordable Website Solutions for Veterans" />
        <meta property="og:description" content="Transparent pricing for veteran-owned businesses. Professional AI-powered websites starting at $199." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://codeofhonor.ai/pricing" />
        <link rel="canonical" href="https://codeofhonor.ai/pricing" />
        <script type="application/ld+json">
          {`
            ${JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Service",
              "name": "CodeOfHonor.ai Website Development",
              "description": "AI-powered website development services for veterans and military families",
              "provider": {
                "@type": "Organization",
                "name": "CodeOfHonor.ai"
              },
              "offers": [
                {
                  "@type": "Offer",
                  "name": "Basic Launch",
                  "description": "Perfect for veterans just starting out who need a simple professional website",
                  "price": "199",
                  "priceCurrency": "USD"
                },
                {
                  "@type": "Offer",
                  "name": "Business Builder",
                  "description": "Comprehensive solution for established veteran businesses with more complex needs",
                  "price": "349",
                  "priceCurrency": "USD"
                },
                {
                  "@type": "Offer",
                  "name": "Mission Critical",
                  "description": "All-inclusive package for veteran entrepreneurs who need maximum impact and support",
                  "price": "699",
                  "priceCurrency": "USD"
                }
              ]
            })}
          `}
        </script>
      </Helmet>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5 }}
      >
        <header className="pt-32 pb-24 bg-primary-900 text-white">
          <div className="container mx-auto px-4">
            <AnimatedSection className="max-w-3xl mx-auto text-center">
              <h1 className="text-4xl md:text-5xl font-bold mb-6">Transparent Pricing for Veterans</h1>
              <p className="text-xl text-gray-300 mb-8">
                Affordable website solutions designed specifically for veteran entrepreneurs and military-connected businesses.
              </p>
            </AnimatedSection>
          </div>
        </header>
        
        <PricingTiers />
        
        <section className="py-20 bg-white">
          <div className="container mx-auto px-4">
            <AnimatedSection className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Frequently Asked Questions</h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Get answers to common questions about our pricing and services.
              </p>
            </AnimatedSection>
            
            <div className="max-w-3xl mx-auto">
              <AnimatedSection className="mb-8">
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-xl font-bold mb-3">What's included in each plan?</h3>
                  <p className="text-gray-600">
                    All plans include AI-generated website creation, veteran developer review, hosting setup, and basic training. Higher tiers offer more pages, revisions, and additional features like e-commerce capabilities.
                  </p>
                </div>
              </AnimatedSection>
              
              <AnimatedSection className="mb-8" delay={0.1}>
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-xl font-bold mb-3">Are there any ongoing costs?</h3>
                  <p className="text-gray-600">
                    The pricing shown is a one-time fee for website creation. There will be standard hosting costs (typically $10-15/month) and domain registration fees (about $12-15/year) that you'll need to maintain. We'll help you set these up with the most cost-effective providers.
                  </p>
                </div>
              </AnimatedSection>
              
              <AnimatedSection className="mb-8" delay={0.2}>
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-xl font-bold mb-3">Do you offer military discounts?</h3>
                  <p className="text-gray-600">
                    Our entire service is specifically priced for veterans and military-connected entrepreneurs. The prices shown already include our veteran discount, making professional websites affordable for those who've served.
                  </p>
                </div>
              </AnimatedSection>
              
              <AnimatedSection className="mb-8" delay={0.3}>
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-xl font-bold mb-3">What if I need changes after my website is complete?</h3>
                  <p className="text-gray-600">
                    Each plan includes a specific number of revision rounds. If you need additional changes beyond these, we offer affordable hourly rates for veterans. We also provide training so you can make basic updates yourself.
                  </p>
                </div>
              </AnimatedSection>
              
              <AnimatedSection delay={0.4}>
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-xl font-bold mb-3">Can I upgrade my plan later?</h3>
                  <p className="text-gray-600">
                    Yes, you can upgrade to a higher tier at any time by paying the difference in price. This allows you to start with the basics and add more features as your business grows.
                  </p>
                </div>
              </AnimatedSection>
            </div>
          </div>
        </section>
        
        <section className="py-16 bg-gray-50">
          <div className="container mx-auto px-4">
            <AnimatedSection className="bg-primary-900 rounded-lg p-8 text-white text-center max-w-3xl mx-auto">
              <h3 className="text-2xl font-bold mb-4">Need a Custom Solution?</h3>
              <p className="mb-6">
                If your veteran-owned business has unique requirements not covered by our standard plans, we're happy to create a custom package for you.
              </p>
              <div className="inline-block rounded-md bg-white/10 px-6 py-4">
                <p className="font-medium">Contact us at: <span className="text-gold-400">support@codeofhonor.ai</span></p>
              </div>
            </AnimatedSection>
          </div>
        </section>
      </motion.div>
    </>
  );
};

export default Pricing;