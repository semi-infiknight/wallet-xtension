/**
 * Description of how to add types.
 * 1. Initiate a block with a comment.
 * 2. Add complete path of the file where this type is used.
 * 3. Name of the variable should be in the format: `${varName}Types`
 *  for ex.: If the component is Dashboard, then type variable name would be DashboardType
 * 4. Since types are constants, the variable name should always start with capital letters.
 * 5. Start and end type of a file with // -----
 */
import { NATIVE_ADDRESS } from "./Enums";
import { getChainDetails } from "../utils/helper";
import {
  TransferStateType,
  NFT,
  DeviceType,
  Token,
  SelectedTokenForGasType,
  TransactionDrawerDetailsType,
} from "./Types";

// ----- Transfer State ----- //

export const TokenDefault: Token = {
  address: "",
  decimal: 0,
  logo: "",
  name: "",
  symbol: "",
  balance: 0,
  amount: 0,
};

export const NftDefault: NFT = {
  collectionName: "",
  address: "",
  id: "",
  name: "",
  imageUrl: "",
  description: "",
};

export const TransferStateDefault: TransferStateType = {
  name: "",
  uid: "",
  address: "",
};

// ----- END

// ----- SelectedTokenForGas ----- //
// ./src/pages/Transaction/ApproveTransaction.tsx
export const SelectedTokenForGasDefault = (
  chainId: number,
): SelectedTokenForGasType => ({
  icon: getChainDetails(chainId).coinUri,
  tokenName: getChainDetails(chainId).name,
  tokenSymbol: getChainDetails(chainId).nativeAsset,
  tokenAddress: NATIVE_ADDRESS,
  tokenGasValue: 0,
});

// ----- END

// ----- DEVICE ----- //

export const DeviceDefault: DeviceType = {
  address: "",
  hashCode: "",
  id: "",
  name: "",
  signer: "",
};

// ----- END

// ----- TransactionCompletionDrawer ----- //

export const TransactionDrawerDetailsDefault: TransactionDrawerDetailsType = {
  transactionHash: "",
  isError: false,
  data: {}, // would be error object if isError = true, else transaction data if required
};

// ----- END
