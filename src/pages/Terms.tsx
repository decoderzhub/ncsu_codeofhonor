import React from 'react';
import { motion } from 'framer-motion';
import AnimatedSection from '../components/AnimatedSection';

const Terms: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <section className="pt-32 pb-24 bg-primary-900 text-white">
        <div className="container mx-auto px-4">
          <AnimatedSection className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">Terms of Service</h1>
            <p className="text-xl text-gray-300">
              Last updated: March 18, 2025
            </p>
          </AnimatedSection>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto prose prose-lg">
            <AnimatedSection>
              <h2>Agreement to Terms</h2>
              <p>
                By accessing or using CodeOfHonor.ai's services, you agree to be bound by these Terms of Service. If you disagree with any part of these terms, you may not access our services.
              </p>

              <h2>Services Description</h2>
              <p>
                CodeOfHonor.ai provides AI-powered website development services specifically designed for veterans, active military members, and military spouses. Our services include:
              </p>
              <ul>
                <li>Website design and development</li>
                <li>AI-assisted content creation</li>
                <li>Website hosting setup</li>
                <li>Technical support and training</li>
              </ul>

              <h2>Payment Terms</h2>
              <p>
                Payment is required in full before website development begins. All prices are in US dollars. Refunds are available within 14 days of purchase if no work has commenced on your project.
              </p>

              <h2>Intellectual Property</h2>
              <p>
                Upon full payment, you own the rights to your website's content and design. CodeOfHonor.ai retains rights to our proprietary AI technology and development processes.
              </p>

              <h2>User Responsibilities</h2>
              <p>You agree to:</p>
              <ul>
                <li>Provide accurate information for your website</li>
                <li>Respond to development questions in a timely manner</li>
                <li>Use our services in compliance with all applicable laws</li>
                <li>Maintain the security of your account credentials</li>
              </ul>

              <h2>Service Limitations</h2>
              <p>
                While we strive to meet all project deadlines, development times may vary based on project complexity and client responsiveness. We reserve the right to refuse service to anyone for any reason.
              </p>

              <h2>Warranty Disclaimer</h2>
              <p>
                Our services are provided "as is" without any warranty of any kind. We do not guarantee that our services will meet all of your requirements or be error-free.
              </p>

              <h2>Limitation of Liability</h2>
              <p>
                CodeOfHonor.ai shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use of our services.
              </p>

              <h2>Changes to Terms</h2>
              <p>
                We reserve the right to modify these terms at any time. We will notify users of any material changes via email or through our website.
              </p>

              <h2>Contact Information</h2>
              <p>
                For questions about these Terms of Service, please contact us at:
              </p>
              <p>
                Email: info@codeofhonor.ai<br />
                Phone: (206) 227-9124<br />
                Address: Largo, FL
              </p>
            </AnimatedSection>
          </div>
        </div>
      </section>
    </motion.div>
  );
};

export default Terms;