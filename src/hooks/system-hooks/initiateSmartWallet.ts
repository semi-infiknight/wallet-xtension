import { createSmartAccountClient } from "@biconomy/account";
import {
  setItemInStorage,
  getItemFromStorage,
  log,
  errorHandler,
  getUserSettingsData,
  setUserSettingsData,
  isAddressSame,
} from "../../utils/helper";
import { AccountType, UserSettingsType } from "../../constants/Types";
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
  setIsConnected: any,
  isInitialized: boolean,
  device: UserSettingsType,
  accountIdx: number,
) {
  return async () => {
    const isLoggedIn = getItemFromStorage(STORAGE_KEYS.IS_LOGGED_IN);

    if (!signer || !isLoggedIn) {
      // log("[Hooks] No signer", null, "error");
      return;
    }

    // TODO: CONNECT WITH BICONOMY AND CHECK IF THIS MODULE IS REQUIRED OR NOT
    // const module = await MultiChainValidationModule.create({
    //   signer,
    //   moduleAddress: DEFAULT_MULTICHAIN_MODULE,
    // });

    const allUserData: UserSettingsType[] = await getUserSettingsData();

    const biconomySmartAccountConfig: any = {
      signer,
      bundlerUrl,
      biconomyPaymasterApiKey: paymasterApiKey,
      rpcUrl,
      // defaultValidationModule: module,
      // activeValidationModule: module,
    };
    let smartAccount;
    let newDevice: UserSettingsType;

    const currentDevice: UserSettingsType = allUserData.filter(
      (d: any) => d.walletName === device.walletName,
    )[0];

    const otherDevices: UserSettingsType[] = allUserData.filter(
      (d: any) => d.walletName !== device.walletName,
    );

    biconomySmartAccountConfig.index = Number(accountIdx || 0);

    try {
      smartAccount = await createSmartAccountClient(biconomySmartAccountConfig);
    } catch (e) {
      errorHandler(e, ERROR_EVENTS.SMART_WALLET_ERROR);
      return;
    }

    setSmartAccountProvider(smartAccount);

    const smartAccountAddress = await smartAccount.getAccountAddress();

    log(
      "[InitiateAccountBuild] Smart Account Address: ",
      smartAccountAddress,
      "info",
    );
    const storageChainId: any = getItemFromStorage(STORAGE_KEYS.NETWORK);
    const smartAccountAdd: any = getItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT);

    if (
      !isInitialized &&
      storageChainId &&
      storageChainId === chainId &&
      smartAccountAdd &&
      currentDevice.accounts.filter((account: AccountType) =>
        isAddressSame(account.address, smartAccountAdd),
      ).length &&
      isAddressSame(currentDevice.activeSmartAccountAddress, smartAccountAdd) &&
      isAddressSame(smartAccountAddress, smartAccountAdd)
    ) {
      setItemInStorage(STORAGE_KEYS.NETWORK, chainId);
      setItemInStorage(STORAGE_KEYS.IS_LOGGED_IN, true);

      setSmartAccountAddress(smartAccountAdd);

      setIsConnected(true);

      return;
    }

    log("[Hooks] Smart Account Address: ", smartAccountAddress, "info");

    login();

    if (currentDevice)
      if (
        currentDevice.accounts.filter((account: AccountType) =>
          isAddressSame(account.address, smartAccountAddress),
        ).length
      )
        newDevice = {
          ...currentDevice,
          activeSmartAccountAddress: smartAccountAddress,
        };
      else
        newDevice = {
          ...currentDevice,
          activeSmartAccountAddress: smartAccountAddress,
          accounts: [
            ...currentDevice.accounts,
            {
              address: smartAccountAddress,
              name: `Account ${biconomySmartAccountConfig.index}`,
            },
          ],
        };
    else if (
      device.accounts.filter((account: AccountType) =>
        isAddressSame(account.address, smartAccountAddress),
      ).length
    )
      newDevice = {
        ...device,
        activeSmartAccountAddress: smartAccountAddress,
      };
    else
      newDevice = {
        ...device,
        activeSmartAccountAddress: smartAccountAddress,
        accounts: [
          ...device.accounts,
          {
            address: smartAccountAddress,
            name: `Account ${biconomySmartAccountConfig.index}`,
          },
        ],
      };

    const updatedDevices = [...otherDevices, newDevice];

    setItemInStorage(STORAGE_KEYS.SMART_ACCOUNT, smartAccountAddress);
    setUserSettingsData(updatedDevices);

    setItemInStorage(STORAGE_KEYS.NETWORK, chainId);
    setItemInStorage(STORAGE_KEYS.IS_LOGGED_IN, true);
    setSmartAccountProvider(smartAccount);
    setSmartAccountAddress(smartAccountAddress);

    setIsConnected(true);
  };
}
