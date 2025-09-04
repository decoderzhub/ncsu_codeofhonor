import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, ArrowRight, Home, User } from 'lucide-react';
import { useSearchParams, Link } from 'react-router-dom';
import AnimatedSection from '../components/AnimatedSection';
import Button from '../components/Button';
import { useAuth } from '../hooks/useAuth';

const Success: React.FC = () => {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [orderDetails, setOrderDetails] = useState<any>(null);

  useEffect(() => {
    // Simulate loading time to show success animation
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen pt-24 pb-12 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Processing your order...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen pt-24 pb-12"
    >
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto text-center">
          <AnimatedSection>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="bg-green-100 text-green-600 p-6 rounded-full inline-flex items-center justify-center mb-8"
            >
              <CheckCircle size={64} />
            </motion.div>
          </AnimatedSection>

          <AnimatedSection delay={0.3}>
            <h1 className="text-4xl md:text-5xl font-bold mb-6 text-gray-900">
              Payment Successful!
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Thank you for your purchase. Your order has been confirmed and we'll get started on your project right away.
            </p>
          </AnimatedSection>

          {sessionId && (
            <AnimatedSection delay={0.4}>
              <div className="bg-gray-50 rounded-lg p-6 mb-8">
                <h3 className="text-lg font-semibold mb-2">Order Details</h3>
                <p className="text-sm text-gray-600">
                  Session ID: <span className="font-mono">{sessionId}</span>
                </p>
                <p className="text-sm text-gray-600 mt-2">
                  A confirmation email has been sent to {user?.email}
                </p>
              </div>
            </AnimatedSection>
          )}

          <AnimatedSection delay={0.5}>
            <div className="bg-primary-50 border border-primary-200 rounded-lg p-6 mb-8">
              <h3 className="text-lg font-semibold text-primary-900 mb-3">What's Next?</h3>
              <div className="text-left space-y-3">
                <div className="flex items-start">
                  <div className="bg-primary-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold mr-3 mt-0.5">
                    1
                  </div>
                  <p className="text-primary-800">
                    Our team will review your purchase and contact you within 24 hours
                  </p>
                </div>
                <div className="flex items-start">
                  <div className="bg-primary-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold mr-3 mt-0.5">
                    2
                  </div>
                  <p className="text-primary-800">
                    We'll schedule a consultation call to discuss your project requirements
                  </p>
                </div>
                <div className="flex items-start">
                  <div className="bg-primary-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold mr-3 mt-0.5">
                    3
                  </div>
                  <p className="text-primary-800">
                    Your website development will begin using our AI-powered process
                  </p>
                </div>
              </div>
            </div>
          </AnimatedSection>

          <AnimatedSection delay={0.6}>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="primary" to="/dashboard" className="flex items-center">
                <User size={20} className="mr-2" />
                Go to Dashboard
              </Button>
              <Button variant="outline" to="/" className="flex items-center">
                <Home size={20} className="mr-2" />
                Return Home
              </Button>
            </div>
          </AnimatedSection>

          <AnimatedSection delay={0.7}>
            <div className="mt-12 text-center">
              <p className="text-gray-600 mb-4">
                Need help or have questions?
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link 
                  to="/contact" 
                  className="text-primary-600 hover:text-primary-700 flex items-center justify-center"
                >
                  Contact Support
                  <ArrowRight size={16} className="ml-1" />
                </Link>
                <span className="hidden sm:inline text-gray-400">•</span>
                <a 
                  href="mailto:info@codeofhonor.ai" 
                  className="text-primary-600 hover:text-primary-700"
                >
                  info@codeofhonor.ai
                </a>
                <span className="hidden sm:inline text-gray-400">•</span>
                <a 
                  href="tel:+12062279124" 
                  className="text-primary-600 hover:text-primary-700"
                >
                  (206) 227-9124
                </a>
              </div>
            </div>
          </AnimatedSection>
        </div>
      </div>
    </motion.div>
  );
};

export default Success;