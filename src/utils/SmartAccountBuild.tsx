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

import { setItemInStorage, log, getDevicesFromStorage } from "./helper";
import { DeviceType } from "../constants/Types";

// eslint-disable-next-line import/prefer-default-export
export const buildNewSmartAccount = async (
  rpcUrl: string,
  bundlerUrl: string,
  chainId: number,
  paymasterUrl: string,
  signer: any,
  device: DeviceType,
) => {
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

  const total = devices.filter((d: any) => d.id === device?.id);

  smartAccountConfig.index = total.length;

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

  log(
    "[SmartAccountBuild] Smart Account Address: ",
    smartAccountAddress,
    "info",
  );

  const newDevice = {
    ...device,
    address: smartAccountAddress,
    index: smartAccountConfig.index,
  };

  devices = [...devices, newDevice];
  setItemInStorage("devices", devices);
  setItemInStorage("network", chainId);
};
