import React from 'react';
import { motion } from 'framer-motion';
import Button from './Button';
import AnimatedSection from './AnimatedSection';
import VideoBackground from './VideoBackground';

const Hero: React.FC = () => {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* Video Background */}
      <VideoBackground 
        videoUrl="/videos/star_background_video_very_fast.mp4"
        fallbackImage="/images/stars_background.png"
      />
      
      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-primary-950/60 via-primary-950/40 to-primary-950/80"></div>
      
      {/* Moving Stars Effect */}
      <div className="absolute inset-0 opacity-30">
        <div className="stars-small"></div>
        <div className="stars-medium"></div>
        <div className="stars-large"></div>
      </div>
      
      <div className="container mx-auto px-4 pt-24 relative z-10">
        <div className="flex flex-col lg:flex-row items-center">
          <div className="lg:w-7/12 text-center lg:text-left">
            <AnimatedSection direction="down" delay={0.2}>
              <div className="inline-flex items-center gap-2 bg-primary-900/50 text-primary-200 px-4 py-2 rounded-full text-sm font-medium mb-6">
                <img src="/images/site_logo_150px.png" alt="Logo" className="h-5 w-5" />
                <span>Veteran-Owned Technology Initiative</span>
              </div>
            </AnimatedSection>
            
            <AnimatedSection>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold text-white leading-tight mb-6">
                Empowering Veterans with <span className="text-accent-500">AI-Powered</span> Digital Solutions
              </h1>
            </AnimatedSection>
            
            <AnimatedSection delay={0.3}>
              <p className="text-lg text-gray-300 mb-8 max-w-2xl mx-auto lg:mx-0">
                Helping transitioning service members, veteran entrepreneurs, and military spouses launch modern websites and digital tools through AI automation.
              </p>
            </AnimatedSection>
            
            <AnimatedSection delay={0.5}>
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Button variant="primary" size="lg" to="/intake">
                  Get Started
                </Button>
                <Button variant="accent" size="lg" to="/login?mode=signup">
                  Sign Up
                </Button>
                <Button variant="outline" size="lg" to="/process" className="text-white border-white hover:bg-white/10">
                  Learn How It Works
                </Button>
              </div>
            </AnimatedSection>
            
            <AnimatedSection delay={0.7}>
              <div className="mt-10 text-gray-400 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-8">
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-2">
                    {[1, 2, 3].map((i) => (
                      <img 
                        key={i}
                        className="w-8 h-8 rounded-full border-2 border-primary-950"
                        src={`https://randomuser.me/api/portraits/men/${20 + i}.jpg`}
                        alt="User" 
                      />
                    ))}
                  </div>
                  <span className="text-sm">500+ Veterans Helped</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm">⭐️⭐️⭐️⭐️⭐️ 4.9/5 Satisfaction</span>
                </div>
              </div>
            </AnimatedSection>
          </div>
          
          <motion.div 
            className="lg:w-5/12 mt-10 lg:mt-0"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
          >
            <div className="relative mx-auto max-w-md">
              <div className="absolute -inset-1 bg-gradient-to-r from-accent-500 to-primary-500 rounded-lg blur-md opacity-75"></div>
              <div className="relative bg-primary-900 border border-primary-800 rounded-lg shadow-xl overflow-hidden">
                <img 
                  src="https://images.pexels.com/photos/7688336/pexels-photo-7688336.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750" 
                  alt="Veteran entrepreneur with laptop" 
                  className="w-full h-64 object-cover"
                />
                <div className="absolute top-4 right-4">
                  <img
                    src="/images/site_logo_300px.png"
                    alt="CodeOfHonor.ai Logo"
                    className="h-20 w-20"
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-white mb-2">From Service to Success</h3>
                  <p className="text-gray-400 text-sm mb-4">
                    "CodeOfHonor.ai helped me launch my business website in just 48 hours. The AI-powered process was simple and the results exceeded my expectations."
                  </p>
                  <div className="flex items-center">
                    <img 
                      src="https://randomuser.me/api/portraits/men/34.jpg" 
                      alt="Customer testimonial" 
                      className="w-10 h-10 rounded-full mr-4"
                    />
                    <div>
                      <p className="text-white font-medium">Michael R.</p>
                      <p className="text-xs text-gray-400">US Army Veteran, Small Business Owner</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;