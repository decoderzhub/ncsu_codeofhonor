import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { motion } from 'framer-motion';
import CodeOfHonorLogo from './CodeOfHonorLogo';
import { useAuth } from '../hooks/useAuth';
import { useAuthStore } from '../stores/authStore';

const Navbar: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { user } = useAuth();
  const logout = useAuthStore((state) => state.logout);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    if (isMenuOpen) setIsMenuOpen(false);
  };

  const handleSignOut = async () => {
    await logout();
    closeMenu();
  };

  const isHomePage = location.pathname === '/';
  const shouldBeTransparent = isHomePage && !scrolled;

  const navbarClasses = `fixed w-full z-50 transition-all duration-300 ${
    shouldBeTransparent 
      ? 'bg-transparent py-4' 
      : 'bg-primary-950/95 shadow-md py-2'
  }`;

  const linkClasses = (path: string) =>
    `relative px-4 py-2 font-medium text-sm transition-colors ${
      location.pathname === path
        ? 'text-white after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-accent-500'
        : 'text-white/80 hover:text-white'
    }`;

  const mobileNavClasses = `fixed inset-0 bg-primary-950 z-50 flex flex-col p-6 pt-20 transform transition-transform duration-300 ease-in-out ${
    isMenuOpen ? 'translate-x-0' : 'translate-x-full'
  }`;

  return (
    <nav className={navbarClasses}>
      <div className="container mx-auto flex justify-between items-center px-4">
        <Link
          to="/"
          className="flex items-center gap-2 text-white font-bold text-lg"
          onClick={closeMenu}
        >
          <CodeOfHonorLogo />
          <span className="font-display" itemProp="name">CodeOfHonor.ai</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-1" role="navigation" aria-label="Main navigation">
          {!user && (
            <>
              <Link to="/" className={linkClasses('/')}>Home</Link>
              <Link to="/portfolio" className={linkClasses('/portfolio')}>Portfolio</Link>
              <Link to="/process" className={linkClasses('/process')}>Our Process</Link>
              <Link to="/pricing" className={linkClasses('/pricing')}>Pricing</Link>
              <Link to="/contact" className={linkClasses('/contact')}>Contact</Link>
            </>
          )}
          {user ? (
            <button
              onClick={handleSignOut}
              className="ml-4 px-4 py-2 bg-accent-600 hover:bg-accent-700 text-white rounded-md transition-colors text-sm font-medium"
            >
              Sign Out
            </button>
          ) : (
            <>
              <Link
                to="/login"
                className="ml-4 px-4 py-2 bg-accent-600 hover:bg-accent-700 text-white rounded-md transition-colors text-sm font-medium"
              >
                Sign In
              </Link>
              <Link
                to="/intake"
                className="ml-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-md transition-colors text-sm font-medium shadow-md hover:shadow-lg"
              >
                Get Started
              </Link>
            </>
          )}
        </nav>

        {/* Mobile menu button */}
        <button
          className="md:hidden text-white focus:outline-none"
          onClick={toggleMenu}
          aria-label="Toggle menu"
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      <div className={mobileNavClasses}>
        <button
          className="absolute top-6 right-6 text-white"
          onClick={toggleMenu}
          aria-label="Close menu"
        >
          <X size={24} />
        </button>
        <div className="flex flex-col space-y-4">
          {!user && (
            <>
              <Link
                to="/"
                className="text-white text-xl py-2 w-full"
                onClick={closeMenu}
              >
                Home
              </Link>
              <Link
                to="/portfolio"
                className="text-white text-xl py-2 w-full"
                onClick={closeMenu}
              >
                Portfolio
              </Link>
              <Link
                to="/process"
                className="text-white text-xl py-2 w-full"
                onClick={closeMenu}
              >
                Our Process
              </Link>
              <Link
                to="/pricing"
                className="text-white text-xl py-2 w-full"
                onClick={closeMenu}
              >
                Pricing
              </Link>
              <Link
                to="/contact"
                className="text-white text-xl py-2 w-full"
                onClick={closeMenu}
              >
                Contact
              </Link>
            </>
          )}
          <div className="pt-4 flex flex-col space-y-3">
            {user ? (
              <button
                onClick={handleSignOut}
                className="px-4 py-3 bg-accent-600 hover:bg-accent-700 text-white rounded-md transition-colors text-center font-medium"
              >
                Sign Out
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-3 bg-accent-600 hover:bg-accent-700 text-white rounded-md transition-colors text-center font-medium"
                  onClick={closeMenu}
                >
                  Sign In
                </Link>
                <Link
                  to="/intake"
                  className="px-4 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-md transition-colors text-center font-medium shadow-md hover:shadow-lg"
                  onClick={closeMenu}
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;