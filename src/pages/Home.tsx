import React from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import Hero from '../components/Hero';
import AIExplanation from '../components/AIExplanation';
import Timeline from '../components/Timeline';
import PricingTiers from '../components/PricingTiers';
import AnimatedSection from '../components/AnimatedSection';
import Button from '../components/Button';

const Home: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Helmet>
        <title>CodeOfHonor.ai | AI-Powered Website Solutions for Veterans</title>
        <meta name="description" content="Empowering veterans, active military, and military spouses with AI-powered website creation. Professional websites in 7 days. From service to success." />
        <meta name="keywords" content="veteran websites, military website design, AI website builder, veteran entrepreneurs, military spouse business" />
        <meta property="og:title" content="CodeOfHonor.ai | AI-Powered Website Solutions for Veterans" />
        <meta property="og:description" content="Empowering veterans, active military, and military spouses with AI-powered website creation. Professional websites in 7 days." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://codeofhonor.ai" />
        <meta property="og:image" content="https://codeofhonor.ai/images/site_logo_300px.png" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="CodeOfHonor.ai | AI-Powered Website Solutions for Veterans" />
        <meta name="twitter:description" content="Empowering veterans, active military, and military spouses with AI-powered website creation. Professional websites in 7 days." />
        <meta name="twitter:image" content="https://codeofhonor.ai/images/site_logo_300px.png" />
        <link rel="canonical" href="https://codeofhonor.ai" />
        <script type="application/ld+json">
          {`
            ${JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              "name": "CodeOfHonor.ai",
              "description": "AI-powered website solutions for veterans, active military, and military spouses",
              "url": "https://codeofhonor.ai",
              "logo": "https://codeofhonor.ai/images/site_logo_300px.png",
              "contactPoint": {
                "@type": "ContactPoint",
                "telephone": "+1-206-227-9124",
                "contactType": "customer service",
                "email": "info@codeofhonor.ai"
              },
              "address": {
                "@type": "PostalAddress",
                "addressLocality": "Largo",
                "addressRegion": "FL",
                "addressCountry": "US"
              },
              "sameAs": [
                "https://www.facebook.com/codeofhonor.ai",
                "https://www.linkedin.com/company/codeofhonor-ai"
              ]
            })}
          `}
        </script>
      </Helmet>
      <Hero />
      
      {/* Features Section */}
      <section className="py-20 bg-white" aria-label="Features">
        <div className="container mx-auto px-4">
          <AnimatedSection className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Empowering Veteran Entrepreneurs</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              CodeOfHonor.ai combines AI-powered technology with veteran expertise to help you succeed online.
            </p>
          </AnimatedSection>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <AnimatedSection className="bg-gray-50 rounded-lg p-8" delay={0.1}>
              <div className="bg-primary-100 text-primary-700 rounded-full w-12 h-12 flex items-center justify-center mb-6">
                <span className="font-bold text-xl">1</span>
              </div>
              <h3 className="text-xl font-bold mb-3">AI-Powered Websites</h3>
              <p className="text-gray-600 mb-4">
                Get a professional, custom website tailored to your business needs using cutting-edge AI technology.
              </p>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-start">
                  <span className="text-primary-600 mr-2">✓</span>
                  <span>Mobile-responsive design</span>
                </li>
                <li className="flex items-start">
                  <span className="text-primary-600 mr-2">✓</span>
                  <span>SEO optimization built-in</span>
                </li>
                <li className="flex items-start">
                  <span className="text-primary-600 mr-2">✓</span>
                  <span>Modern, professional aesthetics</span>
                </li>
              </ul>
            </AnimatedSection>
            
            <AnimatedSection className="bg-gray-50 rounded-lg p-8" delay={0.2}>
              <div className="bg-accent-100 text-accent-700 rounded-full w-12 h-12 flex items-center justify-center mb-6">
                <span className="font-bold text-xl">2</span>
              </div>
              <h3 className="text-xl font-bold mb-3">Veteran Development Team</h3>
              <p className="text-gray-600 mb-4">
                Our team of veteran developers reviews every AI-generated website to ensure quality and relevance.
              </p>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-start">
                  <span className="text-accent-600 mr-2">✓</span>
                  <span>Fellow veterans who understand</span>
                </li>
                <li className="flex items-start">
                  <span className="text-accent-600 mr-2">✓</span>
                  <span>Technical expertise & support</span>
                </li>
                <li className="flex items-start">
                  <span className="text-accent-600 mr-2">✓</span>
                  <span>Mission-focused approach</span>
                </li>
              </ul>
            </AnimatedSection>
            
            <AnimatedSection className="bg-gray-50 rounded-lg p-8" delay={0.3}>
              <div className="bg-primary-100 text-primary-700 rounded-full w-12 h-12 flex items-center justify-center mb-6">
                <span className="font-bold text-xl">3</span>
              </div>
              <h3 className="text-xl font-bold mb-3">Rapid Results & Training</h3>
              <p className="text-gray-600 mb-4">
                Launch your business online in days, not months, and learn how to maintain your digital presence.
              </p>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-start">
                  <span className="text-primary-600 mr-2">✓</span>
                  <span>7-day turnaround time</span>
                </li>
                <li className="flex items-start">
                  <span className="text-primary-600 mr-2">✓</span>
                  <span>Virtual training sessions</span>
                </li>
                <li className="flex items-start">
                  <span className="text-primary-600 mr-2">✓</span>
                  <span>Ongoing technical support</span>
                </li>
              </ul>
            </AnimatedSection>
          </div>
        </div>
      </section>
      
      <AIExplanation />
      
      <Timeline />
      
      <PricingTiers />
      
      {/* Call To Action */}
      <section className="py-20 bg-primary-900 text-white text-center" aria-label="Call to Action">
        <div className="container mx-auto px-4">
          <AnimatedSection>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Launch Your Mission?</h2>
            <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
              From service to success - let's build your digital presence together.
            </p>
            <Button variant="primary" size="lg" to="/intake">
              Start Your Website Journey
            </Button>
          </AnimatedSection>
        </div>
      </section>
    </motion.div>
  );
};

export default Home;