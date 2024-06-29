/* eslint-disable prefer-destructuring */

const ETHEREUM_SEPOLIA = {
  NAME: process.env.REACT_APP_TESTNET_NAME,
  PAYMASTER: process.env.REACT_APP_TESTNET_PAYMASTER,
  BUNDLER: process.env.REACT_APP_TESTNET_BUNDLER,
  CHAIN_ID: process.env.REACT_APP_TESTNET_CHAIN_ID,
  RPC: process.env.REACT_APP_TESTNET_RPC,
  EXPLORER_URL: process.env.REACT_APP_TESTNET_EXPLORER_URL,
};

const ETHEREUM_MAINNET = {
  NAME: process.env.REACT_APP_MAINNET_NAME,
  PAYMASTER: process.env.REACT_APP_MAINNET_PAYMASTER,
  BUNDLER: process.env.REACT_APP_MAINNET_BUNDLER,
  CHAIN_ID: process.env.REACT_APP_MAINNET_CHAIN_ID,
  RPC: process.env.REACT_APP_MAINNET_RPC,
  EXPLORER_URL: process.env.REACT_APP_MAINNET_EXPLORER_URL,
};

export const DEFAULT_NETWORK =
  process.env.NODE_ENV !== "development" ? ETHEREUM_MAINNET : ETHEREUM_SEPOLIA;

export const DAPP_CONNECTION_ENV = {
  WALLET_WORD_SPLIT: process.env.REACT_APP_WALLET_WORD_SPLIT,
};
export const SERVICES_ENV = {
  MORALIS_NFT_API: process.env.REACT_APP_MORALIS_NFT_API,
};
export const MIXPANEL_TOKEN = process.env.REACT_APP_MIXPANEL_TOKEN;

export const NODE_ENV = process.env.NODE_ENV;

export const BASE_URL = process.env.REACT_APP_BASE_URL;
export const BASE_API_URL = process.env.REACT_APP_BASE_API_URL;

export const DUMMY_AD_URL = `${BASE_URL}${process.env.REACT_APP_DUMMY_AD_URL}`;
export const DUMMY_AD_NAME = process.env.REACT_APP_DUMMY_AD_NAME;
export const DUMMY_AD_WEBSITE = process.env.REACT_APP_DUMMY_AD_WEBSITE;
export const DUMMY_AD_CHAINS = [process.env.REACT_APP_DUMMY_AD_CHAINS];

export const BASE_API_XTENSION_HEADER =
  process.env.REACT_APP_BASE_API_XTENSION_HEADER;

export const USER_DASHBOARD_URL = process.env.REACT_APP_USER_DASHBOARD_URL;
