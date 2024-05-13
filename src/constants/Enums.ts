import * as Config from "../config/env";

/* eslint-disable no-shadow */
export enum ASSET_TYPE {
  TOKEN = "TOKEN",
  NFT = "NFT",
}

export const NATIVE_ADDRESS = "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee";
export const NATIVE_MATIC_ADDRESS =
  "0x0000000000000000000000000000000000001010";

export enum TAB_LIST {
  // Bottom navbar or tokens
  TOKEN = "TOKEN",
  NFT = "NFT",
  ACTIVITY = "ACTIVITY",
  // Network type selection tab
  MAINNET = "MAINNET",
  TESTNET = "TESTNET",
  // Account selection Tabs
  EOA = "EOA",
  SCW = "SCW",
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

export const DEFAULT_CHAIN_ID = Config.DEFAULT_NETWORK.CHAINID;

export enum REGISTER {
  REGISTER_NEW = "REGISTER_NEW",
  IMPORT = "IMPORT",
  DEFAULT = "DEFAULT",
}

export enum PAGE_TITLE_BUTTON_TYPE {
  ARROW_LEFT = "ArrowLeft",
  ARROW_RIGHT = "ArrowRight",
  NONE = "None",
  HB = "Hamburger",
  X = "X",
}

export enum INPUT_VALUE {
  NAME = "Name",
  ADDRESS = "Address",
  VALUE = "Value",
  MESSAGE = "Message",
}

export enum DAPP_SIGNATURE_REQUEST_METHODS {
  ETH_SIGN = "eth_sign",
  PERSONAL_SIGN = "personal_sign",
  ETH_SIGN_TYPED_DATA_V4 = "eth_signTypedData_v4",
}
