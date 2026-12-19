import React from 'react';

/**
 * Subtle editorial paper-grain & fine hairline backdrop (no purple-to-blue gradients).
 */
export const AmbientAurora = () => {
  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden -z-10 select-none"
      aria-hidden="true"
    >
      <div className="absolute inset-0 cockpit-paper-grain opacity-75" />
      <div className="absolute -top-48 right-[-10%] w-[36rem] h-[36rem] rounded-full bg-[#D96B27]/[0.045] dark:bg-[#FA7F35]/[0.05] blur-[110px]" />
      <div className="absolute -bottom-40 left-[-10%] w-[30rem] h-[30rem] rounded-full bg-[#15803D]/[0.04] dark:bg-[#34D399]/[0.04] blur-[110px]" />
    </div>
  );
};

export default AmbientAurora;
