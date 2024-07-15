import { createSmartAccountClient } from "@biconomy/account";

import {
  setItemInStorage,
  log,
  getUserSettingsData,
  setUserSettingsData,
} from "./helper";
import { UserSettingsType } from "../constants/Types";
import { STORAGE_KEYS } from "../constants/Enums";

// eslint-disable-next-line import/prefer-default-export
export const buildNewSmartAccount = async (
  rpcUrl: string,
  bundlerUrl: string,
  chainId: number,
  paymasterApiKey: string,
  signer: any,
  currentDevice: UserSettingsType,
) => {
  const devices: UserSettingsType[] = await getUserSettingsData();
  // let devices = getDevicesFromStorage();
  // console.log({ device, devices });

  // const currentDevice: UserSettingsType = devices.filter(
  //   (d: any) => d.walletName === device.name,
  // )[0];

  const otherDevices: UserSettingsType[] = devices.filter(
    (d: any) => d.walletName !== currentDevice.walletName,
  );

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
    index: currentDevice.accounts.length,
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

  const newDevice: UserSettingsType = {
    ...currentDevice,
    activeSmartAccountAddress: smartAccountAddress,
    accounts: [
      ...currentDevice.accounts,
      {
        address: smartAccountAddress,
        name: `Account ${biconomySmartAccountConfig.index}`,
        position: biconomySmartAccountConfig.index,
      },
    ],
  };

  const updatedDevices = [...otherDevices, newDevice];

  setUserSettingsData(updatedDevices);

  setItemInStorage(STORAGE_KEYS.NETWORK, chainId);

  // const newDevice = {
  //   ...device,
  //   address: smartAccountAddress,
  //   index: biconomySmartAccountConfig.index,
  // };

  // devices = [...devices, newDevice];
  // setItemInStorage(STORAGE_KEYS.DEVICES, devices);
  // setItemInStorage(STORAGE_KEYS.NETWORK, chainId);
};
