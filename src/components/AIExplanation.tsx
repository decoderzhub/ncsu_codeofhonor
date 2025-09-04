import React from 'react';
import { Brain, Users, Zap, ShieldCheck } from 'lucide-react';
import AnimatedSection from './AnimatedSection';

interface FeatureCard {
  icon: React.ReactNode;
  title: string;
  description: string;
  color: string;
}

const AIExplanation: React.FC = () => {
  const features: FeatureCard[] = [
    {
      icon: <Brain size={32} />,
      title: 'AI-Powered Design',
      description: 'Our AI analyzes thousands of successful websites to create optimized designs specific to your business needs.',
      color: 'bg-primary-500',
    },
    {
      icon: <Users size={32} />,
      title: 'Veteran Expertise',
      description: 'Every AI-generated site is reviewed by veteran developers who understand your unique challenges.',
      color: 'bg-accent-500',
    },
    {
      icon: <Zap size={32} />,
      title: 'Rapid Deployment',
      description: 'Launch your business website in days, not weeks or months, without compromising on quality.',
      color: 'bg-gold-500',
    },
    {
      icon: <ShieldCheck size={32} />,
      title: 'Trusted Support',
      description: 'Get ongoing assistance from fellow veterans who speak your language and understand your mission.',
      color: 'bg-green-500',
    },
  ];

  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <AnimatedSection className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">How We Serve Veterans</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            By combining cutting-edge AI technology with veteran expertise, we eliminate the stress and uncertainty of website development.
          </p>
        </AnimatedSection>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {features.map((feature, index) => (
            <AnimatedSection 
              key={index}
              delay={index * 0.1}
              className="bg-white rounded-lg shadow-lg overflow-hidden"
            >
              <div className="p-8">
                <div className={`${feature.color} text-white p-3 rounded-lg inline-block mb-4`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            </AnimatedSection>
          ))}
        </div>

        <AnimatedSection className="mt-16 bg-primary-900 text-white p-8 rounded-lg">
          <div className="flex flex-col md:flex-row">
            <div className="md:w-2/3 mb-6 md:mb-0 md:pr-6">
              <h3 className="text-xl font-bold mb-3">The CodeOfHonor.ai Difference</h3>
              <p className="mb-4">
                Unlike traditional agencies that can take months and cost thousands, our AI-powered process delivers professional results faster and more affordably.
              </p>
              <ul className="space-y-2">
                <li className="flex items-start">
                  <span className="mr-2 text-gold-400">✓</span>
                  <span>From concept to launch in just 7 days</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2 text-gold-400">✓</span>
                  <span>Save up to 80% compared to traditional web development</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2 text-gold-400">✓</span>
                  <span>Support from veterans who understand your challenges</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2 text-gold-400">✓</span>
                  <span>Modern, mobile-friendly websites that convert visitors</span>
                </li>
              </ul>
            </div>
            <div className="md:w-1/3 flex items-center justify-center border-t md:border-t-0 md:border-l border-primary-700 pt-6 md:pt-0 md:pl-6">
              <div className="text-center">
                <div className="text-4xl font-bold mb-2 text-accent-400">500+</div>
                <p className="text-lg">Veterans Launched Online</p>
                <div className="mt-4 text-3xl font-bold mb-2 text-gold-400">48 hrs</div>
                <p className="text-lg">Average Turnaround Time</p>
              </div>
            </div>
          </div>
        </AnimatedSection>
      </div>
    </section>
  );
};

export default AIExplanation;