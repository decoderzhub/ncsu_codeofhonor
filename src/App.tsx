import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider } from './components/AuthProvider';
import { useAuth } from './hooks/useAuth';

// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import Home from './pages/Home';
import Process from './pages/Process';
import Pricing from './pages/Pricing';
import Contact from './pages/Contact';
import Login from './pages/Login';
import VerifyEmail from './pages/VerifyEmail';
import CustomResetPassword from './pages/CustomResetPassword';
import Intake from './pages/Intake';
import Portfolio from './pages/Portfolio';
import Cart from './pages/Cart';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import Success from './pages/Success';
import Dashboard from './pages/dashboard/Dashboard';
import Overview from './pages/dashboard/Overview';
import Profile from './pages/dashboard/Profile';
import Settings from './pages/dashboard/Settings';
import Projects from './pages/dashboard/Projects';
import Payments from './pages/dashboard/Payments';
import FileUploads from './pages/dashboard/FileUploads';
import SecureKeys from './pages/dashboard/SecureKeys';
import AddOns from './pages/dashboard/AddOns';
import Bookings from './pages/dashboard/Bookings';
import ManageUsers from './pages/dashboard/ManageUsers';
import IntakeForms from './pages/dashboard/IntakeForms';
import StatementOfWork from './pages/dashboard/StatementOfWork';
import RedirectAuthenticatedUser from './components/RedirectAuthenticatedUser';

// Protected Route Component
interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'admin' | 'manager' | 'user' | 'developer';
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, requiredRole }) => {
  const { user, loading, initialized } = useAuth();

  // Show loading while auth is initializing
  if (!initialized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  // Show loading while checking auth
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Check email verification for dashboard routes
  const currentPath = window.location.pathname;
  if (!user.emailVerified && currentPath.startsWith('/dashboard')) {
    return <Navigate to={`/verify-email?email=${encodeURIComponent(user.email)}`} replace />;
  }

  // Allow admin access to all routes
  if (user.role === 'admin') {
    return <>{children}</>;
  }

  // Check specific role requirement if not admin
  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="flex flex-col min-h-screen">
          <Navbar />
          <main className="flex-grow">
            <AnimatePresence mode="wait">
              <Routes>
                <Route path="/" element={    <RedirectAuthenticatedUser>
      <Home />
    </RedirectAuthenticatedUser>} />
                <Route path="/process" element={<Process />} />
                <Route path="/pricing" element={<Pricing />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/login" element={<Login />} />
                <Route path="/verify-email" element={<VerifyEmail />} />
                <Route path="/custom-reset-password" element={<CustomResetPassword />} />
                <Route path="/intake" element={<Intake />} />
                <Route path="/portfolio" element={<Portfolio />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="/success" element={<Success />} />
                
                {/* Protected Dashboard Routes */}
                <Route 
                  path="/dashboard" 
                  element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<Overview />} />
                  <Route path="profile" element={<Profile />} />
                  <Route path="projects" element={<Projects />} />
                  <Route path="payments" element={<Payments />} />
                  <Route path="bookings" element={<Bookings />} />
                  <Route path="files" element={<FileUploads />} />
                  <Route path="secure-keys" element={<SecureKeys />} />
                  <Route path="add-ons" element={<AddOns />} />
                  <Route path="settings" element={<Settings />} />
                  <Route 
                    path="statement-of-work" 
                    element={
                      <ProtectedRoute requiredRole="admin">
                        <StatementOfWork />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="intake-forms" 
                    element={
                      <ProtectedRoute requiredRole="admin">
                        <IntakeForms />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="manage-users" 
                    element={
                      <ProtectedRoute requiredRole="admin">
                        <ManageUsers />
                      </ProtectedRoute>
                    } 
                  />
                </Route>
              </Routes>
            </AnimatePresence>
          </main>
          <Footer />
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;