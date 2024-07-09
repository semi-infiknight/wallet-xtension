import React, { useState } from "react";
import { motion } from "framer-motion";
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
import manifest from "../../../manifest/manifest.json";
import PageTransitionWrapper from "../../../components/PageTransitionWrapper";

const About = () => {
  const [selectedIllustration, setSelectedIllustration] = useState<
    number | null
  >(null);

  const illustrationsData = [
    {
      index: 0,
      name: "multichain",
      icon: multichain,
      desc: "Lorem ipsum dolor sit, amet consectetur adipisicing elit. Reiciendis sunt nihil cumque itaque aliquam suscipit fugit! Voluptates perferendis alias Nulla doloremque neque tempore consectetur obcaecati rem eveniet numquam harum dolorum, illo eos, nobis quas officia aliquam unde vitae eaque iure quaerat in hic necessitatibus fugiat ex",
    },
    {
      index: 1,
      name: "gasless",
      icon: gasless,
    },
    {
      index: 2,
      name: "stateOfArt",
      icon: stateOfArt,
    },
    {
      index: 3,
      name: "smartWallet",
      icon: smartWallet,
    },
    {
      index: 4,
      name: "dappConnection",
      icon: dappConnection,
    },
  ];

  return (
    <PageTransitionWrapper>
      <PageTitle
        leftButtonIcon={PAGE_TITLE_BUTTON_TYPE.ARROW_LEFT}
        leftDestinationRoute="/dashboard/settings"
        title="About"
        rightButtonIcon={PAGE_TITLE_BUTTON_TYPE.NONE}
        backRouteState={true}
      />

      <div className="flex flex-col">
        {selectedIllustration === null && selectedIllustration !== 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
            className="flex justify-center items-center mt-10 mb-5"
          >
            <img className="h-16 bg-black z-20" src={logo} alt="walletx" />
          </motion.div>
        )}

        <div
          className={`${
            selectedIllustration === null && " mt-4  gap-2 "
          } flex justify-center`}
        >
          {illustrationsData.map(
            (item) =>
              (selectedIllustration === null ||
                selectedIllustration === item.index) && (
                <motion.img
                  layout
                  key={item.name}
                  src={item.icon}
                  alt={item.name}
                  onClick={() => {
                    if (selectedIllustration === item.index) {
                      setSelectedIllustration(null);
                    } else {
                      setSelectedIllustration(Number(item.index));
                    }
                  }}
                  className={`
                    h-12 w-12
                    ${
                      selectedIllustration === null &&
                      (Number(item.index) % 2 === 0 ? "mb-3" : "mt-3")
                    }
                    ${
                      selectedIllustration === item.index
                        ? "h-28 w-28 mt-6"
                        : "hover:scale-110"
                    }
                  `}
                />
              ),
          )}
        </div>

        {(selectedIllustration || selectedIllustration === 0) && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
            className=" p-2 pl-4 mt-6 text-justify capitalize"
          >
            {illustrationsData[selectedIllustration].name}
          </motion.p>
        )}

        {(selectedIllustration || selectedIllustration === 0) && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
            className="text-sm p-4  text-justify"
          >
            {illustrationsData[0].desc}
          </motion.p>
        )}

        {selectedIllustration === null && selectedIllustration !== 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
            className="flex flex-col gap-4 mt-10 mx-2"
          >
            <a
              href="https://getwalletx.com/"
              rel="noopener noreferrer"
              target="_blank"
              className="flex items-center bg-zinc-900 p-2 w-full gap-4 rounded-md"
            >
              <img className="h-6 mr-1" src={websiteLogo} alt="web" />
              <p>Website</p>
            </a>
            <a
              href="https://getwalletx.medium.com/"
              rel="noopener noreferrer"
              target="_blank"
              className="flex items-center bg-zinc-900 p-2 w-full gap-4 rounded-md"
            >
              <img className="h-6 mr-1" src={mediumLogo} alt="web" />
              <p>Medium Articles</p>
            </a>
          </motion.div>
        )}
      </div>

      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex mx-auto w-3/5 mt-10 justify-between ">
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
};

export default About;
