/**
 * Description of how to add types.
 * 1. Initiate a block with a comment.
 * 2. Add complete path of the file where this type is used.
 * 3. Name of the variable should be in the format: `${varName}Types`
 *  for ex.: If the component is Dashboard, then type variable name would be DashboardType
 * 4. Since types are constants, the variable name should always start with capital letters.
 * 5. Start and end type of a file with // -----
 */

import { ethers } from "ethers";
import { BiconomySmartAccountV2, UserOperationStruct } from "@biconomy/account";
import {
  ASSET_TYPE,
  DEVICE_AUTH_TYPE,
  PAGE_TITLE_BUTTON_TYPE,
  TRANSACTION_APP_TYPE,
  WALLET_TYPE,
} from "./Enums";

// ----- Transfer State ----- //

export type Token = {
  address: string;
  decimal: number;
  logo: string;
  name: string;
  symbol: string;
  balance: number;
  amount?: number;
  tokenBalance?: number;
};

export type Tokens = {
  [key: number]: Token[];
};

export type NFT = {
  address: string;
  collectionName: string;
  id: string;
  imageUrl: string;
  name: string;
  description: string;
};

export type AssetType = {
  assetUID: string;
  assetType: ASSET_TYPE.TOKEN | ASSET_TYPE.NFT;
  tokenDetails?: Token;
  nftDetails?: NFT;
};

export type TransferStateType = {
  uid: string;
  name: string;
  address: string;
  assets: AssetType[];
  usersDomainName: string;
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

export type SupportedChainType = {
  name: string;
  chainId: number;
  rpc: string;
  wssRpc: string;
  nativeAsset: string;
  chainUri: string;
  coinUri: string;
  bundlerUrl: string;
  paymasterUrl: string;
  isMainnet: boolean;
  isL2: boolean;
  isERC20GasPaymentSupported: boolean;
  isEnabled: boolean;
  isGaslessEnabled: boolean;
  explorerUrl: string;
  accentColor: string;
  paymasterApiKey: string;
  isOnlyEoa: boolean;
};

// ----- END

// ----- DEVICE ----- //

export type DeviceType = {
  address: string;
  hashCode: string;
  id: string;
  name: string;
  signer: string;
  mnemonic?: string;
  index?: number;
  authType?: DEVICE_AUTH_TYPE;
};

// ----- END

// ----- Collection.tsx ---- //
// ./src/components/Collection.tsx
export type CollectionType = {
  name: string;
  tokenAddress: string;
  nftsData: NFT[];
  canOpenNFTDetailsPage?: boolean;
  onNFTClick?: any;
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
  time: string;
  transaction_id: string;
  from_address: string;
  to_address: string;
  nonce: string;
  amount: string;
  gas_limit?: string;
  gas_price?: string;
  gas_used?: string;
  label: string;
  status: string;
  explorer: string;
  isGasless: boolean;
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
  transactionUID: string;
  assetUID: string;
  onClose: () => any;
  searchValue?: string;
};

// ----- END

// ----- GasManagement ----- //
// ./src/components/GasManagement/*

export type AdvertiserDetails = {
  advertiserAdUrl: string;
  advertiserWebsite: string;
  advertiserName: string;
  advertiserChains: number[];
};

export type AdModalType = {
  isOpen: boolean;
  adDetails: AdvertiserDetails;
};

export type AdType = {
  adModal: AdModalType;
  handleAdComplete: (param: AdModalType) => any;
  rewardInfo?: boolean;
};

export type GaslessType = {
  isEoa: boolean;
  isGaslessDisabled: boolean;
  isGaslessActive: boolean;
  toggleGaslessSwitch: () => any;
  adModal: AdModalType;
  handleAdComplete: (param: AdModalType) => any;
  rewardInfo?: boolean;
};

export type GasTokenType = {
  transactionInProcess: boolean;
  openGasSelectionDrawer: () => any;
  selectedTokenForGas: SelectedTokenForGasType;
  isERC20TokenGasSupported: boolean;
  nativeAssetGas: string;
};

export type GasManagementType = {
  transaction: {
    transactionId: string;
    transactionInProcess: boolean;
    progressBar: number;
  };
  selectedTokenForGas: SelectedTokenForGasType;
  setSelectedTokenForGas: (token: SelectedTokenForGasType) => any;
  isDappTransaction: boolean;
  transferDataList: TransferStateType[] | any[];
  partialTransaction: Partial<UserOperationStruct>; // import { UserOperationStruct } from "biconomy/account";
  sendGaslessTransaction: (txn: Partial<UserOperationStruct>) => any;
  sendBatchTransaction: (reject?: boolean) => any;
  nativeAssetGas: string;
  shouldShowAd: () => boolean;
  gasInUSD: number;
  authError?: string | null;
  setAdURL: (adURL: string | null) => any;
};

export type RawTransactionObjectType = {
  to: string;
  args: string[];
  value?: string;
  from: string;
  assetType: ASSET_TYPE.TOKEN | ASSET_TYPE.NFT;
  tokenSymbol?: string;
  nftName?: string;
  decimal?: number;
};

// ----- END

// ----- GasTokenSelectionDrawer ----- //
// ./src/components/GasTokenSelectionDrawer.tsx

export type GasTokenSelectionDrawerType = {
  isOpen: boolean;
  onClose: () => void;
  updateGasToken: (tokenData: SelectedTokenForGasType) => any;
  selectedTokenForGas: SelectedTokenForGasType;
  gasSupportedTokens: GasStateType[] | null;
  nativeAssetGas: string;
};

export type TokenCardTransactionType = {
  tokenIcon?: string;
  tokenName?: string;
  tokenSymbol?: string;
  tokenAddress?: string;
  tokenDecimal?: number;
  userAddress: string;
  clickedTokenData: (data?: any) => any;
  tokenBalance?: number;
};

export type TokenListType = {
  isImportTokenDrawerAvailable: boolean;
};

// ----- END

// ----- GasTokenCard ----- //
// ./src/components/GasTokenCard.tsx

export type GasTokenCardType = GasStateType & {
  tokenGasValue: number;
  updateGasToken: (_tokenData: SelectedTokenForGasType) => void;
  selectedTokenForGas: SelectedTokenForGasType;
};

// ----- END

// ----- TransactionCompletionDrawer ----- //

export type TransactionDrawerDetailsType = {
  transactionHash: string;
  isError: boolean;
  data: any; // would be error object if isError = true, else transaction data if required
};

// ./src/components/TransactionDrawer.tsx
export type TransactionDrawerType = {
  isOpen: boolean;
  transactionDetails: TransactionDrawerDetailsType;
};

// ----- END

// ./src/components/.tsx
export type PageTitleType = {
  title: string;
  leftButtonIcon: PAGE_TITLE_BUTTON_TYPE;
  rightButtonIcon: PAGE_TITLE_BUTTON_TYPE;
  leftDestinationRoute?: string;
  rightDestinationRoute?: string;
  leftButtonToolTip?: string;
  rightButtonToolTip?: string;
  leftButtonToolTipCss?: string;
  rightButtonToolTipCss?: string;
  isLeftButtonDisabled?: boolean;
  isRightButtonDisabled?: boolean;
  backRouteState?: boolean;
  onLeftButtonClick?: () => void;
  onRightButtonClick?: () => void;
};

// ----- END

// ----- AddressBook ----- //
// ./src/components/AddressBookModal.tsx
export type AddressInAddressBookType = {
  address: string;
  name: string;
};

// ----- WCConnections ----- //
// ./src/components/AddressBookModal.tsx
export type DappsConnectionsType = {
  session: any;
  hostname: string;
  name: string;
  icon: string;
  description: string;
  connectedWallet: string;
};

export type DappConnectionsCardType = {
  hostname: string;
  name: string;
  icon: string;
  session: any;
  connectedWallet: string;
  disconnectDapp: any;
};

// ----- END

// ----- Add Token  ----- //
// ./src/components/AddressBookModal.tsx
export type UIDSForAddingAndRemovingAssetsType = {
  transactionUID: string;
  assetUID: string;
};

// ----- END

// ----- AddressCard  ----- //

export type AddressCardType = {
  name: string;
  address: string;
  isSelected: boolean;
  getClickedAddress: (addresses: any) => any;
  onClick: () => void;
  isAddAddressModalActive?: (_isActive: boolean) => void;
  usersDomainName: string;
};

// ----- ConnectionsCard  ----- //

export type ConnectionsCardType = {
  name: string;
  address: string;
  isSelected: boolean;
};

// ----- END

// ----- AddAddressModal  ----- //

export type AddAddressModalType = {
  isOpen: boolean;
  onClose: () => void;
};

// ----- END

// ----- ManageAddressModal  ----- //

export type ManageAddressModalType = {
  isOpen: boolean;
  onClose: () => void;
  address: string;
  name: string;
};

// ----- END

// ----- RenameAddressModal  ----- //

export type RenameAddressModalType = {
  isOpen: boolean;
  onClose: () => void;
  address: string;
  name: string;
};

// ----- END

// ----- NFTAssetCard  ----- //

export type NFTAssetCardType = {
  nft: NFT;
  transactionUID: string;
  assetUID: string;
  openAssetSelectionDrawer: () => void;
  openRemoveAssetModal: () => void;
};

// ----- END

// ----- RemoveModal  ----- //

export type RemoveModalType = {
  onCancel: () => void;
  onRemove: () => void;
  isOpen: boolean;
  message: string;
  actionBtnName: string;
};

// ----- END

// ----- AddAddressModal  ----- //

export type AssetSelectionDrawerType = {
  isOpen: boolean;
  onClose: (key: string) => any;
  transactionUID: string;
  assetUID: string;
};

// ----- END

// ----- TokenAssetCard  ----- //
// ./src/components/TransactionComponents/TokenAssetCard.tsx
export type TokenAssetCardType = {
  token: Token;
  transactionUID: string;
  assetUID: string;
  openAssetSelectionDrawer: () => void;
  openRemoveAssetModal: () => void;
  isProceedEnable: (proceed: boolean) => void;
  isReview: boolean;
};

export type AssetUidAndAmountType = {
  assetUid: string;
  amount: number;
};

export type AmountAndBalanceType = {
  assetUidAndAmount: AssetUidAndAmountType[];
  tokenAddress: string;
  initialBalance: number;
  remainingBalance: number;
};

// ----- END

// ----- AssetCard  ----- //
// ./src/components/TransactionComponents/AssetCard.tsx
export type AssetCardType = {
  asset: AssetType;
  transactionUID: string;
  openAssetSelectionDrawer?: () => void;
  openRemoveAssetModal?: () => void;
  isProceedEnable: (proceed: boolean) => void;
  isReview: boolean;
};

// ----- END

// ----- UserSettingsType ----- //
// src/pages/OnboardingAndAuthentication/Landing/WelcomePage.tsx
// src/pages/Settings/AddressBook/index.tsx
// src/components/Modals/AddAddressModal.tsx
export type TransactionSettingsType = {
  connect: DEVICE_AUTH_TYPE;
  signMsg: DEVICE_AUTH_TYPE;
  approveTransaction: DEVICE_AUTH_TYPE;
};

export type AccountType = {
  address: string;
  name: string;
  tokenData?: Token[];
  position?: number;
};

// TODO - Add the missing types credID and the id of the fingerPrint
// activeEOAAddress: string; // this will be used if we enable EOA in the app and also for the gasless transaction.
// preferences: {
//   currency: string;
//   theme: string; // it will be enum type
//   quickSettings: boolean; // it will be another object type with booleans
// };
// walletVersion: string;
// also add menomic in the recovery object
export type UserSettingsType = {
  id: string;
  hashCode?: string;
  isEoaSelected?: boolean; // to enable EOA support
  address: string; // EOA
  activeSmartAccountAddress: string;
  walletName: string;
  walletType: WALLET_TYPE;
  mnemonic: string | null;
  // walletVersion: string;
  accounts: AccountType[];
  settings: {
    preferences: {
      theme: string; // it will be enum type
      currency?: string | null;
    };
    security: {
      autoLockTimer: number;
      autoLockTimerLabel: string;
      authenticationType: DEVICE_AUTH_TYPE;
      password: string | null;
      biometrics: string | null;
    };
    recoveryPhrase: {
      seedPhraseBackedUp: boolean;
    };
    securityReminderTime?: number;
    recoveryReminderTime?: number;
    addressBook: AddressInAddressBookType[];
    transactionSettings: TransactionSettingsType;
    developerMode: {
      showTestnet: boolean;
      turnOffAds: boolean;
    };
  };
};

// ----- END

// ----- CompletedTxnAPI  ----- //
// ./src/utils/api.tsx
export type CompletedTxnAPIType = {
  address: string;
  transactions: Array<{
    chainId: string;
    transactionHash?: string;
    status: string;
    gasFeeType: string;
    transactionId: string;
    receipt?: object;
    adURL: string | null;
    transactions: Array<object>; // Transfer data list
  }>;
};

// ----- END

// ----- DashboardAdAPI  ----- //
// ./src/utils/api.tsx
export type PointsType = {
  iconImageLink: string;
  title: string;
  description: string;
};

export type DashboardAdAPIType = {
  title: string;
  description: string;
  bannerImageLink: string;
  actionButtonText: string;
  redirectLink: string;
  navigateRoute: string;
  points: Array<PointsType>;
};

// ----- END

// ----- Transaction Services  ----- //
// ../src/services/transaction.ts

export type SendEoaTransactionParams = {
  transactionType: TRANSACTION_APP_TYPE;
  finalUserOp: Partial<UserOperationStruct> & { value?: any };
  _isGasless: boolean;
  eoaAddress: string;
  eoaPrivateKey: string | null;
  provider: ethers.providers.JsonRpcProvider | null;
  chainId: number;
  transferDataList: TransferStateType[];
  setProgress: React.Dispatch<React.SetStateAction<number>>;
  setFillStarted: React.Dispatch<React.SetStateAction<boolean>>;
  setTransactionDrawerDetails: React.Dispatch<
    React.SetStateAction<TransactionDrawerDetailsType>
  >;
  transactionId: string;
  selectedTokenForGas: SelectedTokenForGasType;
  setIsTransactionModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
};

export type SendSCGaslessTransactionParams = {
  transactionType: TRANSACTION_APP_TYPE;
  gaslessTransactionOp: Partial<UserOperationStruct>;
  transactionId: string;
  chainId: number;
  transferDataList: TransferStateType[];
  walletAuthType: DEVICE_AUTH_TYPE;
  credId: string;
  SCW: string;
  smartAccountAddress: any;
  selectedTokenForGas: SelectedTokenForGasType;
  biometricAuth: (deviceId: string) => Promise<boolean>;
  verifyPassword: () => Promise<boolean>;
  setAuthError: (value: React.SetStateAction<string | null>) => void;
  setTransactionInProcess: (value: React.SetStateAction<boolean>) => void;
  setFillStarted: (value: React.SetStateAction<boolean>) => void;
  getSmartAccountProvider: () => Promise<BiconomySmartAccountV2 | null>;
  setTransactionDrawerDetails: (
    value: React.SetStateAction<TransactionDrawerDetailsType>,
  ) => void;
  setProgress: (value: React.SetStateAction<number>) => void;
  setIsTransactionModalOpen: (value: React.SetStateAction<boolean>) => void;
};

export type SendBatchTransactionParams = {
  transactionType: TRANSACTION_APP_TYPE;
  transactionId: string;
  partialTransaction: Partial<UserOperationStruct>;
  selectedTokenForGas: SelectedTokenForGasType;
  userSettings: UserSettingsType | null;
  chainId: number;
  transferDataList: TransferStateType[];
  eoaAddress: string;
  eoaPrivateKey: string | null;
  provider: ethers.providers.JsonRpcProvider | null;
  walletAuthType: DEVICE_AUTH_TYPE;
  credId: string;
  smartAccountAddress: string;
  SCW: any;
  getSmartAccountProvider: () => Promise<BiconomySmartAccountV2 | null>;
  biometricAuth: (deviceId: string) => Promise<boolean>;
  verifyPassword: () => Promise<boolean>;
  setAuthError: (value: React.SetStateAction<string | null>) => void;
  setTransactionInProcess: (value: React.SetStateAction<boolean>) => void;
  setFillStarted: (value: React.SetStateAction<boolean>) => void;
  setTransactionDrawerDetails: (
    value: React.SetStateAction<TransactionDrawerDetailsType>,
  ) => void;
  setProgress: (value: React.SetStateAction<number>) => void;
  setIsTransactionModalOpen: (value: React.SetStateAction<boolean>) => void;
};

export type SendSCTransactionParams = {
  transactionType: TRANSACTION_APP_TYPE;
  finalUserOp: Partial<UserOperationStruct>;
  _isGasless: boolean;
  chainId: number;
  transferDataList: TransferStateType[];
  smartAccountAddress: string;
  SCW: any;
  transactionId: string;
  selectedTokenForGas: SelectedTokenForGasType;
  getSmartAccountProvider: () => Promise<BiconomySmartAccountV2 | null>;
  setFillStarted: (value: React.SetStateAction<boolean>) => void;
  setTransactionDrawerDetails: (
    value: React.SetStateAction<TransactionDrawerDetailsType>,
  ) => void;
  setProgress: (value: React.SetStateAction<number>) => void;
  setIsTransactionModalOpen: (value: React.SetStateAction<boolean>) => void;
};

export type BuildPartialTransactionParams = {
  transferData: TransferStateType[];
  smartAccountAddress: string;
  getSmartAccountProvider: () => Promise<BiconomySmartAccountV2 | null>;
  setPartialTransaction: (
    value: React.SetStateAction<Partial<UserOperationStruct>>,
  ) => void;
  setNativeAssetGas: React.Dispatch<React.SetStateAction<string>>;
};

export type BuildEoaPartialTransactionParams = {
  transferData: TransferStateType[];
  eoaAddress: string;
  provider: ethers.providers.JsonRpcProvider | null;
  setPartialTransaction: (
    value: React.SetStateAction<Partial<UserOperationStruct>>,
  ) => void;
  setNativeAssetGas: React.Dispatch<React.SetStateAction<string>>;
};

// ----- END
