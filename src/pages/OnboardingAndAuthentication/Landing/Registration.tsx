import { useEffect, useState } from "react";
import FingerprintJS from "@fingerprintjs/fingerprintjs";
import { AnimatePresence, motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { ethers } from "ethers";
import * as Config from "../../../config/env";

import { useConfig } from "../../../context/ConfigProvider";
import mainLogox from "../../../assets/icons/main-logox.png";
import wallet from "../../../assets/icons/waleltfull.png";
import dappConnection from "../../../assets/illustrations/dapp-connection.png";
import gasless from "../../../assets/illustrations/gasless.png";
import smartWallet from "../../../assets/illustrations/smart-wallets.png";
import stateOfArt from "../../../assets/illustrations/state-of-art.png";
import multichain from "../../../assets/illustrations/multichain.png";
import { DeviceType, UserSettingsType } from "../../../constants/Types";
import { UserSettingsDefault } from "../../../constants/TypesDefaults";
import {
  // DEVICE_AUTH_TYPE,
  MIXPANEL_KEY,
  STORAGE_KEYS,
  // TIME,
  // WALLET_TYPE,
} from "../../../constants/Enums";
import {
  createUserSettingsFromDevice,
  generateEoaWithCredentialId,
  generateSHA256Hash,
  // getDevicesFromStorage,
  getItemFromStorage,
  // getTime,
  getUserSettingsData,
  log,
  migrateOldDevices,
  setAppVersion,
  setItemInStorage,
  setUserSettingsData,
} from "../../../utils/helper";
import { useAuth } from "../../../hooks/system-hooks/useAuth";
import MixPanel from "../../../utils/MixPanel";

const illustrations = [
  {
    src: multichain,
    alt: "X",
    title: "Multichain",
    description:
      "Multi-Chain Wallet manages, swaps, bridges assets across EVM chains seamlessly.",
  },
  {
    src: gasless,
    alt: "X",
    title: "1st Gasless Wallet",
    description:
      "Perform transaction without worrying about gas fees. Pay for gas in the token of your choice",
  },
  {
    src: stateOfArt,
    alt: "X",
    title: "State of Art",
    description:
      "Perform transaction without worrying about gas fees. Pay for gas in the token of your choice",
  },
  {
    src: smartWallet,
    alt: "X",
    title: "Smart Wallets",
    description:
      "Perform transaction without worrying about gas fees. Pay for gas in the token of your choice",
  },
  {
    src: dappConnection,
    alt: "dapp-connection",
    title: "DApp Connection",
    description:
      "Perform transaction without worrying about gas fees. Pay for gas in the token of your choice",
  },
];

const features = [
  {
    point1: "Welcome to",
    point2: "WalletX",
  },
  {
    point1: "Enjoy Gasless",
    point2: "Transaction",
  },
  {
    point1: "Earn Rewards on",
    point2: "User Dashboard",
  },
];

const Registration = () => {
  const navigate = useNavigate();
  const fingerPrint = FingerprintJS.load();

  const [allDevicesData, setAllDevicesData] = useState<UserSettingsType[]>([
    UserSettingsDefault,
  ]);

  async function setDevices() {
    setAllDevicesData(await getUserSettingsData());
  }
  useEffect(() => {
    setDevices();
  }, [allDevicesData.length]);

  const [signer, setSigner] = useState<any>(null);
  const [deviceName, setDeviceName] = useState<string | null>(null);
  const [defaultChainId] = useState<number>(Config.DEFAULT_NETWORK.CHAIN_ID);
  const { init } = useConfig();
  const [eaoAddress, setEaoAddress] = useState<string>("");
  const smartAccountAddress = getItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT);
  const { login } = useAuth();

  const [buttonTitle, setButtonTitle] = useState("Create new Wallet");
  const [logoClass, setLogoClass] = useState("w-[60%] mt-[20%] pl-5");
  const [showWalletLogo, setShowWalletLogo] = useState(false);
  const [showText, setShowText] = useState(false);
  const [runOneTime, setRunOneTime] = useState(0);
  const [featureIndex, setFeatureIndex] = useState(0);
  const [selectedIllustration, setSelectedIllustration] = useState<
    number | null
  >(null);

  const [shouldStartInterval, setShouldStartInterval] = useState(false);
  const [showClickBtn, setShowClickBtn] = useState(false);

  useEffect(() => {
    migrateOldDevices();
  }, []);

  useEffect(() => {
    setAppVersion();
  }, []);

  // const saveUsersSettings = async (_EOA: string, _deviceName: string) => {
  //   const time = getTime(TIME.HOUR_24);

  //   const usersSettings: UserSettingsType[] = [
  //     {
  //       address: _EOA,
  //       walletType: WALLET_TYPE.GENERATED,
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
  //           seedPhraseBackedUp: false,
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

  const generateFingerPrint = async () => {
    const fp = await fingerPrint;
    const result = await fp.get();

    return result.visitorId;
  };

  const generateEOA = async (credentialId: string, data: any) => {
    setButtonTitle("Creating Wallet...");
    const { eoa } = generateEoaWithCredentialId(credentialId);
    const newData: DeviceType = {
      ...data,
      signer: eoa.address,
    };
    const newUser = createUserSettingsFromDevice(newData, true, true);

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

    const provider = new ethers.providers.JsonRpcProvider(
      Config.DEFAULT_NETWORK.RPC,
    );

    const localSigner = eoa.connect(provider);

    setEaoAddress(eoa.address);
    setSigner(localSigner);
  };

  const getSmartWalletAddress = async () => {
    await init(defaultChainId, deviceName);
  };

  const createNewWallet = async () => {
    try {
      const fingerPrintID = await generateFingerPrint();

      const uniqueId = `${fingerPrintID}-${allDevicesData.length + 1}`;

      const name = `Wallet ${allDevicesData.length + 1}`;

      setDeviceName(name);

      if (fingerPrintID) {
        const deviceData = {
          hashCode: generateSHA256Hash(uniqueId),
          name,
          id: uniqueId,
        };

        setItemInStorage(STORAGE_KEYS.IS_LOGGED_IN, true);
        await generateEOA(uniqueId, deviceData);
      }
    } catch (error) {
      toast.error("Error generating fingerprint", { id: "fingerprint-error" });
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

      if (deviceName) {
        MixPanel.identify(smartAccountAddress);

        MixPanel.register({
          name: deviceName,
          walletAddress: smartAccountAddress,
        });

        MixPanel.track(MIXPANEL_KEY.Register_Successful, {
          name: deviceName,
        });
      }

      navigate(`/welcome`);
    }
  }, [smartAccountAddress, eaoAddress, deviceName]);

  const getIllustrationClass = (index: number) => {
    if (selectedIllustration === null) {
      return index % 2 === 0 ? "pb-4" : "pt-4";
    }

    return "flex flex-col justify-center h-fit";
  };

  const handleIllustrationClick = (index: number) => {
    setSelectedIllustration(selectedIllustration === null ? index : null);
  };

  useEffect(() => {
    const logoAnimationSequence = [
      { delay: 1000, class: "w-fit max-h-[5rem] ml-[-0.2em] mt-[20%]" },
      {
        delay: 1700,
        class: "w-fit max-h-[5rem] ml-[-0.4em] mt-[20%] mr-[-13em]",
      },
      { delay: 1890, class: "w-fit max-h-[5rem] ml-[-0.2em] mt-[20%]" },
      { delay: 1900, showWalletLogo: true },
      { delay: 3500, showText: true, runOneTime: 1 },
    ];

    logoAnimationSequence.forEach(
      ({
        delay,
        class: logoClassUpdate,
        showWalletLogo: showLogo,
        showText: showTextUpdate,
        runOneTime: runOnce,
      }) => {
        const timeout = setTimeout(() => {
          if (logoClassUpdate) setLogoClass(logoClassUpdate);

          if (showLogo !== undefined) setShowWalletLogo(showLogo);

          if (showTextUpdate !== undefined) setShowText(showTextUpdate);

          if (runOnce !== undefined) setRunOneTime(runOnce);
        }, delay);

        return () => clearTimeout(timeout);
      },
    );
  }, []);

  useEffect(() => {
    let interval: any;

    if (shouldStartInterval) {
      interval = setInterval(() => {
        setFeatureIndex((prevIndex) => (prevIndex + 1) % features.length);
      }, 3000);
    } else {
      const timeout = setTimeout(() => {
        setShouldStartInterval(true);
      }, 4000);

      return () => clearTimeout(timeout);
    }

    return () => clearInterval(interval);
  }, [shouldStartInterval, features.length]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowClickBtn(true);
    }, 5000); // Show the div after 4 seconds

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    let animationTimeout: any;

    if (showClickBtn) {
      animationTimeout = setTimeout(() => {
        setShowClickBtn(false);
      }, 3000); // Hide the div after 3 seconds (animation duration)
    }

    return () => clearTimeout(animationTimeout);
  }, [showClickBtn]);

  return (
    <div className="bg-black h-full w-full flex flex-col justify-between">
      {selectedIllustration === null && (
        <motion.div
          className="flex justify-center items-center w-full"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
        >
          {showWalletLogo && (
            <motion.img
              key="wallet-logo"
              src={wallet}
              alt="full"
              className="w-fit max-h-[4rem] p-3 pr-0 mt-[20%]"
              {...(runOneTime === 0 && { layout: true })}
              initial={{ translateX: runOneTime === 0 ? 200 : 0 }}
              animate={{ translateX: 0 }}
              transition={{ type: "spring", damping: 20, stiffness: 100 }}
            />
          )}
          <motion.img
            {...(runOneTime === 0 && { layout: true })}
            src={mainLogox}
            alt="X"
            initial={{
              opacity: runOneTime === 0 ? 1 : 0,
              scale: runOneTime === 0 ? 0.5 : 1,
            }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              type: "spring",
              damping: 10,
              stiffness: 100,
              duration: 0.5,
            }}
            className={logoClass}
          />
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { delay: 3.4, duration: 0.5 } }}
        className={`flex w-fit mx-auto ${
          selectedIllustration === null ? "gap-2" : ""
        }`}
      >
        {illustrations.map((illustration, index) => (
          <div key={index} className="relative">
            <AnimatePresence>
              {index === 0 && selectedIllustration !== 0 && showClickBtn && (
                <div className="absolute h-fit w-fit  text-sm top-0  mt-[-3.5em] ml-[-0.5em] rounded-lg text-black">
                  <motion.div
                    animate={{
                      translateY: [0, -10, 0],
                      transition: {
                        repeat: 2,
                        repeatType: "reverse",
                        duration: 1,
                        ease: "easeInOut",
                      },
                    }}
                    className="relative clickme-btn border-2 border-yellow-400 rounded-lg bg-white"
                  >
                    <p className="whitespace-nowrap  p-[2px] px-1">click me</p>
                    <div className="border-b-2 border-r-2 border-yellow-400 rounded-br-[1px] bg-white absolute  bottom-[-1px] left-1/2 -translate-x-1/2 translate-y-1/2 h-3 w-3 rotate-45"></div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {selectedIllustration !== null && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="top-5 left-0 w-full fixed text-center font-semibold"
                >
                  {illustrations[Number(selectedIllustration)].title}
                </motion.div>
              )}
            </AnimatePresence>

            {(selectedIllustration === null ||
              selectedIllustration === index) && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className={getIllustrationClass(index)}
              >
                <motion.img
                  src={illustration.src}
                  alt={illustration.alt}
                  layout
                  transition={{ duration: 0.3 }}
                  onClick={() => handleIllustrationClick(index)}
                  className={`w-fit cursor-pointer ${
                    selectedIllustration === index
                      ? "h-[13rem] pb-0 p-5 mt-12"
                      : "h-[3em]"
                  }`}
                />
              </motion.div>
            )}
          </div>
        ))}
      </motion.div>

      {selectedIllustration !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1 }}
          className="px-6 text-center mt-[-2em]"
        >
          {illustrations[selectedIllustration].description}
        </motion.div>
      )}

      <div>
        {selectedIllustration === null && showText && (
          <motion.div
            key={featureIndex}
            initial={{ opacity: 0, translateY: 20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ duration: 1 }}
            className="mb-6"
          >
            <p className="text-center text-lg font-semibold">
              {features[featureIndex].point1}
            </p>
            {features[featureIndex].point2 && (
              <p className="text-center text-lg font-semibold">
                {features[featureIndex].point2}
              </p>
            )}
          </motion.div>
        )}

        <div className="flex flex-col gap-4 w-full text-md font-semibold p-6 pt-0">
          <button
            onClick={() => createNewWallet()}
            className="p-4 w-full duration-200 rounded-[2rem] bg-white text-black hover:bg-opacity-80"
          >
            {buttonTitle}
          </button>
          <button
            onClick={() => navigate("/use-existing-wallet")}
            className="p-4 rounded-[2rem] duration-200 w-full hover:bg-zinc-800 whitespace-nowrap"
          >
            I already have a Wallet
          </button>
        </div>
      </div>
    </div>
  );
};

export default Registration;
