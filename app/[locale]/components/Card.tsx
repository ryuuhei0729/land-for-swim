import { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  padding?: 'sm' | 'md' | 'lg';
  shadow?: boolean;
}

export default function Card({
  children,
  className = '',
  padding = 'md',
  shadow = true,
}: CardProps) {
  const paddingStyles = {
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6',
  };
  
  const shadowStyle = shadow ? 'shadow-sm' : '';
  
  return (
    <div
      className={`bg-white rounded-lg border border-gray-200 ${paddingStyles[padding]} ${shadowStyle} ${className}`}
    >
      {children}
    </div>
  );
}



