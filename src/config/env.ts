/* eslint-disable prefer-destructuring */

const ETHEREUM_SEPOLIA = {
  NAME: "Ethereum Sepolia",
  PAYMASTER:
    "https://paymaster.biconomy.io/api/v1/11155111/sQUWHyuKI.a97c623a-722c-4be2-9ff0-765925570fe8",
  BUNDLER:
    "https://bundler.biconomy.io/api/v2/11155111/nJPK7B3ru.dd7f7861-190d-41bd-af80-6877f74b8f44",
  CHAIN_ID: 11155111,
  RPC: "https://rpc.ankr.com/eth_sepolia/248c5470b02742b543b7e8732daf515872c25f82c352598b4a154199f39a99b0",
  EXPLORER_URL: "https://sepolia.etherscan.io",
};

const ETHEREUM_MAINNET = {
  NAME: "Ethereum",
  PAYMASTER:
    "https://paymaster.biconomy.io/api/v1/1/4nUU0EmQ6.2c5c625b-dc68-4ad4-8d05-0e7a399590fd",
  BUNDLER:
    "https://bundler.biconomy.io/api/v2/1/we89s.HI7fopYh-dekl-45ic-af80-6877fewdew89",
  CHAIN_ID: 1,
  RPC: "https://rpc.ankr.com/eth/248c5470b02742b543b7e8732daf515872c25f82c352598b4a154199f39a99b0",
  EXPLORER_URL: "https://etherscan.io",
};

export const DEFAULT_NETWORK =
  process.env.NODE_ENV !== "development" ? ETHEREUM_MAINNET : ETHEREUM_SEPOLIA;

export const DAPP_CONNECTION_ENV = {
  WALLET_WORD_SPLIT: "eituweioutwtoei",
};
export const SERVICES_ENV = {
  MORALIS_NFT_API:
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJub25jZSI6ImE1OTM4YjYyLWE2MzMtNGI1NC1iY2I5LTgxZWY4ODg0MmUyZSIsIm9yZ0lkIjoiMzcxNzk3IiwidXNlcklkIjoiMzgyMTAwIiwidHlwZUlkIjoiMDllZTBkMjYtMGNkMi00NTU0LWEwZTktZWQzYWE4MGZjMmExIiwidHlwZSI6IlBST0pFQ1QiLCJpYXQiOjE3MDQ5OTA2MDQsImV4cCI6NDg2MDc1MDYwNH0.3t9vOHCtvRrw4af1Gu-_Ebwut_WTqBKa8ubiBGtllUU",
};
export const MIXPANEL_TOKEN = "01154a6dca8005b201561b340052067f";
export const NODE_ENV = process.env.NODE_ENV;

export const BASE_URL = "https://getwalletx.com";
export const BASE_API_URL = "https://api.getwalletx.com";

export const DUMMY_AD_URL = `${BASE_URL}/dummy_advertisement.mp4`;
export const DUMMY_AD_NAME = `Roobet`;
export const DUMMY_AD_WEBSITE = `https://roobet.com/`;
export const DUMMY_AD_CHAINS = [137];

export const BASE_API_XTENSION_HEADER = "WALLETX_XTENSION";

export const USER_DASHBOARD_URL = "https://user.getwalletx.com/";
