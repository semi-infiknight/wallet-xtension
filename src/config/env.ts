type NETWORK = {
  NAME: string;
  PAYMASTER: string;
  BUNDLER: string;
  CHAIN_ID: number;
  RPC: string;
  EXPLORER_URL: string;
};

const ETHEREUM_SEPOLIA: NETWORK = {
  NAME: process.env.REACT_APP_TESTNET_NAME || "",
  PAYMASTER: process.env.REACT_APP_TESTNET_PAYMASTER || "",
  BUNDLER: process.env.REACT_APP_TESTNET_BUNDLER || "",
  CHAIN_ID: Number(process.env.REACT_APP_TESTNET_CHAIN_ID) || 11155111,
  RPC: process.env.REACT_APP_TESTNET_RPC || "",
  EXPLORER_URL: process.env.REACT_APP_TESTNET_EXPLORER_URL || "",
};

const ETHEREUM_MAINNET: NETWORK = {
  NAME: process.env.REACT_APP_MAINNET_NAME || "",
  PAYMASTER: process.env.REACT_APP_MAINNET_PAYMASTER || "",
  BUNDLER: process.env.REACT_APP_MAINNET_BUNDLER || "",
  CHAIN_ID: Number(process.env.REACT_APP_MAINNET_CHAIN_ID) || 1,
  RPC: process.env.REACT_APP_MAINNET_RPC || "",
  EXPLORER_URL: process.env.REACT_APP_MAINNET_EXPLORER_URL || "",
};

export const DEFAULT_NETWORK: NETWORK =
  process.env.REACT_APP_NODE_ENV !== "development"
    ? ETHEREUM_MAINNET
    : ETHEREUM_SEPOLIA;

export const DAPP_CONNECTION_ENV: { WALLET_WORD_SPLIT: string } = {
  WALLET_WORD_SPLIT: process.env.REACT_APP_WALLET_WORD_SPLIT || "",
};
export const SERVICES_ENV: { MORALIS_NFT_API: string } = {
  MORALIS_NFT_API: process.env.REACT_APP_MORALIS_NFT_API || "",
};
export const MIXPANEL_TOKEN: string =
  process.env.REACT_APP_MIXPANEL_TOKEN || "";

export const NODE_ENV: string = process.env.REACT_APP_NODE_ENV || "development";

export const BASE_URL: string = process.env.REACT_APP_BASE_URL || "";
export const BASE_API_URL: string = process.env.REACT_APP_BASE_API_URL || "";

export const DUMMY_AD_URL: string =
  `${BASE_URL}${process.env.REACT_APP_DUMMY_AD_URL}` || "";
export const DUMMY_AD_NAME: string = process.env.REACT_APP_DUMMY_AD_NAME || "";
export const DUMMY_AD_WEBSITE: string =
  process.env.REACT_APP_DUMMY_AD_WEBSITE || "";
export const DUMMY_AD_CHAINS: [number] = [
  Number(process.env.REACT_APP_DUMMY_AD_CHAINS) || 137,
] || [137];

export const BASE_API_XTENSION_HEADER =
  process.env.REACT_APP_BASE_API_XTENSION_HEADER;

export const USER_DASHBOARD_URL: string =
  process.env.REACT_APP_USER_DASHBOARD_URL || "";

export const TG_BOT_TOKEN: string = process.env.REACT_APP_TG_BOT_TOKEN || "";

export const FP_KEY: string = process.env.REACT_APP_FP_KEY || "";

export const FIAT_API: string = process.env.REACT_APP_FIAT_API || "";

export const FIAT_API_KEY: string = process.env.REACT_APP_FIAT_API_KEY || "";

export const WALLETCONNECT_PROJECT_ID: string =
  process.env.REACT_APP_WALLETCONNECT_PROJECT_ID || "";

export const ENCRYPTION_PASSWORD: string =
  process.env.REACT_APP_ENCRYPTION_PASSWORD || "";
