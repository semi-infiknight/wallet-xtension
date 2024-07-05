import React from "react";
import PageTitle from "../../../components/PageTitle";
import { PAGE_TITLE_BUTTON_TYPE } from "../../../constants/Enums";

import logo from "../../../assets/icons/walletX-Full.png";
import dappConnection from "../../../assets/illustrations/dapp-connection.png";
import gasless from "../../../assets/illustrations/gasless.png";
import smartWallet from "../../../assets/illustrations/smart-wallets.png";
import stateOfArt from "../../../assets/illustrations/state-of-art.png";
import multichain from "../../../assets/illustrations/multichain.png";

import twitterLogo from "../../../assets/SocialIcons/twitter.svg";
import telegramLogo from "../../../assets/SocialIcons/telegram.svg";
import discordLogo from "../../../assets/SocialIcons/discord.svg";
import mediumLogo from "../../../assets/medium.svg";
import websiteLogo from "../../../assets/SocialIcons/website.svg";
import dashboardLogo from "../../../assets/dashboard.svg";

import manifest from "../../../manifest/manifest.json";
import PageTransitionWrapper from "../../../components/PageTransitionWrapper";

const About = () => (
  <PageTransitionWrapper>
    <PageTitle
      leftButtonIcon={PAGE_TITLE_BUTTON_TYPE.ARROW_LEFT}
      leftDestinationRoute="/dashboard/settings"
      title="About"
      rightButtonIcon={PAGE_TITLE_BUTTON_TYPE.NONE}
      backRouteState={true}
    />

    <div className="flex flex-col">
      <div className="flex justify-center items-center mt-10 mb-5">
        <img className="h-16 bg-black z-20" src={logo} alt="walletx" />
      </div>

      <div className="flex gap-2 justify-center mt-4">
        <img src={multichain} alt="multichain" className="h-12 w-12 mt-3" />
        <img src={gasless} alt="gasless" className="h-12 w-12 mb-3" />
        <img src={stateOfArt} alt="state-of-art" className="h-12 w-12 mt-3" />
        <img src={smartWallet} alt="smart-wallet" className="h-12 w-12 mb-3" />
        <img
          src={dappConnection}
          alt="dapp-connection"
          className="h-12 w-12  mt-3"
        />
      </div>

      <div className="flex flex-col gap-4 mt-10 mx-2">
        <a
          href="https://getwalletx.com/"
          rel="noopener noreferrer"
          className="flex items-center bg-zinc-900 p-2 w-full gap-4 rounded-md"
        >
          <img className="h-6 mr-1" src={websiteLogo} alt="web" />
          <p>Website</p>
        </a>
        <a
          href="https://user.getwalletx.com/"
          rel="noopener noreferrer"
          className="flex items-center bg-zinc-900 p-2 w-full gap-4 rounded-md"
        >
          <img className="h-6 mr-1" src={dashboardLogo} alt="web" />
          <p>User Dashboard</p>
        </a>
        <a
          href="https://getwalletx.medium.com/"
          rel="noopener noreferrer"
          className="flex items-center bg-zinc-900 p-2 w-full gap-4 rounded-md"
        >
          <img className="h-6 mr-1" src={mediumLogo} alt="web" />
          <p>Medium Articles</p>
        </a>
      </div>
    </div>

    <div className="flex mx-auto w-3/5 mt-10 justify-between ">
      <a
        href="https://twitter.com/getWalletX"
        target="_blank"
        rel="noopener noreferrer"
        className="flex gap-10 justify-center items-center"
      >
        <img className="h-6" src={twitterLogo} alt="twitter logo" />
      </a>

      <a
        href="https://t.me/walletx"
        target="_blank"
        rel="noopener noreferrer"
        className="flex gap-10 justify-center items-center"
      >
        <img className="h-7" src={telegramLogo} alt="telegram logo" />
      </a>

      <a
        href="https://discord.gg/398VZ55WFT"
        target="_blank"
        rel="noopener noreferrer"
        className="flex gap-10 justify-center items-center"
      >
        <img className="h-8" src={discordLogo} alt="discord logo" />
      </a>
    </div>
    <p className="text-gray-400  absolute bottom-4 left-1/2 translate-x-[-50%] text-xs text-center">
      Version {manifest.version}
    </p>
  </PageTransitionWrapper>
);

export default About;
