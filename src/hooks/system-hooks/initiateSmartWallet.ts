import { createSmartAccountClient } from "@biconomy/account";
import {
  setItemInStorage,
  getItemFromStorage,
  getCoinBalance,
  log,
  getDevicesFromStorage,
} from "../../utils/helper";
import { DeviceType } from "../../constants/Types";

export default function initiateSmartWallet(
  rpcUrl: string,
  bundlerUrl: string,
  chainId: number,
  paymasterApiKey: string,
  signer: any,
  login: any,
  setSmartAccountProvider: any,
  setSmartAccountAddress: any,
  provider: any,
  setBalance: any,
  setIsConnected: any,
  isInitialized: boolean,
  device: DeviceType,
) {
  return async () => {
    const isLoggedIn = getItemFromStorage("isLoggedIn");

    if (!signer || !isLoggedIn) {
      // log("[Hooks] No signer", null, "error");
      return;
    }

    let devices = getDevicesFromStorage();

    // TODO: CONNECT WITH BICONOMY AND CHECK IF THIS MODULE IS REQUIRED OR NOT
    // const module = await MultiChainValidationModule.create({
    //   signer,
    //   moduleAddress: DEFAULT_MULTICHAIN_MODULE,
    // });

    const biconomySmartAccountConfig: any = {
      signer,
      bundlerUrl,
      biconomyPaymasterApiKey: paymasterApiKey,
      rpcUrl,
      // defaultValidationModule: module,
      // activeValidationModule: module,
    };

    if (device.index) biconomySmartAccountConfig.index = device.index;

    const smartAccount = await createSmartAccountClient(
      biconomySmartAccountConfig,
    );

    setSmartAccountProvider(smartAccount);

    const smartAccountAddress = await smartAccount.getAccountAddress();

    const storageChainId: any = getItemFromStorage("network");
    const smartAccountAdd: any = getItemFromStorage("smartAccount");

    if (
      isInitialized === false &&
      storageChainId &&
      storageChainId === chainId &&
      smartAccountAdd
    ) {
      setItemInStorage("network", chainId);
      setItemInStorage("isLoggedIn", true);

      setSmartAccountAddress(smartAccountAdd);

      getCoinBalance(smartAccountAdd, provider, setBalance);

      setIsConnected(true);

      return;
    }

    log("[Hooks] Smart Account Address: ", smartAccountAddress, "info");

    login();

    const index = devices.findIndex(
      (d: any) => d.id === device?.id && !device.address,
    );

    if (index >= 0) {
      let newModified = devices.splice(index, 1)?.[0];

      newModified = {
        ...newModified,
        address: smartAccountAddress,
      };
      devices = [...devices, newModified];
      setItemInStorage("devices", devices);
    }

    setItemInStorage("smartAccount", smartAccountAddress);
    setItemInStorage("network", chainId);
    setItemInStorage("isLoggedIn", true);
    setSmartAccountProvider(smartAccount);
    setSmartAccountAddress(smartAccountAddress);
    await getCoinBalance(smartAccountAddress, provider, setBalance);

    setIsConnected(true);
  };
}
