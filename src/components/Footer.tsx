import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Twitter, Linkedin, Instagram, Mail, Phone, MapPin } from 'lucide-react';
import CodeOfHonorLogo from './CodeOfHonorLogo';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-primary-950 text-white pt-16 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Logo & Description */}
          <div>
            <Link to="/" className="flex items-center gap-2 mb-4">
              <CodeOfHonorLogo />
              <span className="font-display font-bold text-xl">CodeOfHonor.ai</span>
            </Link>
            <p className="text-gray-400 mb-4 text-sm">
              Helping veterans and military spouses launch their digital presence through AI-powered website creation.
            </p>
            <div className="flex space-x-4 text-gray-400">
              <a href="#" className="hover:text-accent-500 transition-colors" aria-label="Facebook">
                <Facebook size={20} />
              </a>
              <a href="#" className="hover:text-accent-500 transition-colors" aria-label="Twitter">
                <Twitter size={20} />
              </a>
              <a href="#" className="hover:text-accent-500 transition-colors" aria-label="LinkedIn">
                <Linkedin size={20} />
              </a>
              <a href="#" className="hover:text-accent-500 transition-colors" aria-label="Instagram">
                <Instagram size={20} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-3">
              <li>
                <Link to="/" className="text-gray-400 hover:text-accent-500 transition-colors text-sm">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/process" className="text-gray-400 hover:text-accent-500 transition-colors text-sm">
                  Our Process
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="text-gray-400 hover:text-accent-500 transition-colors text-sm">
                  Pricing
                </Link>
              </li>
              <li>
                <Link to="/intake" className="text-gray-400 hover:text-accent-500 transition-colors text-sm">
                  Get Started
                </Link>
              </li>
            </ul>
          </div>

          {/* Service Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Our Services</h3>
            <ul className="space-y-3">
              <li>
                <Link to="/process" className="text-gray-400 hover:text-accent-500 transition-colors text-sm">
                  Website Creation
                </Link>
              </li>
              <li>
                <Link to="/process" className="text-gray-400 hover:text-accent-500 transition-colors text-sm">
                  Digital Tools
                </Link>
              </li>
              <li>
                <Link to="/process" className="text-gray-400 hover:text-accent-500 transition-colors text-sm">
                  AI Assistance
                </Link>
              </li>
              <li>
                <Link to="/process" className="text-gray-400 hover:text-accent-500 transition-colors text-sm">
                  Veteran Training
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Contact Us</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-3 text-gray-400 text-sm">
                <Mail size={18} className="flex-shrink-0 mt-1" />
                <span>info@codeofhonor.ai</span>
              </li>
              <li className="flex items-start gap-3 text-gray-400 text-sm">
                <Phone size={18} className="flex-shrink-0 mt-1" />
                <span>(206) 227-9124</span>
              </li>
              <li className="flex items-start gap-3 text-gray-400 text-sm">
                <MapPin size={18} className="flex-shrink-0 mt-1" />
                <span>Largo, FL</span>
              </li>
            </ul>
          </div>
        </div>

        <hr className="border-gray-800 my-8" />

        <div className="flex flex-col md:flex-row justify-between items-center">
          <p className="text-gray-500 text-sm">&copy; {currentYear} CodeOfHonor.ai. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <Link to="/privacy" className="text-gray-500 hover:text-accent-500 transition-colors text-sm">
              Privacy Policy
            </Link>
            <Link to="/terms" className="text-gray-500 hover:text-accent-500 transition-colors text-sm">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;