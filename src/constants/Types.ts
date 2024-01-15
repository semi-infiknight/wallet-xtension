/**
 * Description of how to add types.
 * 1. Initiate a block with a comment.
 * 2. Add complete path of the file where this type is used.
 * 3. Name of the variable should be in the format: `${varName}Types`
 *  for ex.: If the component is Dashboard, then type variable name would be DashboardType
 * 4. Since types are constants, the variable name should always start with capital letters.
 * 5. Start and end type of a file with // -----
 */

import { ASSET_TYPE } from "./Enums";

// ----- Transfer State ----- //

export type Token = {
  address: string;
  decimal: number;
  logo: string;
  name: string;
  symbol: string;
  balance: number;
  amount?: number;
};

export type NFT = {
  address: string;
  collectionName: string;
  id: string;
  imageUrl: string;
  name: string;
  description: string;
};

export type TransferStateType = {
  uid: string;
  name?: string;
  address: string;
  assetType?: ASSET_TYPE.TOKEN | ASSET_TYPE.NFT;
  token?: Token;
  nft?: NFT;
};

export type GasStateType = {
  tokenUID: string; // it is for looping and other tasks
  tokenLogo: string;
  tokenName: string;
  tokenSymbol: string;
  tokenAddress: string;
  tokenBalance: number;
  tokenGas: number;
  tokenGasValue: number;
};

// -----

// ----- NFT DATA ----- //
export type NftDataType = {
  tokenId: string;
  nftLink: string;
  tokenName: string;
  tokenDescription: string;
};

export type NftSourceType = {
  collectionName: string;
  tokenAddress: string;
  tokenId: number;
  nftLink: any;
  tokenName: string;
  description: string;
};

// ----- END

// ----- Collection.tsx ---- //
// ./src/components/Collection.tsx
export type CollectionType = {
  collectionName: string;
  nftData: NftDataType[];
  tokenAddress: string;
  canOpenNFTDetailsPage: boolean;
  onNFTClick?: any;
};

export type CollectionDataType = {
  collectionName: string;
  imgSrc: string;
  tokenId: string;
  tokenAddress: string;
  tokenName: string;
  tokenDescription: string;
};

// ----- END

// ----- DashboardTabNft ----- //
// ./src/components/DashboardComponents/Tabs/DashboardTabs/TabContent/Nfts.tsx
export type DashboardTabNftSourceType = {
  collectionName: string;
  tokenAddress: string;
  tokenId: number;
  nftLink: any;
  nfts: NftDataType[];
};

// ----- END

// ----- SingleNftModal ----- //
// ./src/components/SingleNftModal.tsx
export type SingleNftModalType = {
  collectionName: string;
  imgSrc: string;
  tokenId: string;
  tokenAddress: string;
  tokenName: string;
  tokenDescription: string;
  onClose: () => void;
};

// ----- Activity ----- //
// ./src/component/DashboardComponents/Tabs/DashboardTabs/TabContent/Activity.tsx
export type TransactionData = {
  date: string;
  transaction_id: string;
  from_address: string;
  to_address: string;
  nonce: string;
  amount: string;
  gas_limit: string;
  gas_price: string;
  label: string;
  status: string;
  explorer: string;
};

export type TransactionsByDate = {
  [date: string]: TransactionData[];
};

export type TransactionsByChainId = {
  [chainId: string]: TransactionsByDate;
};

export type AllPreviousTransactions = {
  [address: string]: TransactionsByChainId;
};
// ----- END

// ----- SelectedTokenForGas ----- //
// ./src/pages/Transaction/ApproveTransaction.tsx
export type SelectedTokenForGasType = {
  icon: string;
  tokenName: string;
  tokenSymbol: string;
  tokenAddress: string;
  tokenGasValue: number;
};

// ----- END

// ----- SelectedTokenForGas ----- //
// ./src/components/AssetSelectionComponents/Tabs/TabContent/TokenForAssetSelection.tsx
export type TokenDataType = {
  tokenAddress: string;
  tokenSymbol: string;
  tokenName: string;
  tokenLogoUrl: string;
  tokenDecimal: number;
};

// ----- END

// ----- AssetSelection ----- //
// ./src/components/AssetSelectionComponents/Tabs/TabContent/*ForAssetSelection.tsx

export type AssetSelectionType = {
  uid: string;
  onClose: () => any;
};

// ----- END
