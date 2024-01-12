/**
 * Description of how to add types.
 * 1. Initiate a block with a comment.
 * 2. Add complete path of the file where this type is used.
 * 3. Name of the variable should be in the format: `${varName}Types`
 *  for ex.: If the component is Dashboard, then type variable name would be DashboardType
 * 4. Since types are constants, the variable name should always start with capital letters.
 * 5. Start and end type of a file with // -----
 */

// ----- Transfer State ----- //

export type Token = {
  address: string | undefined;
  decimal: number | undefined;
  logo: string | undefined;
  name: string | undefined;
  symbol: string | undefined;
  balance?: number | undefined;
  amount?: number | undefined;
};

export type NFT = {
  address: string | undefined;
  collectionName: string | undefined;
  id: string | undefined;
  imageUrl: string | undefined;
  name: string | undefined;
  description: string | undefined;
};

export type TransferStateType = {
  uid: string;
  name: string;
  address: string;
  assetType: string;
  token?: Token;
  nft?: NFT;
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
  collectionName?: string;
  imgSrc?: string;
  tokenId?: string;
  tokenAddress?: string;
  tokenName?: string;
  tokenDescription?: string;
  onClose: () => void;
};
