import {
  BiconomySmartAccountV2,
  DEFAULT_ENTRYPOINT_ADDRESS,
} from "@biconomy/account";
import {
  ECDSAOwnershipValidationModule,
  DEFAULT_ECDSA_OWNERSHIP_MODULE,
} from "@biconomy/modules";
import { Bundler } from "@biconomy/bundler";
import { BiconomyPaymaster } from "@biconomy/paymaster";
import localforage from "localforage";

import {
  setItemInStorage,
  getItemFromStorage,
  generateSHA256Hash,
  getCoinBalance,
  log,
  getDevicesFromStorage,
} from "../../utils/helper";
import { DeviceType } from "../../constants/Types";

export default function initiateSmartWallet(
  rpcUrl: string,
  bundlerUrl: string,
  chainId: number,
  paymasterUrl: string,
  signer: any,
  login: any,
  setSmartAccountProvider: any,
  setSmartAccountAddress: any,
  provider: any,
  setBalance: any,
  setIsConnected: any,
  isInitialized: boolean,
  device: DeviceType,
  isNewAccount: boolean,
) {
  return async () => {
    const isLoggedIn = getItemFromStorage("isLoggedIn");

    if (!signer || !isLoggedIn) {
      // log("[Hooks] No signer", null, "error");
      return;
    }

    const SCWProvider: any = await localforage.getItem(
      generateSHA256Hash("smartAccountProvider"),
    );
    const storageChainId: any = getItemFromStorage("network");
    const smartAccountAdd: any = getItemFromStorage("smartAccount");

    if (
      !isNewAccount &&
      isInitialized === false &&
      SCWProvider &&
      storageChainId &&
      storageChainId === chainId &&
      smartAccountAdd
    ) {
      setItemInStorage("network", chainId);
      setItemInStorage("isLoggedIn", true);
      setSmartAccountProvider(JSON.parse(SCWProvider));
      setSmartAccountAddress(smartAccountAdd);

      getCoinBalance(smartAccountAdd, provider, setBalance);

      setIsConnected(true);

      return;
    }

    let devices = getDevicesFromStorage();

    const bundler = new Bundler({
      bundlerUrl,
      chainId,
      entryPointAddress: DEFAULT_ENTRYPOINT_ADDRESS,
    });
    const paymaster = new BiconomyPaymaster({ paymasterUrl });
    const smartAccountConfig: any = {
      signer,
      chainId,
      rpcUrl,
      bundler,
      paymaster,
    };

    if (isNewAccount) {
      const total = devices.filter((d: any) => d.id === device?.id);

      smartAccountConfig.index = total.length - 1;
    }

    const module = await ECDSAOwnershipValidationModule.create({
      signer,
      moduleAddress: DEFAULT_ECDSA_OWNERSHIP_MODULE,
    });
    const smartAccount = await BiconomySmartAccountV2.create({
      ...smartAccountConfig,
      defaultValidationModule: module,
      activeValidationModule: module,
    });

    const smartAccountAddress = await smartAccount.getAccountAddress();

    log("[Hooks] Smart Account Address: ", smartAccountAddress, "info");

    login();

    let newModified;

    if (isNewAccount) {
      newModified = devices.filter(
        (d: any) => d.id === device?.id && d.address === "",
      );
    } else {
      let index = devices.findIndex((d: any) => d.id === device?.id);

      if (index < 0) {
        index = 0;
      }

      newModified = devices.splice(index, 1)?.[0];
    }

    newModified = {
      ...newModified,
      address: smartAccountAddress,
    };
    devices = [...devices, newModified];
    setItemInStorage("devices", devices);
    setItemInStorage("smartAccount", smartAccountAddress);
    setItemInStorage("network", chainId);
    setItemInStorage("isLoggedIn", true);
    setSmartAccountProvider(smartAccount);
    setSmartAccountAddress(smartAccountAddress);
    await localforage.setItem(
      generateSHA256Hash("smartAccountProvider"),
      JSON.stringify(smartAccount),
    );
    await getCoinBalance(smartAccountAddress, provider, setBalance);

    setIsConnected(true);
  };
}
