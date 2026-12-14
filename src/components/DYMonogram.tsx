import React from 'react';

interface DYMonogramProps {
  className?: string;
  color?: string;
}

export const DYMonogram: React.FC<DYMonogramProps> = ({
  className = 'w-10 h-10',
  color = 'currentColor',
}) => {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="DY Monogram"
    >
      {/* Angular stencil DY mark faithful to the entry & header emblem */}
      <path
        d="M22 18H58C76 18 86 28 84 46L78 72L102 18H116L84 86L72 106H56L66 84L44 84L38 102H22L36 58H18L22 18ZM46 34L40 58H58C64 58 68 54 70 46C72 38 68 34 60 34H46Z"
        fill={color}
      />
      <path
        d="M12 68H48L44 80H8L12 68Z"
        fill={color}
      />
    </svg>
  );
};
