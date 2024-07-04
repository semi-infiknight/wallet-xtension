import { createSmartAccountClient } from "@biconomy/account";
import {
  setItemInStorage,
  getItemFromStorage,
  getCoinBalance,
  log,
  getDevicesFromStorage,
  errorHandler,
} from "../../utils/helper";
import { DeviceType } from "../../constants/Types";
import { ERROR_EVENTS, STORAGE_KEYS } from "../../constants/Enums";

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
    const isLoggedIn = getItemFromStorage(STORAGE_KEYS.IS_LOGGED_IN);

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

    let smartAccount;

    try {
      smartAccount = await createSmartAccountClient(biconomySmartAccountConfig);
    } catch (e) {
      errorHandler(e, ERROR_EVENTS.SMART_WALLET_ERROR);
      return;
    }

    setSmartAccountProvider(smartAccount);

    const smartAccountAddress = await smartAccount.getAccountAddress();

    const storageChainId: any = getItemFromStorage(STORAGE_KEYS.NETWORK);
    const smartAccountAdd: any = getItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT);

    if (
      isInitialized === false &&
      storageChainId &&
      storageChainId === chainId &&
      smartAccountAdd
    ) {
      setItemInStorage(STORAGE_KEYS.NETWORK, chainId);
      setItemInStorage(STORAGE_KEYS.IS_LOGGED_IN, true);

      setSmartAccountAddress(smartAccountAdd);

      await getCoinBalance(smartAccountAdd, provider, setBalance);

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
      setItemInStorage(STORAGE_KEYS.DEVICES, devices);
    }

    setItemInStorage(STORAGE_KEYS.SMART_ACCOUNT, smartAccountAddress);
    setItemInStorage(STORAGE_KEYS.NETWORK, chainId);
    setItemInStorage(STORAGE_KEYS.IS_LOGGED_IN, true);
    setSmartAccountProvider(smartAccount);
    setSmartAccountAddress(smartAccountAddress);
    await getCoinBalance(smartAccountAddress, provider, setBalance);

    setIsConnected(true);
  };
}
