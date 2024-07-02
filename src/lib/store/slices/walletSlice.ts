import { createSlice } from "@reduxjs/toolkit/react";

interface WalletState {
  balance: number;
}

const initialState: WalletState = {
  balance: 0,
};

const walletSlice = createSlice({
  name: "wallet",
  initialState,
  reducers: {
    setBalance: (state, action) => {
      state.balance = action.payload;
    },
  },
});

export const { setBalance } = walletSlice.actions;
export default walletSlice.reducer;
