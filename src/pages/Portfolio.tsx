import React from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import AnimatedSection from '../components/AnimatedSection';

interface PortfolioItem {
  title: string;
  description: string;
  image: string;
  category: string;
}

const Portfolio: React.FC = () => {
  const portfolioItems: PortfolioItem[] = [
    {
      title: "Veteran's Support Network",
      description: "A community platform connecting veterans with resources and support services.",
      image: "https://images.pexels.com/photos/4226256/pexels-photo-4226256.jpeg",
      category: "Community Platform"
    },
    {
      title: "Mission Ready Fitness",
      description: "Personal training service focused on military-style fitness programs.",
      image: "https://images.pexels.com/photos/4761352/pexels-photo-4761352.jpeg",
      category: "Health & Fitness"
    },
    {
      title: "Tactical Gear Shop",
      description: "E-commerce platform for high-quality tactical and outdoor equipment.",
      image: "https://images.pexels.com/photos/5247204/pexels-photo-5247204.jpeg",
      category: "E-commerce"
    },
    {
      title: "Veterans Career Connect",
      description: "Job board and career development platform for veterans.",
      image: "https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg",
      category: "Professional Services"
    },
    {
      title: "Secure Solutions Inc",
      description: "Cybersecurity consulting firm specializing in veteran-owned businesses.",
      image: "https://images.pexels.com/photos/5380642/pexels-photo-5380642.jpeg",
      category: "Technology"
    },
    {
      title: "Military Family Services",
      description: "Support services and resources for military families.",
      image: "https://images.pexels.com/photos/7005693/pexels-photo-7005693.jpeg",
      category: "Family Services"
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Helmet>
        <title>Portfolio | CodeOfHonor.ai - Veteran Website Success Stories</title>
        <meta name="description" content="Explore our portfolio of successful veteran-owned business websites created with AI-powered technology. See examples of our work for military entrepreneurs." />
        <meta name="keywords" content="veteran website portfolio, military business websites, veteran web design examples, CodeOfHonor.ai portfolio" />
        <meta property="og:title" content="Portfolio | CodeOfHonor.ai - Veteran Website Success Stories" />
        <meta property="og:description" content="Explore our portfolio of successful veteran-owned business websites created with AI-powered technology." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://codeofhonor.ai/portfolio" />
        <link rel="canonical" href="https://codeofhonor.ai/portfolio" />
      </Helmet>
      <header className="pt-32 pb-24 bg-white">
        <div className="container mx-auto px-4">
          <AnimatedSection className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6 text-primary-900">Our Portfolio</h1>
            <p className="text-xl text-gray-600 mb-8">
              Explore our collection of successful veteran-owned business websites created with AI-powered technology.
            </p>
          </AnimatedSection>
        </div>
      </header>

      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {portfolioItems.map((item, index) => (
              <AnimatedSection
                key={index}
                className="bg-white rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-shadow"
                delay={index * 0.1}
              >
                <div className="relative h-64">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 right-4 bg-primary-600 text-white text-sm px-3 py-1 rounded-full">
                    {item.category}
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold mb-2 text-primary-900">{item.title}</h3>
                  <p className="text-gray-600">{item.description}</p>
                  <button className="mt-4 text-primary-600 font-medium hover:text-primary-700 transition-colors">
                    View Case Study →
                  </button>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>
    </motion.div>
  );
};

export default Portfolio;