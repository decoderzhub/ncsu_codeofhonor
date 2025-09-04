import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar } from 'react-calendar';
import { format } from 'date-fns';
import { createCheckoutSession } from '../lib/stripe';
import { products } from '../stripe-config';
import AnimatedSection from '../components/AnimatedSection';
import Button from '../components/Button';
import 'react-calendar/dist/Calendar.css';

interface TimeSlot {
  time: string;
  available: boolean;
}

const Cart: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [projectName, setProjectName] = useState('');
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // For demo purposes, we'll use the Business Builder package
  const selectedProduct = products.find(p => p.name === 'Business Builder') || products[1];

  // Generate time slots for the selected date
  const timeSlots: TimeSlot[] = [
    { time: '9:00 AM', available: true },
    { time: '9:30 AM', available: true },
    { time: '10:00 AM', available: true },
    { time: '10:30 AM', available: false },
    { time: '11:00 AM', available: true },
    { time: '11:30 AM', available: true },
    { time: '1:00 PM', available: true },
    { time: '1:30 PM', available: true },
    { time: '2:00 PM', available: false },
    { time: '2:30 PM', available: true },
    { time: '3:00 PM', available: true },
    { time: '3:30 PM', available: true },
  ];

  const handleDateChange = (date: Date) => {
    setSelectedDate(date);
    setSelectedTime(null);
  };

  const handleCheckout = async () => {
    if (!selectedDate || !selectedTime || !projectName) {
      alert('Please fill in all required fields');
      return;
    }

    setIsLoading(true);

    try {
      // Create checkout session using our Stripe integration
      await createCheckoutSession(selectedProduct.priceId);
    } catch (error) {
      console.error('Error:', error);
      alert(`Payment failed: ${error.message}. Please try again.`);
    } finally {
      setIsLoading(false);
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
        <AnimatedSection className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="p-6 bg-primary-900 text-white">
              <h1 className="text-2xl font-bold">Complete Your Order</h1>
              <p className="text-primary-200">Schedule your website consultation and complete your payment</p>
            </div>

            <div className="p-6">
              <div className="mb-8">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Project Name*
                </label>
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Enter your project name"
                  required
                />
              </div>

              <div className="mb-8">
                <h2 className="text-lg font-bold mb-4">Select Consultation Date & Time</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <Calendar
                      onChange={handleDateChange}
                      value={selectedDate}
                      minDate={new Date()}
                      className="w-full rounded-lg border border-gray-200"
                    />
                  </div>

                  <div>
                    <h3 className="font-medium mb-3">Available Time Slots</h3>
                    {selectedDate ? (
                      <div className="grid grid-cols-2 gap-2">
                        {timeSlots.map((slot, index) => (
                          <button
                            key={index}
                            onClick={() => setSelectedTime(slot.time)}
                            disabled={!slot.available}
                            className={`p-2 rounded-md text-sm font-medium transition-colors ${
                              selectedTime === slot.time
                                ? 'bg-primary-600 text-white'
                                : slot.available
                                ? 'bg-gray-100 hover:bg-gray-200 text-gray-800'
                                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            }`}
                          >
                            {slot.time}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500">Please select a date first</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-6">
                <div className="mb-6">
                  <h3 className="font-bold text-lg mb-2">Order Summary</h3>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex justify-between mb-2">
                      <span>{selectedProduct.name}</span>
                      <span className="font-medium">{selectedProduct.price}</span>
                    </div>
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>Consultation Session</span>
                      <span>Included</span>
                    </div>
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <p className="text-sm text-gray-600">{selectedProduct.description}</p>
                    </div>
                  </div>
                </div>

                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  onClick={handleCheckout}
                  disabled={isLoading || !selectedDate || !selectedTime || !projectName}
                >
                  {isLoading ? 'Processing...' : 'Proceed to Payment'}
                </Button>
              </div>
            </div>
          </div>
        </AnimatedSection>
      </div>
    </motion.div>
  );
};

export default Cart;