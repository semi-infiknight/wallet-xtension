import { useContext } from "react";

import useInit from "../hooks/system-hooks/useInit";
import ConfigContext from "./ConfigContext";

const ConfigProvider = ({ children }) => {
  const initParams = useInit();

  const providerValues = {
    provider: initParams.provider, // pass it from the useWalletHook
    smartAccountProvider: initParams.smartAccountProvider, // pass it from the useWalletHook
    smartAccountAddress: initParams.smartAccountAddress,
    getSmartWalletHandler: initParams.getSmartWalletHandler,
    getEOA: initParams.getEOA,
    isLoggedIn: initParams.isLoggedIn,
    init: initParams.init,
    EOA: initParams.EOA,
    chainId: initParams.chainId,
    balance: {
      EOA: initParams.EOABalance,
      SCW: initParams.SCWBalance,
    },
    isConnected: initParams.isConnected,
    isInitialized: initParams.isInitialized,
    signer: initParams.signer,
    setSigner: initParams.setSigner,
  };

  return (
    <>
      <ConfigContext.Provider value={providerValues}>
        {children}
      </ConfigContext.Provider>
    </>
  );
};

export const useConfig = () => {
  const context = useContext(ConfigContext);

  if (context === undefined) {
    throw new Error("useConfig must be used within an ConfigProvider");
  }

  return context;
};

export default ConfigProvider;
