import { useEffect } from "react";
import { fetchAssets } from "../slices/assetsSlice";
import { getItemFromStorage } from "../../../utils/helper";
import { STORAGE_KEYS } from "../../../constants/Enums";
import useWallet from "../../../lib/store/hooks/useWallet";
import { useAppDispatch, useAppSelector } from "../../store/hooks";

const useAssets = () => {
  const dispatch = useAppDispatch();
  const { tokens, loading, error } = useAppSelector((state) => state.assets);
  const { smartAccountAddress, getProvider } = useWallet();

  useEffect(() => {
    const fetchAssetsData = async () => {
      const chain = getItemFromStorage(STORAGE_KEYS.NETWORK);
      const chainId = chain?.toString();
      const provider = getProvider();
      const smartAccountAddressInStorage = getItemFromStorage(
        STORAGE_KEYS.SMART_ACCOUNT,
      );
      const userAddress = smartAccountAddressInStorage || smartAccountAddress;

      if (chainId && provider && userAddress) {
        dispatch(fetchAssets({ chainId, userAddress, provider }));
      }
    };

    fetchAssetsData();
  }, [dispatch, smartAccountAddress, getProvider]);

  return { tokens, loading, error };
};

export default useAssets;
