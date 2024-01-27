/* eslint-disable import/prefer-default-export */
import walletJson from "../assets/LandingIcons/walletJson.json";
import secureDealJson from "../assets/LandingIcons/secureDealJson.json";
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
    isFinal: false,
    jsonLogo: secureDealJson,
    height: "190px",
  },
  {
    title: "Cross Chain Interactions",
    description:
      "Use your smart wallet across multiple EVM chains, perform cross chain swaps and access liquidity across chains",
    isFinal: true,
    jsonLogo: blockchainInteractionJson,
    height: "190px",
  },
];
