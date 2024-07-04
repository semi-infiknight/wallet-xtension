import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface Balance {
  EOA: string | null;
  SCW: string | null;
}

interface WalletState {
  smartAccountProvider: any | null;
  smartAccountAddress: string | null;
  provider: any | null;
  isLoggedIn: boolean;
  EOA: string | null;
  chainId: number | null;
  balance: Balance;
  isConnected: boolean;
  isInitialized: boolean;
  signer: any | null;
}

const initialState: WalletState = {
  smartAccountProvider: null,
  smartAccountAddress: null,
  provider: null,
  isLoggedIn: false,
  EOA: null,
  chainId: null,
  balance: {
    EOA: null,
    SCW: null,
  },
  isConnected: false,
  isInitialized: false,
  signer: null,
};

const walletSlice = createSlice({
  name: "wallet",
  initialState,
  reducers: {
    setSmartAccountProvider: (state, action: PayloadAction<any>) => {
      state.smartAccountProvider = action.payload;
    },
    setSmartAccountAddress: (state, action: PayloadAction<string>) => {
      state.smartAccountAddress = action.payload;
    },
    setProvider: (state, action: PayloadAction<any>) => {
      state.provider = action.payload;
    },
    setIsLoggedIn: (state, action: PayloadAction<boolean>) => {
      state.isLoggedIn = action.payload;
    },
    setEOA: (state, action: PayloadAction<string>) => {
      state.EOA = action.payload;
    },
    setChainId: (state, action: PayloadAction<number>) => {
      state.chainId = action.payload;
    },
    setBalance: (state, action: PayloadAction<Balance>) => {
      state.balance = action.payload;
    },
    setIsConnected: (state, action: PayloadAction<boolean>) => {
      state.isConnected = action.payload;
    },
    setIsInitialized: (state, action: PayloadAction<boolean>) => {
      state.isInitialized = action.payload;
    },
    setSigner: (state, action: PayloadAction<any>) => {
      state.signer = action.payload;
    },
  },
});

export const {
  setSmartAccountProvider,
  setSmartAccountAddress,
  setProvider,
  setIsLoggedIn,
  setEOA,
  setChainId,
  setBalance,
  setIsConnected,
  setIsInitialized,
  setSigner,
} = walletSlice.actions;

export default walletSlice.reducer;
