import React from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import AnimatedSection from '../components/AnimatedSection';
import Timeline from '../components/Timeline';
import AIExplanation from '../components/AIExplanation';
import Button from '../components/Button';

const Process: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Our Process | CodeOfHonor.ai - AI-Powered Website Development for Veterans</title>
        <meta name="description" content="Learn how CodeOfHonor.ai creates professional websites for veterans in just 7 days using AI technology and veteran expertise. From intake to launch." />
        <meta name="keywords" content="website development process, AI website creation, veteran web development, 7-day website launch" />
        <meta property="og:title" content="Our Process | CodeOfHonor.ai - AI-Powered Website Development for Veterans" />
        <meta property="og:description" content="Learn how CodeOfHonor.ai creates professional websites for veterans in just 7 days using AI technology and veteran expertise." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://codeofhonor.ai/process" />
        <link rel="canonical" href="https://codeofhonor.ai/process" />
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
            <h1 className="text-4xl md:text-5xl font-bold mb-6">Our AI-Powered Development Process</h1>
            <p className="text-xl text-gray-300 mb-8">
              From idea to live website in just 7 days. See how we combine AI technology with veteran expertise to create your digital presence.
            </p>
          </AnimatedSection>
        </div>
      </header>
      
      <Timeline />
      
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <AnimatedSection className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">How We're Different</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              We're not just a traditional web development company. Our unique approach combines the best of AI and human expertise.
            </p>
          </AnimatedSection>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            <AnimatedSection className="bg-white p-8 rounded-lg shadow-md" direction="left">
              <h3 className="text-xl font-bold mb-4 text-red-600">Traditional Web Development</h3>
              <ul className="space-y-3">
                <li className="flex items-start">
                  <span className="text-red-500 mr-2">✗</span>
                  <span>3-6 months from concept to launch</span>
                </li>
                <li className="flex items-start">
                  <span className="text-red-500 mr-2">✗</span>
                  <span>$5,000 - $20,000 cost for a professional site</span>
                </li>
                <li className="flex items-start">
                  <span className="text-red-500 mr-2">✗</span>
                  <span>Complex technical requirements</span>
                </li>
                <li className="flex items-start">
                  <span className="text-red-500 mr-2">✗</span>
                  <span>Multiple meetings and lengthy revisions</span>
                </li>
                <li className="flex items-start">
                  <span className="text-red-500 mr-2">✗</span>
                  <span>Lack of understanding of veteran needs</span>
                </li>
              </ul>
            </AnimatedSection>
            
            <AnimatedSection className="bg-white p-8 rounded-lg shadow-md" direction="right">
              <h3 className="text-xl font-bold mb-4 text-green-600">CodeOfHonor.ai Approach</h3>
              <ul className="space-y-3">
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span>7-day turnaround from intake to launch</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span>$199 - $699 for a complete professional site</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span>Simple questionnaire - no technical knowledge needed</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span>Streamlined review and revision process</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span>Made by veterans, for veterans</span>
                </li>
              </ul>
            </AnimatedSection>
          </div>
          
          <AnimatedSection className="bg-white p-8 rounded-lg shadow-md">
            <div className="flex flex-col md:flex-row">
              <div className="md:w-1/2 mb-6 md:mb-0 md:pr-6">
                <h3 className="text-xl font-bold mb-4">The AI Advantage</h3>
                <p className="text-gray-600 mb-4">
                  Our AI system has been trained on thousands of successful small business websites to understand what works. When you fill out our intake form, the AI:
                </p>
                <ul className="space-y-3 text-gray-600">
                  <li className="flex items-start">
                    <span className="text-primary-600 mr-2">→</span>
                    <span>Analyzes your business type, goals, and target audience</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary-600 mr-2">→</span>
                    <span>Generates optimized designs based on proven patterns</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary-600 mr-2">→</span>
                    <span>Creates conversion-focused layouts and content structures</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary-600 mr-2">→</span>
                    <span>Builds SEO-friendly code that loads quickly</span>
                  </li>
                </ul>
              </div>
              <div className="md:w-1/2 md:border-l md:pl-6 border-gray-200">
                <h3 className="text-xl font-bold mb-4">The Veteran Touch</h3>
                <p className="text-gray-600 mb-4">
                  While AI does the heavy lifting, our veteran development team ensures everything works perfectly for your specific needs:
                </p>
                <ul className="space-y-3 text-gray-600">
                  <li className="flex items-start">
                    <span className="text-accent-600 mr-2">→</span>
                    <span>Reviews all AI output for quality and accuracy</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-accent-600 mr-2">→</span>
                    <span>Makes adjustments based on military/veteran understanding</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-accent-600 mr-2">→</span>
                    <span>Ensures security and performance standards</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-accent-600 mr-2">→</span>
                    <span>Provides training on how to maintain your site</span>
                  </li>
                </ul>
              </div>
            </div>
          </AnimatedSection>
        </div>
      </section>
      
      <AIExplanation />
      
      <section className="py-20 bg-primary-900 text-white text-center">
        <div className="container mx-auto px-4">
          <AnimatedSection>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Begin Your Website Journey?</h2>
            <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
              Start the simple intake process and have your website in just 7 days.
            </p>
            <Button variant="gold" size="lg" to="/intake">
              Begin Website Project
            </Button>
          </AnimatedSection>
        </div>
      </section>
      </motion.div>
    </>
  );
};

export default Process;