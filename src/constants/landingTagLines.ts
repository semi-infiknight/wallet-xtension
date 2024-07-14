/* eslint-disable import/prefer-default-export */
import walletJson from "../assets/LandingIcons/wallet-json.json";
import gaslessIcon from "../assets/illustrations/gasless.png";
import ownYourCrypto from "../assets/illustrations/state-of-art.png";
import smarterBlockchain from "../assets/illustrations/smart-wallets.png";
import crossChain from "../assets/illustrations/multiChain.png";

import blockchainInteractionJson from "../assets/LandingIcons/blockchain-interaction.json";

export const LandingTagLines = [
  {
    title: "1st Gasless Wallet",
    description:
      "Perform transaction without worrying about gas fees. Pay for gas in the token of your choice",
    icon: gaslessIcon,
    jsonLogo: walletJson,
    height: "220px",
    isFinal: false,
  },
  {
    title: "Own Your Crypto",
    description:
      "Access state of the art security features to protect your assets and keep them safe from hackers",
    icon: ownYourCrypto,
    jsonLogo:
      "https://lottie.host/981cf351-e96e-4702-b27e-5e9df32c299f/j0sD9josyI.json",
    height: "190px",
    isFinal: false,
  },
  {
    title: "Smarter Interactions",
    description:
      "Execute multiple transactions simultaneously, pay gas fees with your preferred token.",
    icon: smarterBlockchain,
    jsonLogo:
      "https://lottie.host/981cf351-e96e-4702-b27e-5e9df32c299f/j0sD9josyI.json",
    height: "190px",
    isFinal: false,
  },
  {
    title: "Cross Chain Interactions",
    description: "Multi-chain made easy, cross-chain swapping.",
    icon: crossChain,
    jsonLogo: blockchainInteractionJson,
    height: "190px",
    isFinal: true,
  },
];
