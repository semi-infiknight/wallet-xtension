/**
 * Description of how to add types.
 * 1. Initiate a block with a comment.
 * 2. Add complete path of the file where this type is used.
 * 3. Name of the variable should be in the format: `${varName}Types`
 *  for ex.: If the component is Dashboard, then type variable name would be DashboardType
 * 4. Since types are constants, the variable name should always start with capital letters.
 * 5. Start and end type of a file with // -----
 */
import maticLogo from "../assets/matic-logo.png";
import { useConfig } from "../context/ConfigProvider";
import { ASSET_TYPE } from "./Enums";
import {
  TransferStateType,
  SelectedTokenForGasType,
  NFT,
  ObjectType,
} from "./Types";

const { smartAccountAddress } = useConfig();

// ----- Transfer State ----- //

export const NftDefault: NFT = {
  collectionName: "",
  address: "",
  id: "",
  name: "",
  imageUrl: "",
  description: "",
};

export const TransferStateDefault: TransferStateType = {
  uid: "",
  address: "",
};

// ----- END

// ----- SelectedTokenForGas ----- //
// ./src/pages/Transaction/ApproveTransaction.tsx
export const SelectedTokenForGasDefault: SelectedTokenForGasType = {
  icon: `${maticLogo}`,
  tokenName: "PolygonMatic",
  tokenSymbol: "MATIC",
  tokenAddress: "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee",
  tokenGasValue: 0,
};

// ----- END

// ----- ObjectType ----- //
// ./src/pages/Transaction/ApproveTransaction.tsx
export const ObjectDefault: ObjectType = {
  to: "",
  args: [],
  value: "0",
  from: smartAccountAddress,
  assetType: ASSET_TYPE.TOKEN,
};

// ----- END
