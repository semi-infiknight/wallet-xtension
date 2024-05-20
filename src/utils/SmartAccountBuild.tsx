import { createSmartAccountClient } from "@biconomy/account";

import { setItemInStorage, log, getDevicesFromStorage } from "./helper";
import { DeviceType } from "../constants/Types";
import { STORAGE_KEYS } from "../constants/Enums";

// eslint-disable-next-line import/prefer-default-export
export const buildNewSmartAccount = async (
  rpcUrl: string,
  bundlerUrl: string,
  chainId: number,
  paymasterApiKey: string,
  signer: any,
  device: DeviceType,
) => {
  let devices = getDevicesFromStorage();

  const total = devices.filter((d: any) => d.id === device?.id);

  // TODO: CONNECT WITH BICONOMY AND CHECK IF THIS MODULE IS REQUIRED OR NOT
  // const module = await MultiChainValidationModule.create({
  //   signer,
  //   moduleAddress: DEFAULT_MULTICHAIN_MODULE,
  // });

  const biconomySmartAccountConfig = {
    signer,
    bundlerUrl,
    biconomyPaymasterApiKey: paymasterApiKey,
    rpcUrl,
    index: total.length,
    // defaultValidationModule: module,
    // activeValidationModule: module,
  };

  const smartAccount = await createSmartAccountClient(
    biconomySmartAccountConfig,
  );

  const smartAccountAddress = await smartAccount.getAccountAddress();

  log(
    "[SmartAccountBuild] Smart Account Address: ",
    smartAccountAddress,
    "info",
  );

  const newDevice = {
    ...device,
    address: smartAccountAddress,
    index: biconomySmartAccountConfig.index,
  };

  devices = [...devices, newDevice];
  setItemInStorage(STORAGE_KEYS.DEVICES, devices);
  setItemInStorage(STORAGE_KEYS.NETWORK, chainId);
};
