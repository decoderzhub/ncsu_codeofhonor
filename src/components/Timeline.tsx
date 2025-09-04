import React from 'react';
import { Clock, FileText, Code, Check, PenTool, Globe } from 'lucide-react';
import AnimatedSection from './AnimatedSection';

interface TimelineItem {
  icon: React.ReactNode;
  title: string;
  description: string;
  days: string;
}

const Timeline: React.FC = () => {
  const timelineItems: TimelineItem[] = [
    {
      icon: <FileText className="w-6 h-6 text-white" />,
      title: 'Project Intake',
      description: 'Fill out our simple questionnaire about your business, vision, and website needs.',
      days: 'Day 1',
    },
    {
      icon: <PenTool className="w-6 h-6 text-white" />,
      title: 'AI Design Generation',
      description: 'Our AI system creates the initial design concepts based on your requirements.',
      days: 'Day 2',
    },
    {
      icon: <Code className="w-6 h-6 text-white" />,
      title: 'Veteran Developer Review',
      description: 'Our veteran developers review the AI output and make necessary adjustments.',
      days: 'Day 3',
    },
    {
      icon: <Clock className="w-6 h-6 text-white" />,
      title: 'Feedback & Revisions',
      description: 'You review the website and provide feedback for any needed changes.',
      days: 'Day 4-5',
    },
    {
      icon: <Globe className="w-6 h-6 text-white" />,
      title: 'Launch & Training',
      description: 'Your website goes live, and we provide training on how to maintain it.',
      days: 'Day 7',
    },
    {
      icon: <Check className="w-6 h-6 text-white" />,
      title: 'Post-Launch Support',
      description: 'Ongoing support to ensure your website continues to meet your needs.',
      days: 'Ongoing',
    },
  ];

  return (
    <section className="py-20 bg-white overflow-hidden">
      <div className="container mx-auto px-4">
        <AnimatedSection className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Your Website Journey</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            From concept to launch in just 7 days - our streamlined process gets your veteran-owned business online quickly.
          </p>
        </AnimatedSection>

        <div className="relative">
          {/* Connection Line */}
          <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-0.5 bg-primary-200 transform -translate-x-1/2 z-0"></div>

          <div className="space-y-12">
            {timelineItems.map((item, index) => (
              <AnimatedSection 
                key={index} 
                className="relative h-48 flex items-center md:block" 
                direction={index % 2 === 0 ? 'left' : 'right'} 
                delay={index * 0.1}
              >
                {/* Card */}
                <div className={`bg-white p-6 rounded-lg shadow-lg max-w-md w-full md:absolute md:top-1/2 md:-translate-y-1/2 z-10 ${
                  index % 2 === 0 
                    ? 'border-l-4 md:right-1/2 md:mr-8' 
                    : 'border-r-4 md:left-1/2 md:ml-8'
                } ${
                      index % 3 === 0 ? 'border-primary-500' : 
                      index % 3 === 1 ? 'border-accent-500' : 'border-gold-500'
                }`}>
                  <h3 className="text-xl font-bold mb-2 flex items-center">
                    {item.title} 
                    <span className="ml-2 text-sm font-normal text-gray-500 bg-gray-100 px-2 py-1 rounded">
                      {item.days}
                    </span>
                  </h3>
                  <p className="text-gray-600">{item.description}</p>
                </div>
                
                {/* Icon */}
                <div className="hidden md:block absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
                  <div className="rounded-full bg-primary-600 p-4 shadow-md">
                    {item.icon}
                  </div>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Timeline;