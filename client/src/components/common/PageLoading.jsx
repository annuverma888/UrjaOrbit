import React from 'react';
import urjaorbitLogo from '../../assets/urjaorbit-logo.png';

/**
 * Lightweight, zero-dependency PageLoading component for React.lazy route transitions.
 * Styled with pure Tailwind CSS to avoid adding any chunk weight to initial bundle.
 */
const PageLoading = () => {
  return (
    <div
      role="status"
      aria-label="Loading page"
      className="min-h-screen w-full auth-surface flex flex-col items-center justify-center px-4"
    >
      <div className="relative flex items-center justify-center">
        {/* Outer soft lime-emerald ring */}
        <div className="w-14 h-14 rounded-full border-[3px] border-emerald-200/70" />
        {/* Spinning forest-emerald arc */}
        <div className="absolute w-14 h-14 rounded-full border-[3px] border-transparent border-t-emerald-700 border-r-lime-500 animate-spin" />
        {/* Subtle inner dot */}
        <div className="absolute w-2.5 h-2.5 rounded-full bg-emerald-600" />
      </div>
      <div className="mt-5 flex flex-col items-center">
        <img
          src={urjaorbitLogo}
          alt="UrjaOrbit"
          className="h-8 w-auto object-contain"
        />
      </div>
    </div>
  );
};

export default PageLoading;
