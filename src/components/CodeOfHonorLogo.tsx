import React from 'react';

interface CodeOfHonorLogoProps {
  className?: string;
}

const CodeOfHonorLogo: React.FC<CodeOfHonorLogoProps> = ({ className = '' }) => {
  return (
    <img
      src="/images/site_logo_150px.png"
      alt="CodeOfHonor.ai"
      className={`h-8 ${className}`}
    />
  );
};

export default CodeOfHonorLogo;