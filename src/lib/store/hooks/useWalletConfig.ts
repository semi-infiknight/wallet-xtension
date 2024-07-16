import { useMemo } from "react";
import useWallet from "../hooks/useWallet";
import { getItemFromStorage } from "../../../utils/helper";
import { STORAGE_KEYS } from "../../../constants/Enums";

const useWalletConfig = () => {
  const walletState = useWallet();

  const combinedWalletState = useMemo(() => {
    const provider = walletState.getProvider();

    return {
      ...walletState,
      chainData:
        walletState.chainData || getItemFromStorage(STORAGE_KEYS.NETWORK),
      eoaAddress:
        walletState.eoaAddress || getItemFromStorage(STORAGE_KEYS.SIGNER),
      smartAccountAddress:
        walletState.smartAccountAddress ||
        getItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT),
      provider,
      // Add other properties as needed
    };
  }, [walletState]);

  return combinedWalletState;
};

export default useWalletConfig;
