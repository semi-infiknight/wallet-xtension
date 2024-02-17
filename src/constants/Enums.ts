/* eslint-disable no-shadow */
export enum ASSET_TYPE {
  TOKEN = "TOKEN",
  NFT = "NFT",
}

export const NATIVE_ADDRESS = "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee";
export const NATIVE_MATIC_ADDRESS =
  "0x0000000000000000000000000000000000001010";

export enum TAB_LIST {
  TOKEN = "TOKEN",
  NFT = "NFT",
  ACTIVITY = "ACTIVITY",
  MAINNET = "MAINNET",
  TESTNET = "TESTNET",
}

export enum TRANSACTION_ERROR {
  TRANSACTION_CANCELLED = "TRANSACTION_CANCELLED",
  TRANSACTION_FAILED = "TRANSACTION_FAILED",
}

export enum TRANSACTION_STATUS {
  TRANSACTION_CANCELLED = "Cancelled",
  TRANSACTION_FAILED = "Failed",
  TRANSACTION_CONFIRMED = "Confirmed",
}

export const DEFAULT_CHAIN_ID = "80001";
