import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useLocation, useNavigate } from "react-router-dom";
import { ethers } from "ethers";
import toast from "react-hot-toast";
import FingerprintJS from "@fingerprintjs/fingerprintjs";

import * as Config from "../config/env";

import dappConnection from "../assets/illustrations/dapp-connection.png";
import gasless from "../assets/illustrations/gasless.png";
import multichain from "../assets/illustrations/multichain.png";
import smartWallet from "../assets/illustrations/smart-wallets.png";
import stateOfArt from "../assets/illustrations/state-of-art.png";
import {
  createUserSettingsFromDevice,
  encryptData,
  generateEoaWithMnemonic,
  generateSHA256Hash,
  // getDevicesFromStorage,
  getItemFromStorage,
  // getTime,
  getUserSettingsData,
  log,
  setItemInStorage,
  setUserSettingsData,
} from "../utils/helper";
import { DeviceType } from "../constants/Types";
import {
  // DEVICE_AUTH_TYPE,
  MIXPANEL_KEY,
  STORAGE_KEYS,
  // TIME,
  // WALLET_TYPE,
} from "../constants/Enums";
import MixPanel from "../utils/MixPanel";
import { useConfig } from "../context/ConfigProvider";
import { useAuth } from "../hooks/system-hooks/useAuth";

const CreateSmartWallet = () => {
  const fingerPrint = FingerprintJS.load();

  const [buttonTitle, setButtonTitle] = useState("Continue with Smart Wallet");
  const [eaoAddress, setEaoAddress] = useState<string | null>(null);
  const [deviceName, setDeviceName] = useState<string | null>(null);
  const [signer, setSigner] = useState<any>(null);
  const { init } = useConfig();
  const { login } = useAuth();

  const [defaultChainId] = useState<number>(Config.DEFAULT_NETWORK.CHAIN_ID);
  const smartAccountAddress = getItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT);

  const [exciteImages, setExciteImages] = useState(false);

  const location = useLocation();
  const mnemonicPhrase = location.state.mnemonic;

  // const allDevicesData = getDevicesFromStorage();

  const navigate = useNavigate();

  const generateFingerPrint = async () => {
    const fp = await fingerPrint;
    const result = await fp.get();

    return result.visitorId;
  };

  // const saveUsersSettings = async (_EOA: string, _deviceName: string) => {
  //   const time = getTime(TIME.HOUR_24);

  //   const usersSettings: UserSettingsType[] = [
  //     {
  //       id:
  //       hashCode:
  //       address: _EOA,
  //       walletType: WALLET_TYPE.IMPORTED,
  //       walletName: _deviceName,
  //       activeSmartAccountAddress: smartAccountAddress,
  //       accounts: [
  //         {
  //           address: smartAccountAddress,
  //           name: "Account 1",
  //         },
  //       ],
  //       settings: {
  //         security: {
  //           autoLockTimer: time.minutes,
  //           autoLockTimerLabel: time.time,
  //           authenticationType: DEVICE_AUTH_TYPE.NONE,
  //           password: null,
  //           biometrics: null,
  //         },
  //         recoveryPhrase: {
  //           seedPhraseBackedUp: true,
  //         },
  //         transactionSettings: {
  //           connect: DEVICE_AUTH_TYPE.NONE,
  //           signMsg: DEVICE_AUTH_TYPE.NONE,
  //           approveTransaction: DEVICE_AUTH_TYPE.NONE,
  //         },
  //         addressBook: [],
  //         developerMode: {
  //           showTestnet: false,
  //           turnOffAds: false,
  //         },
  //       },
  //     },
  //   ];

  //   try {
  //     const existingSettings = await getUserSettingsData();

  //     if (!existingSettings || !existingSettings.length) {
  //       await setUserSettingsData(usersSettings);
  //       log("Users settings saved to IndexedDB");
  //     } else {
  //       await setUserSettingsData([...existingSettings, ...usersSettings]);
  //       log("Users settings already exist in IndexedDB");
  //     }
  //   } catch (error) {
  //     log("Error saving users settings to IndexedDB:", error);
  //   }
  // };

  const getSmartWalletAddress = async () => {
    await init(defaultChainId, deviceName);
  };

  const generateEOA = async (_mnemonic: any, data: any) => {
    setButtonTitle("Creating...");

    const eoa = generateEoaWithMnemonic(_mnemonic);

    const newData: DeviceType = {
      ...data,
      signer: eoa.address,
    };
    const newUser = createUserSettingsFromDevice(newData, false, true);

    setUserSettingsData(newUser);

    try {
      const existingSettings = await getUserSettingsData();

      if (!existingSettings || !existingSettings.length) {
        await setUserSettingsData([newUser]);
        log("Users settings saved to IndexedDB");
      } else {
        await setUserSettingsData([...existingSettings, newUser]);
        log("Users settings already exist in IndexedDB");
      }
    } catch (error) {
      log("Error saving users settings to IndexedDB:", error);
    }

    // // TODO remove it from the local storage and store this only in user settings data
    // if (allDevicesData) {
    //   setItemInStorage(STORAGE_KEYS.DEVICES, [newData, ...allDevicesData]);
    // } else {
    //   setItemInStorage(STORAGE_KEYS.DEVICES, [newData]);
    // }

    const provider = new ethers.providers.JsonRpcProvider(
      Config.DEFAULT_NETWORK.RPC,
    );
    const localSigner = eoa.connect(provider);

    setEaoAddress(eoa.address);
    setSigner(localSigner);
  };

  const createNewWallet = async () => {
    try {
      if (!mnemonicPhrase) {
        toast.error("Invalid Mnemonic Phrase");
        return;
      }

      const fingerPrintID = await generateFingerPrint();

      const allDevicesData = await getUserSettingsData();

      const uniqueId = `${fingerPrintID}-${allDevicesData.length + 1}`;

      const name = `Wallet ${allDevicesData.length + 1}`;

      setDeviceName(name);

      if (fingerPrintID) {
        const deviceData = {
          hashCode: generateSHA256Hash(uniqueId),
          mnemonic: encryptData(mnemonicPhrase, uniqueId),
          name,
          id: uniqueId,
        };

        MixPanel.track(MIXPANEL_KEY.Successful_Import, {
          name: deviceName?.toString(),
        });

        setItemInStorage(STORAGE_KEYS.IS_LOGGED_IN, true);
        generateEOA(mnemonicPhrase, deviceData);
      }
    } catch (error) {
      log("Error creating new wallet:", error);
    }
  };

  useEffect(() => {
    if (signer) {
      getSmartWalletAddress();
    }
  }, [signer]);

  useEffect(() => {
    if (smartAccountAddress && deviceName && eaoAddress) {
      setButtonTitle("Done");
      // saveUsersSettings(eaoAddress, deviceName);

      login();
      toast.success("Account Imported Successfully !", {
        icon: "🚀",
        duration: 3000,
      });
      navigate(`/welcome`, {
        state: {
          showWelcome: true,
        },
      });
    }
  }, [smartAccountAddress, deviceName, eaoAddress]);

  const imgVariants1 = {
    bounce: {
      y: [0, 10, -10, 0],
      transition: {
        duration: 2,
        repeat: Infinity,
        repeatType: "reverse" as const,
      },
    },
  };

  const imgVariants2 = {
    bounce: {
      y: [0, -10, 10, 0],
      transition: {
        duration: 2,
        repeat: Infinity,
        repeatType: "reverse" as const,
      },
    },
  };

  return (
    <div className="bg-black px-4 h-full ">
      <div className="flex justify-center gap-1 pt-12">
        <motion.img
          src={multichain}
          alt="multichain"
          className={`h-12 w-12 mt-4 ${exciteImages ? "" : "img-greyscale"}`}
          variants={imgVariants1}
          animate={exciteImages ? "bounce" : ""}
        />

        <motion.img
          src={stateOfArt}
          alt="stateOfArt"
          className={`h-12 w-12 mb-4 ${exciteImages ? "" : "img-greyscale"}`}
          variants={imgVariants2}
          animate={exciteImages ? "bounce" : ""}
        />
        <motion.img
          src={gasless}
          alt="gasless"
          className={`h-12 w-12 mt-4 ${exciteImages ? "" : "img-greyscale"}`}
          variants={imgVariants1}
          animate={exciteImages ? "bounce" : ""}
        />
        <motion.img
          src={smartWallet}
          alt="smartWallet"
          className={`h-12 w-12 mb-4 ${exciteImages ? "" : "img-greyscale"}`}
          variants={imgVariants2}
          animate={exciteImages ? "bounce" : ""}
        />
        <motion.img
          src={dappConnection}
          alt="dappConnection"
          className={`h-12 w-12 mt-4 ${exciteImages ? "" : "img-greyscale"}`}
          variants={imgVariants1}
          animate={exciteImages ? "bounce" : ""}
        />
      </div>

      <div className="flex flex-col items-center mt-8">
        <h1 className="text-white text-lg font-semibold text-center">
          Account Imported Successfully!
        </h1>
        <p className="flex flex-col gap-3 text-white text-sm font-normal mt-4 px-2 text-justify">
          <span>
            Congratulations! You've imported your wallet using your seedphrase.
          </span>
          <span>
            WalletX has created your 'Smart Wallet' enabling magical features
            like gasless transactions.{" "}
          </span>
          <span>
            If you're from legacy wallets like Metamask, your address may
            differ, but your tokens are safe and accessible via Metamask.{" "}
            <a
              href="https://getwalletx.medium.com/explained-i-just-imported-my-metamask-wallet-to-walletx-but-i-cannot-see-my-crypto-bf981f43d66d"
              target="_blank"
              className="text-blue-500"
            >
              Learn More
            </a>
            .
          </span>
        </p>
      </div>
      <div className="flex flex-col gap-2 absolute w-full bottom-0 left-0 p-4">
        <motion.button
          onHoverStart={() => {
            setExciteImages(true);
          }}
          onHoverEnd={() => {
            setExciteImages(false);
          }}
          onClick={() => createNewWallet()}
          className="p-3 rounded-full text-sm bg-white hover:bg-opacity-80 text-black"
        >
          {buttonTitle}
        </motion.button>
        <button className="p-3 rounded-full hover:bg-zinc-800">Go Back</button>
      </div>
    </div>
  );
};

export default CreateSmartWallet;
