import React, { useState, useEffect } from 'react';
import { Calendar, AlertCircle, Loader, User, Mail, Clock, RefreshCw, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';
import ProtectedContent from '../../components/ProtectedContent';
import Button from '../../components/Button';

interface CalendlyBooking {
  uri: string;
  name: string;
  status: string;
  start_time: string;
  end_time: string;
  event_type: string;
  location?: {
    type: string;
    join_url?: string;
  };
  invitees: Array<{
    uri: string;
    email: string;
    name: string;
    status: string;
    questions_and_answers: Array<{
      question: string;
      answer: string;
    }>;
  }>;
}

const Bookings: React.FC = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<CalendlyBooking[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [errorBookings, setErrorBookings] = useState<string | null>(null);
  const [cancellingBooking, setCancellingBooking] = useState<string | null>(null);

  useEffect(() => {
    // Load Calendly widget script
    const script = document.createElement('script');
    script.src = 'https://assets.calendly.com/assets/external/widget.js';
    script.async = true;
    document.head.appendChild(script);

    return () => {
      // Cleanup script on unmount
      const existingScript = document.querySelector('script[src="https://assets.calendly.com/assets/external/widget.js"]');
      if (existingScript) {
        document.head.removeChild(existingScript);
      }
    };
  }, []);

  const fetchCalendlyBookings = async () => {
    if (user?.role !== 'admin') return;
    
    setLoadingBookings(true);
    setErrorBookings(null);
    
    try {
      const { data, error } = await supabase.functions.invoke('fetch-calendly-bookings', {
        body: {},
      });

      if (error) {
        throw error;
      }

      if (data.success) {
        setBookings(data.bookings);
      } else {
        throw new Error(data.error || 'Failed to fetch bookings');
      }
    } catch (err: any) {
      console.error('Error fetching Calendly bookings:', err);
      setErrorBookings(err.message || 'Failed to load Calendly bookings.');
    } finally {
      setLoadingBookings(false);
    }
  };

  const handleCancelBooking = async (booking: CalendlyBooking) => {
    const confirmCancel = confirm(
      `Are you sure you want to cancel the booking "${booking.name}" scheduled for ${formatDateTime(booking.start_time)}?\n\nThis action cannot be undone and the invitee will be notified.`
    );

    if (!confirmCancel) return;

    setCancellingBooking(booking.uri);

    try {
      const { data, error } = await supabase.functions.invoke('cancel-calendly-booking', {
        body: {
          eventUri: booking.uri,
          reason: 'Cancelled by administrator'
        },
      });

      if (error) {
        throw error;
      }

      if (data.success) {
        // Remove the cancelled booking from local state
        setBookings(bookings.filter(b => b.uri !== booking.uri));
        alert('Booking cancelled successfully!');
      } else {
        throw new Error(data.error || 'Failed to cancel booking');
      }
    } catch (err: any) {
      console.error('Error cancelling booking:', err);
      alert('Failed to cancel booking: ' + err.message);
    } finally {
      setCancellingBooking(null);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchCalendlyBookings();
    }
  }, [user]);

  const formatDateTime = (isoString: string) => {
    return new Date(isoString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  return (
    <ProtectedContent requireEmailVerification={true}>
      <div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">
            {user?.role === 'admin' ? 'Bookings Management' : 'Schedule a Session'}
          </h2>
          <div className="text-sm text-gray-500">
            {user?.role === 'admin' ? 'View and manage all bookings' : 'Book a consultation or training session'}
          </div>
        </div>

        {user?.role === 'admin' ? (
          // Admin view: Display Calendly bookings
          <div className="mb-8">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold">All Scheduled Bookings</h3>
              <Button
                variant="outline"
                onClick={fetchCalendlyBookings}
                disabled={loadingBookings}
                className="flex items-center"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${loadingBookings ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>

            {loadingBookings ? (
              <div className="flex items-center justify-center h-32">
                <Loader className="animate-spin h-8 w-8 text-primary-600" />
                <p className="ml-3 text-gray-600">Loading bookings...</p>
              </div>
            ) : errorBookings ? (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-md p-4 flex items-start">
                <AlertCircle size={20} className="flex-shrink-0 mr-2 mt-0.5" />
                <div>
                  <p className="font-medium">Error loading bookings</p>
                  <p className="text-sm mt-1">{errorBookings}</p>
                </div>
              </div>
            ) : bookings.length === 0 ? (
              <div className="bg-blue-50 border border-blue-200 text-blue-800 rounded-md p-4 flex items-start">
                <AlertCircle size={20} className="flex-shrink-0 mr-2 mt-0.5" />
                <span>No upcoming bookings found.</span>
              </div>
            ) : (
              <div className="bg-white shadow-sm rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Event
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Invitee
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Time
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {bookings.map((booking) => (
                        <tr key={booking.uri} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900 mb-1">{booking.name}</div>
                            {booking.location?.join_url ? (
                              <a
                                href={booking.location.join_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center text-xs text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-2 py-1 rounded-md transition-colors"
                              >
                                <svg className="h-3 w-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                </svg>
                                Join Meeting
                              </a>
                            ) : (
                              <div className="text-xs text-gray-500">
                                {booking.location?.type || 'No meeting link'}
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {booking.invitees && booking.invitees.length > 0 ? (
                              <>
                                <div className="flex items-center text-sm text-gray-900">
                                  <User className="h-4 w-4 mr-1 text-gray-400" />
                                  {booking.invitees[0].name}
                                </div>
                                <div className="flex items-center text-xs text-gray-500">
                                  <Mail className="h-4 w-4 mr-1 text-gray-400" />
                                  {booking.invitees[0].email}
                                </div>
                              </>
                            ) : (
                              <span className="text-sm text-gray-500">N/A</span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center text-sm text-gray-900">
                              <Clock className="h-4 w-4 mr-1 text-gray-400" />
                              {formatDateTime(booking.start_time)}
                            </div>
                            <div className="text-xs text-gray-500">
                              to {formatDateTime(booking.end_time)}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              booking.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                            }`}>
                              {booking.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button
                              onClick={() => handleCancelBooking(booking)}
                              disabled={cancellingBooking === booking.uri}
                              className="text-red-600 hover:text-red-900 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                              title="Cancel booking"
                            >
                              {cancellingBooking === booking.uri ? (
                                <Loader className="h-4 w-4 animate-spin" />
                              ) : (
                                <X className="h-4 w-4" />
                              )}
                              <span className="ml-1">
                                {cancellingBooking === booking.uri ? 'Cancelling...' : 'Cancel'}
                              </span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        ) : (
          // User view: Display Calendly inline widget only
          <div className="mb-8">
            <h3 className="text-xl font-semibold mb-4">Schedule a Session</h3>
            <div className="mb-6 bg-blue-50 border border-blue-200 text-blue-800 rounded-md p-4">
              <div className="flex items-start">
                <AlertCircle size={20} className="flex-shrink-0 mr-2 mt-0.5" />
                <div>
                  <h3 className="font-medium">Calendly Booking System</h3>
                  <p className="text-sm mt-1">
                    Schedule your consultation or training session directly through our Calendly integration below. 
                    You'll receive a confirmation email with meeting details.
                  </p>
                </div>
              </div>
            </div>

            {/* Calendly Inline Widget */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div 
                className="calendly-inline-widget" 
                data-url="https://calendly.com/darin-codeofhonor/developer-session-1hr-30" 
                style={{ minWidth: '320px', height: '700px' }}
              ></div>
            </div>
          </div>
        )}

        {/* Calendly Widget for All Users (including admins) */}
        <div className="mb-8">
          <h3 className="text-xl font-semibold mb-4">
            {user?.role === 'admin' ? 'Create New Booking' : 'Schedule a Session'}
          </h3>
          
          {user?.role === 'admin' && (
            <div className="mb-6 bg-green-50 border border-green-200 text-green-800 rounded-md p-4">
              <div className="flex items-start">
                <AlertCircle size={20} className="flex-shrink-0 mr-2 mt-0.5" />
                <div>
                  <h3 className="font-medium">Admin Booking</h3>
                  <p className="text-sm mt-1">
                    As an admin, you can create bookings on behalf of clients or schedule internal meetings.
                  </p>
                </div>
              </div>
            </div>
          )}

          {!user?.role || user?.role !== 'admin' ? null : (
            <div className="mb-6 bg-blue-50 border border-blue-200 text-blue-800 rounded-md p-4">
              <div className="flex items-start">
                <AlertCircle size={20} className="flex-shrink-0 mr-2 mt-0.5" />
                <div>
                  <h3 className="font-medium">Calendly Booking System</h3>
                  <p className="text-sm mt-1">
                    Schedule your consultation or training session directly through our Calendly integration below. 
                    You'll receive a confirmation email with meeting details.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Calendly Inline Widget for All Users */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div 
              className="calendly-inline-widget" 
              data-url="https://calendly.com/darin-codeofhonor/developer-session-1hr-30" 
              style={{ minWidth: '320px', height: '700px' }}
            ></div>
          </div>
        </div>
      </div>
    </ProtectedContent>
  );
};

export default Bookings;