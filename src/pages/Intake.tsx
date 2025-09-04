import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, ChevronRight, ChevronLeft, Loader } from 'lucide-react';
import AnimatedSection from '../components/AnimatedSection';
import Button from '../components/Button';
import { supabase } from '../lib/supabase';

// Step interfaces
interface Step {
  title: string;
  description: string;
}

// FormData interface
interface FormData {
  businessName: string;
  businessType: string;
  projectGoals: string[];
  websiteType: string;
  designPreferences: string[];
  colorPreferences: string[];
  contentAvailable: string;
  existingWebsite: string;
  specialFeatures: string[];
  timeline: string;
  budget: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  vetStatus: string;
  additionalInfo: string;
}

const Intake: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submissionId, setSubmissionId] = useState<string>('');
  const [error, setError] = useState<string>('');
  
  // Initial form data
  const [formData, setFormData] = useState<FormData>({
    businessName: '',
    businessType: '',
    projectGoals: [],
    websiteType: '',
    designPreferences: [],
    colorPreferences: [],
    contentAvailable: '',
    existingWebsite: '',
    specialFeatures: [],
    timeline: '',
    budget: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    vetStatus: '',
    additionalInfo: '',
  });
  
  // Define the steps
  const steps: Step[] = [
    {
      title: 'Business Information',
      description: 'Tell us about your business or organization',
    },
    {
      title: 'Website Goals',
      description: 'What do you want your website to accomplish?',
    },
    {
      title: 'Design Preferences',
      description: 'Tell us about your style and design preferences',
    },
    {
      title: 'Features & Timeline',
      description: 'What features do you need and when do you need them?',
    },
    {
      title: 'Contact Information',
      description: 'How can we reach you for project updates?',
    },
    {
      title: 'Review & Submit',
      description: 'Review your information before submission',
    },
  ];
  
  // Handle form field changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };
  
  // Handle checkbox changes
  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, checked } = e.target;
    
    if (checked) {
      setFormData({
        ...formData,
        [name]: [...(formData[name as keyof FormData] as string[]), value],
      });
    } else {
      setFormData({
        ...formData,
        [name]: (formData[name as keyof FormData] as string[]).filter(
          (item) => item !== value
        ),
      });
    }
  };
  
  // Handle next step
  const handleNextStep = () => {
    window.scrollTo(0, 0);
    setCurrentStep(currentStep + 1);
  };
  
  // Handle previous step
  const handlePrevStep = () => {
    window.scrollTo(0, 0);
    setCurrentStep(currentStep - 1);
  };
  
  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    
    try {
      // Call the Supabase Edge Function
      const { data, error } = await supabase.functions.invoke('submit-intake-form', {
        body: formData
      });

      if (error) {
        throw error;
      }

      if (data.success) {
        setSubmissionId(data.submissionId);
        setIsSubmitted(true);
      } else {
        throw new Error(data.error || 'Submission failed');
      }
    } catch (error: any) {
      console.error('Form submission error:', error);
      setError(error.message || 'Failed to submit form. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen pt-24 pb-12"
    >
      <div className="container mx-auto px-4">
        <AnimatedSection className="max-w-3xl mx-auto mb-8 text-center">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">Website Project Intake</h1>
          <p className="text-gray-600 mb-8">
            Let's get started on your website journey. Fill out the form below to tell us about your project.
          </p>
          
          {/* Progress bar */}
          <div className="relative pt-4">
            <div className="flex mb-2 items-center justify-between">
              <div className="flex items-center">
                <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-primary-600 bg-primary-100">
                  Progress
                </span>
              </div>
              <div className="text-right">
                <span className="text-xs font-semibold inline-block text-primary-600">
                  {Math.round(((currentStep + 1) / steps.length) * 100)}%
                </span>
              </div>
            </div>
            <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-primary-100">
              <div
                style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
                className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-primary-600 transition-all duration-500"
              ></div>
            </div>
          </div>
          
          {/* Steps indicator */}
          <div className="hidden md:flex justify-between items-center mb-8 relative">
            {steps.map((step, index) => (
              <div 
                key={index} 
                className={`flex flex-col items-center relative z-10 ${
                  index <= currentStep ? 'text-primary-600' : 'text-gray-400'
                }`}
              >
                <div 
                  className={`w-10 h-10 flex items-center justify-center rounded-full transition-colors ${
                    index < currentStep 
                      ? 'bg-primary-600 text-white' 
                      : index === currentStep 
                      ? 'border-2 border-primary-600 text-primary-600' 
                      : 'border-2 border-gray-300 text-gray-400'
                  }`}
                >
                  {index < currentStep ? (
                    <Check size={20} />
                  ) : (
                    <span>{index + 1}</span>
                  )}
                </div>
                <span className="text-xs mt-2 font-medium">{step.title}</span>
              </div>
            ))}
            
            {/* Connecting line */}
            <div className="absolute top-5 left-0 right-0 h-[2px] bg-gray-300 -z-10 transform -translate-y-1/2"></div>
            <div 
              className="absolute top-5 left-0 h-[2px] bg-primary-600 -z-10 transform -translate-y-1/2 transition-all duration-500"
              style={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
            ></div>
          </div>
        </AnimatedSection>
        
        {isSubmitted ? (
          <AnimatedSection className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-8 text-center">
            <div className="bg-green-100 text-green-700 p-4 rounded-full inline-flex items-center justify-center mb-6">
              <Check size={32} />
            </div>
            <h2 className="text-2xl font-bold mb-4">Project Submitted Successfully!</h2>
            <p className="text-gray-600 mb-6">
              Thank you for submitting your website project! We'll review your information and get back to you within 24 hours to discuss next steps.
            </p>
            <p className="text-gray-600 mb-4">
              A confirmation email has been sent to <span className="font-semibold">{formData.email}</span>
            </p>
            {submissionId && (
              <p className="text-sm text-gray-500 mb-8">
                Submission ID: {submissionId}
              </p>
            )}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="primary" to="/">
                Return to Home
              </Button>
              <Button variant="outline" to="/process">
                Learn About Our Process
              </Button>
            </div>
          </AnimatedSection>
        ) : (
          <AnimatedSection className="max-w-3xl mx-auto bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="bg-primary-900 text-white p-6">
              <h2 className="text-xl font-bold">{steps[currentStep].title}</h2>
              <p className="text-primary-200">{steps[currentStep].description}</p>
            </div>
            
            {error && (
              <div className="bg-red-50 border-l-4 border-red-400 p-4 m-6">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-red-700">{error}</p>
                  </div>
                </div>
              </div>
            )}
            
            <form onSubmit={handleSubmit} className="p-6">
              {/* Step 1: Business Information */}
              {currentStep === 0 && (
                <div className="space-y-6">
                  <div>
                    <label htmlFor="businessName" className="block text-sm font-medium text-gray-700 mb-1">
                      Business/Organization Name*
                    </label>
                    <input
                      type="text"
                      id="businessName"
                      name="businessName"
                      className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-md focus:ring-primary-500 focus:border-primary-500 block w-full p-3"
                      placeholder="e.g., Veteran Services LLC"
                      value={formData.businessName}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="businessType" className="block text-sm font-medium text-gray-700 mb-1">
                      Business/Organization Type*
                    </label>
                    <select
                      id="businessType"
                      name="businessType"
                      className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-md focus:ring-primary-500 focus:border-primary-500 block w-full p-3"
                      value={formData.businessType}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select business type</option>
                      <option value="Service Business">Service Business</option>
                      <option value="Retail/E-commerce">Retail/E-commerce</option>
                      <option value="Consulting">Consulting</option>
                      <option value="Healthcare">Healthcare</option>
                      <option value="Education">Education</option>
                      <option value="Nonprofit">Nonprofit</option>
                      <option value="Manufacturing">Manufacturing</option>
                      <option value="Technology">Technology</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      What are your primary business goals?* (Select all that apply)
                    </label>
                    <div className="space-y-2">
                      {['Increase brand awareness', 'Generate leads/sales', 'Provide information', 'Establish credibility', 'Improve customer service', 'Build community'].map((goal) => (
                        <label key={goal} className="flex items-start">
                          <input
                            type="checkbox"
                            name="projectGoals"
                            value={goal}
                            checked={formData.projectGoals.includes(goal)}
                            onChange={handleCheckboxChange}
                            className="mt-1 mr-2"
                          />
                          <span>{goal}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              
              {/* Step 2: Website Goals */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  <div>
                    <label htmlFor="websiteType" className="block text-sm font-medium text-gray-700 mb-1">
                      What type of website do you need?*
                    </label>
                    <select
                      id="websiteType"
                      name="websiteType"
                      className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-md focus:ring-primary-500 focus:border-primary-500 block w-full p-3"
                      value={formData.websiteType}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select website type</option>
                      <option value="Business/Corporate">Business/Corporate</option>
                      <option value="E-commerce/Online Store">E-commerce/Online Store</option>
                      <option value="Portfolio">Portfolio</option>
                      <option value="Blog/Content">Blog/Content</option>
                      <option value="Nonprofit/Organization">Nonprofit/Organization</option>
                      <option value="Landing Page">Landing Page</option>
                      <option value="Membership Site">Membership Site</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  
                  <div>
                    <label htmlFor="existingWebsite" className="block text-sm font-medium text-gray-700 mb-1">
                      Do you have an existing website?*
                    </label>
                    <select
                      id="existingWebsite"
                      name="existingWebsite"
                      className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-md focus:ring-primary-500 focus:border-primary-500 block w-full p-3"
                      value={formData.existingWebsite}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select an option</option>
                      <option value="No, this is a new website">No, this is a new website</option>
                      <option value="Yes, but it needs a complete redesign">Yes, but it needs a complete redesign</option>
                      <option value="Yes, it needs some updates">Yes, it needs some updates</option>
                    </select>
                  </div>
                  
                  <div>
                    <label htmlFor="contentAvailable" className="block text-sm font-medium text-gray-700 mb-1">
                      Do you have content (text, images) for your website?*
                    </label>
                    <select
                      id="contentAvailable"
                      name="contentAvailable"
                      className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-md focus:ring-primary-500 focus:border-primary-500 block w-full p-3"
                      value={formData.contentAvailable}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select an option</option>
                      <option value="Yes, all content is ready">Yes, all content is ready</option>
                      <option value="Partially, some content is ready">Partially, some content is ready</option>
                      <option value="No, I need help creating content">No, I need help creating content</option>
                    </select>
                  </div>
                </div>
              )}
              
              {/* Step 3: Design Preferences */}
              {currentStep === 2 && (
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      What style preferences do you have?* (Select all that apply)
                    </label>
                    <div className="space-y-2">
                      {['Modern/Sleek', 'Traditional/Classic', 'Minimalist', 'Bold/Vibrant', 'Corporate/Professional', 'Casual/Friendly', 'Technical/Innovative', 'Patriotic/Military-inspired'].map((style) => (
                        <label key={style} className="flex items-start">
                          <input
                            type="checkbox"
                            name="designPreferences"
                            value={style}
                            checked={formData.designPreferences.includes(style)}
                            onChange={handleCheckboxChange}
                            className="mt-1 mr-2"
                          />
                          <span>{style}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Do you have color preferences?* (Select all that apply)
                    </label>
                    <div className="space-y-2">
                      {[
                        'Red, White & Blue (Patriotic)',
                        'Navy & Gold',
                        'Earth Tones',
                        'Bold & Bright',
                        'Monochromatic/Grayscale',
                        'Pastels',
                        'Match my existing brand colors',
                        'No preference, let your designers decide'
                      ].map((color) => (
                        <label key={color} className="flex items-start">
                          <input
                            type="checkbox"
                            name="colorPreferences"
                            value={color}
                            checked={formData.colorPreferences.includes(color)}
                            onChange={handleCheckboxChange}
                            className="mt-1 mr-2"
                          />
                          <span>{color}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              
              {/* Step 4: Features & Timeline */}
              {currentStep === 3 && (
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      What special features do you need?* (Select all that apply)
                    </label>
                    <div className="space-y-2">
                      {[
                        'Contact Form',
                        'Image Gallery',
                        'Blog/News Section',
                        'Online Store/E-commerce',
                        'User Accounts',
                        'Social Media Integration',
                        'Email Newsletter Signup',
                        'Testimonials/Reviews',
                        'Online Booking System',
                        'Live Chat',
                        'Video Integration'
                      ].map((feature) => (
                        <label key={feature} className="flex items-start">
                          <input
                            type="checkbox"
                            name="specialFeatures"
                            value={feature}
                            checked={formData.specialFeatures.includes(feature)}
                            onChange={handleCheckboxChange}
                            className="mt-1 mr-2"
                          />
                          <span>{feature}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <label htmlFor="timeline" className="block text-sm font-medium text-gray-700 mb-1">
                      When do you need your website completed?*
                    </label>
                    <select
                      id="timeline"
                      name="timeline"
                      className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-md focus:ring-primary-500 focus:border-primary-500 block w-full p-3"
                      value={formData.timeline}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select timeline</option>
                      <option value="ASAP (1-2 weeks)">ASAP (1-2 weeks)</option>
                      <option value="Soon (2-4 weeks)">Soon (2-4 weeks)</option>
                      <option value="Flexible (1-2 months)">Flexible (1-2 months)</option>
                      <option value="Long-term (3+ months)">Long-term (3+ months)</option>
                    </select>
                  </div>
                  
                  <div>
                    <label htmlFor="budget" className="block text-sm font-medium text-gray-700 mb-1">
                      What is your approximate budget for this project?*
                    </label>
                    <select
                      id="budget"
                      name="budget"
                      className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-md focus:ring-primary-500 focus:border-primary-500 block w-full p-3"
                      value={formData.budget}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select budget range</option>
                      <option value="$199 - $349">$199 - $349</option>
                      <option value="$350 - $699">$350 - $699</option>
                      <option value="$700 - $1,500">$700 - $1,500</option>
                      <option value="$1,500+">$1,500+</option>
                      <option value="Not sure yet">Not sure yet</option>
                    </select>
                  </div>
                </div>
              )}
              
              {/* Step 5: Contact Information */}
              {currentStep === 4 && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">
                        First Name*
                      </label>
                      <input
                        type="text"
                        id="firstName"
                        name="firstName"
                        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-md focus:ring-primary-500 focus:border-primary-500 block w-full p-3"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    
                    <div>
                      <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1">
                        Last Name*
                      </label>
                      <input
                        type="text"
                        id="lastName"
                        name="lastName"
                        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-md focus:ring-primary-500 focus:border-primary-500 block w-full p-3"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                      Email Address*
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-md focus:ring-primary-500 focus:border-primary-500 block w-full p-3"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-md focus:ring-primary-500 focus:border-primary-500 block w-full p-3"
                      placeholder="e.g., (555) 123-4567"
                      value={formData.phone}
                      onChange={handleInputChange}
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="vetStatus" className="block text-sm font-medium text-gray-700 mb-1">
                      Military/Veteran Status*
                    </label>
                    <select
                      id="vetStatus"
                      name="vetStatus"
                      className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-md focus:ring-primary-500 focus:border-primary-500 block w-full p-3"
                      value={formData.vetStatus}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select status</option>
                      <option value="Veteran">Veteran</option>
                      <option value="Active Duty">Active Duty</option>
                      <option value="Reserves/National Guard">Reserves/National Guard</option>
                      <option value="Military Spouse/Family">Military Spouse/Family</option>
                      <option value="None (Supporting Veterans)">None (Supporting Veterans)</option>
                    </select>
                  </div>
                  
                  <div>
                    <label htmlFor="additionalInfo" className="block text-sm font-medium text-gray-700 mb-1">
                      Additional Information
                    </label>
                    <textarea
                      id="additionalInfo"
                      name="additionalInfo"
                      rows={4}
                      className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-md focus:ring-primary-500 focus:border-primary-500 block w-full p-3"
                      placeholder="Any other details you'd like to share about your project..."
                      value={formData.additionalInfo}
                      onChange={handleInputChange}
                    ></textarea>
                  </div>
                </div>
              )}
              
              {/* Step 6: Review & Submit */}
              {currentStep === 5 && (
                <div className="space-y-6">
                  <div className="bg-gray-50 p-4 rounded-md">
                    <h3 className="text-lg font-bold mb-4">Review Your Information</h3>
                    
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium text-primary-700">Business Information</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-2 gap-x-4 mt-1">
                          <div>
                            <span className="text-sm text-gray-500">Business Name:</span>
                            <p>{formData.businessName}</p>
                          </div>
                          <div>
                            <span className="text-sm text-gray-500">Business Type:</span>
                            <p>{formData.businessType}</p>
                          </div>
                        </div>
                        <div className="mt-2">
                          <span className="text-sm text-gray-500">Business Goals:</span>
                          <p>{formData.projectGoals.join(', ')}</p>
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-medium text-primary-700">Website Details</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-2 gap-x-4 mt-1">
                          <div>
                            <span className="text-sm text-gray-500">Website Type:</span>
                            <p>{formData.websiteType}</p>
                          </div>
                          <div>
                            <span className="text-sm text-gray-500">Existing Website:</span>
                            <p>{formData.existingWebsite}</p>
                          </div>
                          <div>
                            <span className="text-sm text-gray-500">Content Available:</span>
                            <p>{formData.contentAvailable}</p>
                          </div>
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-medium text-primary-700">Design & Features</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-2 gap-x-4 mt-1">
                          <div>
                            <span className="text-sm text-gray-500">Design Style:</span>
                            <p>{formData.designPreferences.join(', ')}</p>
                          </div>
                          <div>
                            <span className="text-sm text-gray-500">Color Preferences:</span>
                            <p>{formData.colorPreferences.join(', ')}</p>
                          </div>
                          <div>
                            <span className="text-sm text-gray-500">Special Features:</span>
                            <p>{formData.specialFeatures.join(', ')}</p>
                          </div>
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-medium text-primary-700">Project Details</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-2 gap-x-4 mt-1">
                          <div>
                            <span className="text-sm text-gray-500">Timeline:</span>
                            <p>{formData.timeline}</p>
                          </div>
                          <div>
                            <span className="text-sm text-gray-500">Budget:</span>
                            <p>{formData.budget}</p>
                          </div>
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-medium text-primary-700">Contact Information</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-2 gap-x-4 mt-1">
                          <div>
                            <span className="text-sm text-gray-500">Name:</span>
                            <p>{formData.firstName} {formData.lastName}</p>
                          </div>
                          <div>
                            <span className="text-sm text-gray-500">Email:</span>
                            <p>{formData.email}</p>
                          </div>
                          <div>
                            <span className="text-sm text-gray-500">Phone:</span>
                            <p>{formData.phone || 'Not provided'}</p>
                          </div>
                          <div>
                            <span className="text-sm text-gray-500">Veteran Status:</span>
                            <p>{formData.vetStatus}</p>
                          </div>
                        </div>
                      </div>
                      
                      {formData.additionalInfo && (
                        <div>
                          <h4 className="font-medium text-primary-700">Additional Information</h4>
                          <p className="mt-1">{formData.additionalInfo}</p>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="bg-primary-50 p-4 rounded-md">
                    <div className="flex items-start">
                      <input
                        type="checkbox"
                        id="agreement"
                        className="mt-1 mr-2"
                        required
                      />
                      <label htmlFor="agreement" className="text-sm">
                        I understand that by submitting this form, I'm authorizing CodeOfHonor.ai to contact me regarding my website project. I acknowledge that my information will be used to create my website according to the AI-assisted process described.
                      </label>
                    </div>
                  </div>
                </div>
              )}
              
              <div className="mt-8 flex justify-between">
                {currentStep > 0 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handlePrevStep}
                    className="flex items-center"
                  >
                    <ChevronLeft size={16} className="mr-1" />
                    Previous
                  </Button>
                )}
                
                {currentStep < steps.length - 1 ? (
                  <Button
                    type="button"
                    variant="primary"
                    onClick={handleNextStep}
                    className="flex items-center ml-auto"
                  >
                    Next
                    <ChevronRight size={16} className="ml-1" />
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    variant="primary"
                    className="flex items-center ml-auto"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader size={16} className="animate-spin mr-2" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        Submit Project
                        <Check size={16} className="ml-1" />
                      </>
                    )}
                  </Button>
                )}
              </div>
            </form>
          </AnimatedSection>
        )}
      </div>
    </motion.div>
  );
};

export default Intake;