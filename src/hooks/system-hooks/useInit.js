import { useState, useEffect } from "react";

import initiateSmartWallet from "./initiateSmartWallet";
import initiateEOA from "./initiateEOA";
import {
  getChainDetails,
  getUserSettingsData,
  // getDevicesFromStorage,
  setChains,
  log,
} from "../../utils/helper";
import { useAuth } from "./useAuth";
import { DEFAULT_CHAIN_ID } from "../../constants/Enums";

export default function useInit() {
  const [signer, setSigner] = useState(null);
  const [smartAccountProvider, setSmartAccountProvider] = useState(null);
  const [smartAccountAddress, setSmartAccountAddress] = useState(null);
  const [provider, setProvider] = useState(null);
  const [device, setDevice] = useState(null);
  const [rpcUrl, setRpcUrl] = useState(null);
  const [bundlerUrl, setBundlerUrl] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [paymasterApiKey, setPaymasterApiKey] = useState(null);
  const [EOA, setEOA] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [chainData, setChainData] = useState(null);
  const [accountIndex, setAccountIndex] = useState(0);

  const auth = useAuth();

  const { isLoggedIn } = auth;

  async function init(_chainId, _deviceName, _deviceIndex) {
    try {
      setIsConnected(false);
      await setChains([]);
      const _chainData = getChainDetails(_chainId || DEFAULT_CHAIN_ID);

      setRpcUrl(_chainData.rpc);
      setBundlerUrl(_chainData.bundlerUrl);
      setChainId(_chainData.chainId);
      setPaymasterApiKey(_chainData.paymasterApiKey);
      setChainData(_chainData);

      const userDevices = await getUserSettingsData();

      if (userDevices && userDevices.length) {
        const selectedDevice = userDevices.filter(
          (d) => d.walletName === _deviceName,
        )[0];

        if (selectedDevice && selectedDevice.address) {
          setDevice(selectedDevice);
          setAccountIndex(_deviceIndex);
          // } else {
          //   throw new Error("Invalid device name");
        }
        // delete devices from localstorage
        // } else {
        //   const devices = getDevicesFromStorage();
        //   const filter = devices.filter(
        //     (d) =>
        //       d.name === _deviceName &&
        //       (_deviceIndex ? d.index === Number(_deviceIndex) : true),
        //   )?.[0];

        //   if (filter?.id) {
        //     setDevice(filter);
        //   }
      }
    } catch (e) {
      log(
        "Error while initializing",
        { _chainId, _deviceName, _deviceIndex, e },
        "error",
      );
    }
  }
  const getEOA = initiateEOA(device, setSigner, rpcUrl, setProvider, setEOA);

  const getSmartWalletHandler = initiateSmartWallet(
    rpcUrl,
    bundlerUrl,
    chainId,
    paymasterApiKey,
    signer,
    auth.login,
    setSmartAccountProvider,
    setSmartAccountAddress,
    provider,
    setIsConnected,
    isInitialized,
    device,
    accountIndex,
  );

  useEffect(() => {
    if ((device && device?.id) || chainId) {
      getEOA();
    }
  }, [device, device?.id, chainId]);

  useEffect(() => {
    if (provider) {
      setIsInitialized(true);
      getSmartWalletHandler();
    }
  }, [provider]);

  return {
    isLoggedIn,
    smartAccountProvider,
    smartAccountAddress,
    provider,
    getSmartWalletHandler,
    getEOA,
    init,
    EOA,
    chainId,
    isConnected,
    isInitialized,
    chainData,
    signer,
    setSigner,
  };
}
