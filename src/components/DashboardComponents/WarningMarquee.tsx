import { useState } from "react";
import Marquee from "react-fast-marquee";

import { checkExtensionApp } from "../../utils/helper";
import { useConfig } from "../../context/ConfigProvider";

const InfiniteMarquee = () => {
  const [isPaused, setIsPaused] = useState(false);

  const { wcInstance } = useConfig();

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

  const xtensionMarqueText = (
    <div className="flex items-center font-sans text-sm px-4">
      <span className="text-red-700">
        This is the Beta App. The experimental features will be release here
        first.
      </span>
    </div>
  );

  async function handleSubmit(e: any) {
    e.preventDefault();

    const url = e.target.uri.value;

    await wcInstance.core.pairing.pair({ uri: url });
  }

  return (
    <div
      className="bg-gradient-to-r bg-white shadow-sm py-1 fixed z-20"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <form onSubmit={(e) => handleSubmit(e)}>
        <input
          name="uri"
          id="uri"
          type="text"
          style={{ color: "black" }}
          placeholder="Enter WalletConnect URI"
        />
        <button type="submit" style={{ color: "black", marginLeft: "30px" }}>
          Start Session
        </button>
      </form>
      <Marquee
        gradient={false}
        speed={40}
        pauseOnHover={true}
        play={!isPaused}
        className="overflow-hidden"
      >
        {checkExtensionApp() ? xtensionMarqueText : marqueText}
      </Marquee>
    </div>
  );
};

export default InfiniteMarquee;
