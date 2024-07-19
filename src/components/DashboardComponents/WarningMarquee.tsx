import React, { useState } from "react";
import Marquee from "react-fast-marquee";

const InfiniteMarquee = () => {
  const [isPaused, setIsPaused] = useState(false);

  const marqueText = (
    <div className="flex items-center font-sans text-sm px-4">
      <span className="text-red-700">This is a test app URL. Please go to</span>
      <a
        href="https://app.getwalletx.com"
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
        className="text-blue-600 hover:text-blue-800 underline mx-2 font-medium"
      >
        app.getwalletx.com
      </a>
      <span className="text-red-700">to access the main app.</span>
    </div>
  );

  return (
    <div
      className="bg-gradient-to-r bg-white shadow-sm py-1"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <Marquee
        gradient={false}
        speed={40}
        pauseOnHover={true}
        play={!isPaused}
        className="overflow-hidden"
      >
        {marqueText}
      </Marquee>
    </div>
  );
};

export default InfiniteMarquee;
