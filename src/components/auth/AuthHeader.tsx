import React from 'react';
import AnimatedSection from '../AnimatedSection';

interface AuthHeaderProps {
  title: string;
  subtitle: string;
}

const AuthHeader: React.FC<AuthHeaderProps> = ({ title, subtitle }) => {
  return (
    <AnimatedSection className="mb-8 text-center">
      <h1 className="text-3xl font-bold mb-2">{title}</h1>
      <p className="text-gray-600">{subtitle}</p>
    </AnimatedSection>
  );
};

export default AuthHeader;