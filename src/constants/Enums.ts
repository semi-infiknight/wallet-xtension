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
  TRANSACTION_CANCELLED = "CANCELLED",
  TRANSACTION_FAILED = "FAILED",
  TRANSACTION_CONFIRMED = "CONFIRMED",
  TRANSACTION_SUCCESS = "SUCCESS",
}

export const DEFAULT_CHAIN_ID = Config.DEFAULT_NETWORK.CHAIN_ID;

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

export enum DAPP_INTERACTION_METHODS {
  /** CUSTOM METHODS */
  CHANGE_ADDRESS = "changeAddress",

  /** ETH METHODS */

  // disconnect wallet
  DISCONNECT = "disconnect",

  // Message signing
  ETH_SIGN = "eth_sign",
  PERSONAL_SIGN = "personal_sign",
  ETH_SIGN_TYPED_DATA_V4 = "eth_signTypedData_v4",
}

export enum MIXPANEL_KEY {
  // LOGIN
  Login_Successful = "Login_Successful",
  Login_Error = "Login_Error",

  // IMPORT
  Successful_Import = "Successful_Import",

  // REGISTER
  Register_Successful = "Register_Successful",

  // IMPORT TOKENS
  Import_Token_Successful = "Import_Token_Successful",
  Import_Token_Error = "Import_Token_Error",

  // ADVERTISEMENT
  Advertisement_Started = "Advertisement_Started",
  Advertisement_Served = "Advertisement_Served",

  // CHAIN
  Chains_Switched = "Chains_Switched",

  // MNEMONIC
  Export_Mnemonic_Successful = "Export_Mnemonic_Successful",

  // TRANSACTIONS
  Transaction_Initiated = "Transaction_Initiated",
  Transaction_Broadcasted = "Transaction_Broadcasted",
  Transaction_Completed = "Transaction_Completed",

  // DAPP TRANSACTIONS
  Dapp_Transaction_Initiated = "Dapp_Transaction_Initiated",
  Dapp_Transaction_Broadcasted = "Dapp_Transaction_Broadcasted",
  Dapp_Transaction_Completed = "Dapp_Transaction_Completed",

  // BACKEND UPDATE
  Backend_Update_Failed = "Backend_Update_Failed",
}

export enum ERROR_EVENTS {
  SMART_WALLET_ERROR = "SMART_WALLET_ERROR",
  INTERNAL_ERROR = "INTERNAL_ERROR",
}

export enum CUSTOM_EVENTS {
  ACCOUNT_CHANGE = "ACCOUNT_CHANGE",
}

export enum ERROR_MESSAGE {
  INCORRECT_RPC = "Incorrect RPC URL",
  DAPP_NETWORK_ERROR = "Network error, try again later.",
}

export enum ERROR_TOAST_MESSAGES {
  NETWORK_ERROR_TOAST = "Network not active, switching back to the previous chain.",
  NETWORK_ACTIVATE_ERROR_TOAST = "Error while connecting to chain1, switching back to the chain2.", // correct error message in helpers:getNetworkErrorMessage()
}

export enum STORAGE_KEYS {
  SIGNER = "signer",
  DEVICES = "devices",
  LAST_ACTIVE = "lastActive",
  IS_LOGGED_IN = "isLoggedIn",
  NETWORK = "network",
  OLD_NETWORK = "oldNetwork",
  SMART_ACCOUNT = "smartAccount",
  DEVELOPER_MODE = "DeveloperMode",
  USER_SETTINGS = "usersSettings",
}

export enum DEVICE_AUTH_TYPE {
  NONE = "NONE",
  PASSWORD = "PASSWORD",
  PASSKEY = "PASSKEY",
  BOTH = "BOTH", // Password and Passkey both are enabled
}

export enum WALLET_TYPE {
  GENERATED = "GENERATED",
  IMPORTED = "IMPORTED",
  LEDGER = "LEDGER",
  WATCH = "WATCH", // IT WILL BE USED FOR WATCHING THE ACTIVITY OF AN ACCOUNT IN FUTURE WHEN WE ADD THE WALLET.
}

export enum TRANSACTION_TYPE {
  NONE = "NONE",
  SIGN = "SIGN",
  APPROVE_TRANSACTION = "APPROVE_TRANSACTION",
}
