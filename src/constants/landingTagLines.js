/* eslint-disable import/prefer-default-export */
import walletJson from "../assets/LandingIcons/walletJson.json";
import blockchainInteractionJson from "../assets/LandingIcons/blockchainInteractionJson.json";

export const LandingTagLines = [
  {
    title: "Own Your Crypto",
    description:
      "Access state of the art security by authenticating your wallet and providing consent for transactions using your biometric authentication provided by your own trusted devices.",
    jsonLogo: walletJson,
    height: "220px",
    isFinal: false,
  },
  {
    title: "Smarter Blockchain Interactions",
    description:
      "Engage onchain in a smarter way by performing multiple transactions simultaneously and paying for gas in the token of your choice.",
    jsonLogo:
      "https://lottie.host/981cf351-e96e-4702-b27e-5e9df32c299f/j0sD9josyI.json",
    height: "190px",
    isFinal: false,
  },
  {
    title: "Cross Chain Interactions",
    description:
      "Use your smart wallet across multiple EVM chains, perform cross chain swaps and access liquidity across chains",
    jsonLogo: blockchainInteractionJson,
    height: "190px",
    isFinal: true,
  },
];
