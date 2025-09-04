import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { Mail, Phone, MapPin, Send, Loader } from 'lucide-react';
import AnimatedSection from '../components/AnimatedSection';
import Button from '../components/Button';
import { supabase } from '../lib/supabase';

const Contact: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name || !email || !message) {
      setSubmitError('Please fill in all required fields');
      return;
    }
    
    setIsSubmitting(true);
    setSubmitError('');
    
    try {
      // Call the Edge Function to send the contact email
      const { data, error } = await supabase.functions.invoke('send-contact-email', {
        body: {
          name: name.trim(),
          email: email.trim(),
          message: message.trim()
        }
      });

      if (error) {
        throw error;
      }

      if (data.success) {
        setIsSubmitted(true);
        setName('');
        setEmail('');
        setMessage('');
      } else {
        throw new Error(data.error || 'Failed to send message');
      }
    } catch (error: any) {
      console.error('Contact form submission error:', error);
      setSubmitError(error.message || 'Failed to send message. Please try again or contact us directly.');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <>
      <Helmet>
        <title>Contact Us | CodeOfHonor.ai - Get in Touch with Our Veteran Team</title>
        <meta name="description" content="Contact CodeOfHonor.ai for questions about our AI-powered website services for veterans. Call (206) 227-9124 or email info@codeofhonor.ai. Based in Largo, FL." />
        <meta name="keywords" content="contact CodeOfHonor.ai, veteran website support, military website help, website consultation" />
        <meta property="og:title" content="Contact Us | CodeOfHonor.ai - Get in Touch with Our Veteran Team" />
        <meta property="og:description" content="Contact CodeOfHonor.ai for questions about our AI-powered website services for veterans. Call (206) 227-9124 or email info@codeofhonor.ai." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://codeofhonor.ai/contact" />
        <link rel="canonical" href="https://codeofhonor.ai/contact" />
        <script type="application/ld+json">
          {`
            ${JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ContactPage",
              "name": "Contact CodeOfHonor.ai",
              "description": "Get in touch with our veteran development team for website questions and support",
              "mainEntity": {
                "@type": "Organization",
                "name": "CodeOfHonor.ai",
                "contactPoint": [
                  {
                    "@type": "ContactPoint",
                    "telephone": "+1-206-227-9124",
                    "contactType": "customer service",
                    "email": "info@codeofhonor.ai",
                    "availableLanguage": "English"
                  }
                ],
                "address": {
                  "@type": "PostalAddress",
                  "addressLocality": "Largo",
                  "addressRegion": "FL",
                  "addressCountry": "US"
                }
              }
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
            <h1 className="text-4xl md:text-5xl font-bold mb-6">Contact Us</h1>
            <p className="text-xl text-gray-300 mb-8">
              Have questions or ready to discuss your website project? Our team of veteran developers is here to help.
            </p>
          </AnimatedSection>
        </div>
      </header>
      
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto flex flex-col md:flex-row gap-12">
            <AnimatedSection className="md:w-1/3" direction="left">
              <div className="bg-gray-50 p-8 rounded-lg h-full">
                <h3 className="text-2xl font-bold mb-6">Get In Touch</h3>
                
                <div className="space-y-6">
                  <div className="flex items-start">
                    <div className="bg-primary-100 text-primary-600 p-3 rounded-full mr-4">
                      <Mail size={20} />
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1">Email Us</h4>
                      <p className="text-gray-600">Darin@codeofhonor.ai</p>
                      <p className="text-gray-600">Kasi@codeofhonor.ai</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <div className="bg-accent-100 text-accent-600 p-3 rounded-full mr-4">
                      <Phone size={20} />
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1">Call Us</h4>
                      <p className="text-gray-600">(206) 227-9124</p>
                      <p className="text-gray-600">Mon-Fri, 9am-5pm PT</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <div className="bg-gold-100 text-gold-600 p-3 rounded-full mr-4">
                      <MapPin size={20} />
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1">Our Location</h4>
                      <p className="text-gray-600">Florida State</p>
                      <p className="text-gray-600">United States</p>
                    </div>
                  </div>
                </div>
                
                <aside className="mt-8 pt-8 border-t border-gray-200">
                  <h4 className="font-semibold mb-3">Follow Us</h4>
                  <div className="flex space-x-4">
                    <a href="#" className="bg-gray-200 hover:bg-primary-100 text-gray-700 hover:text-primary-600 p-2 rounded-full transition-colors">
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
                    </a>
                    <a href="#" className="bg-gray-200 hover:bg-primary-100 text-gray-700 hover:text-primary-600 p-2 rounded-full transition-colors">
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path></svg>
                    </a>
                    <a href="#" className="bg-gray-200 hover:bg-primary-100 text-gray-700 hover:text-primary-600 p-2 rounded-full transition-colors">
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
                    </a>
                    <a href="#" className="bg-gray-200 hover:bg-primary-100 text-gray-700 hover:text-primary-600 p-2 rounded-full transition-colors">
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>
                    </a>
                  </div>
                </aside>
              </div>
            </AnimatedSection>
            
            <AnimatedSection className="md:w-2/3" direction="right">
              <div className="bg-white p-8 rounded-lg shadow-lg border border-gray-200">
                <h3 className="text-2xl font-bold mb-6">Send Us a Message</h3>
                
                {/* Error Message */}
                {submitError && (
                  <div className="mb-6 bg-red-50 border border-red-200 text-red-700 rounded-md p-4">
                    <p className="text-sm">{submitError}</p>
                  </div>
                )}
                
                {isSubmitted ? (
                  <div className="text-center py-12">
                    <div className="bg-green-100 text-green-700 p-4 rounded-full inline-flex items-center justify-center mb-6">
                      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                    </div>
                    <h4 className="text-xl font-bold mb-2">Message Sent Successfully!</h4>
                    <p className="text-gray-600 mb-6">
                      Thank you for reaching out. We'll get back to you as soon as possible.
                    </p>
                    <Button
                      variant="primary"
                      onClick={() => { setIsSubmitted(false); setSubmitError(''); }}
                    >
                      Send Another Message
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                      <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                        Your Name
                      </label>
                      <input
                        type="text"
                        id="name"
                        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-md focus:ring-primary-500 focus:border-primary-500 block w-full p-3"
                        placeholder="John Smith"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </div>
                    
                    <div className="mb-4">
                      <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        id="email"
                        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-md focus:ring-primary-500 focus:border-primary-500 block w-full p-3"
                        placeholder="name@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                    
                    <div className="mb-6">
                      <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
                        Your Message
                      </label>
                      <textarea
                        id="message"
                        rows={5}
                        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-md focus:ring-primary-500 focus:border-primary-500 block w-full p-3"
                        placeholder="Tell us about your project or ask any questions..."
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        required
                      ></textarea>
                    </div>
                    
                    <Button
                      variant="primary"
                      size="lg"
                      type="submit"
                      disabled={isSubmitting}
                      className="flex items-center justify-center"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader size={20} className="animate-spin mr-2" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <Send size={20} className="mr-2" />
                          Send Message
                        </>
                      )}
                    </Button>
                  </form>
                )}
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>
      
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <AnimatedSection className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Frequently Asked Questions</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Find quick answers to common questions about our services.
            </p>
          </AnimatedSection>
          
          <div className="max-w-3xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
            <AnimatedSection className="bg-white p-6 rounded-lg shadow-sm" delay={0.1}>
              <h3 className="text-lg font-bold mb-3">How quickly can I get my website?</h3>
              <p className="text-gray-600">
                Our standard turnaround time is 7 days from initial intake to website launch. Rush options are available for urgent needs.
              </p>
            </AnimatedSection>
            
            <AnimatedSection className="bg-white p-6 rounded-lg shadow-sm" delay={0.2}>
              <h3 className="text-lg font-bold mb-3">Do I need technical knowledge?</h3>
              <p className="text-gray-600">
                Not at all! Our service is designed for non-technical users. You simply describe your business and needs in plain English.
              </p>
            </AnimatedSection>
            
            <AnimatedSection className="bg-white p-6 rounded-lg shadow-sm" delay={0.3}>
              <h3 className="text-lg font-bold mb-3">What types of businesses do you serve?</h3>
              <p className="text-gray-600">
                We serve all types of veteran-owned businesses and organizations, from service providers to e-commerce shops and nonprofits.
              </p>
            </AnimatedSection>
            
            <AnimatedSection className="bg-white p-6 rounded-lg shadow-sm" delay={0.4}>
              <h3 className="text-lg font-bold mb-3">Do you offer ongoing support?</h3>
              <p className="text-gray-600">
                Yes, all our packages include basic support, and we offer additional maintenance packages for ongoing needs.
              </p>
            </AnimatedSection>
          </div>
        </div>
      </section>
    </motion.div>
    </>
  );
};

export default Contact;