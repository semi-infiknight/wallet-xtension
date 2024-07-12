import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { ShieldOff } from "react-feather";
import { useRecoilState } from "recoil";
import { motion } from "framer-motion";

import { supportedChainsState } from "../../state/SupportedChainsState";

import { useConfig } from "../../context/ConfigProvider";
import worldIcon from "../../assets/world.svg";
import worldConnectIcon from "../../assets/world-connect.svg";
import copy from "../../assets/copy-blue.svg";
import send from "../../assets/diagonal-right-up-arrow.svg";
import dashboard from "../../assets/dashboard.svg";
import angleDown from "../../assets/angle-down.svg";
import {
  generateAddressIcon,
  getActiveUserDevice,
  // getDevelopModeData,
  getDevicesFromStorage,
  getItemFromStorage,
  getNetworkErrorMessage,
  // getTime,
  getUserSettingsData,
  isAddressSame,
  log,
  setChains,
  setItemInStorage,
  copyToClipboard,
  // getAccentColor,
  // setUserSettingsData,
} from "../../utils/helper";
import { getChains } from "../../utils/api";
import {
  // AccountType,
  // DeviceType,
  SupportedChainType,
  UserSettingsType,
} from "../../constants/Types";
import ChainSelection from "../Modals/ChainSelection";
import AccountSelection from "../Modals/AccountSelection";
import * as Config from "../../config/env";

import Store from "../../dapp-connection/js/components/StoreComponent";
import EthProvider from "../../dapp-connection/js/services/EthProvider";
import {
  STORAGE_KEYS,
  ERROR_EVENTS,
  CUSTOM_EVENTS,
  DAPP_INTERACTION_METHODS,
  // WALLET_TYPE,
  // DEVICE_AUTH_TYPE,
  // TIME,
} from "../../constants/Enums";
import BackUpWallet from "../Modals/BackUpWallet";
import SecureYourWallet from "../Modals/SecureYourWallet";
import { useAuth } from "../../hooks/system-hooks/useAuth";
import { UserSettingsDefault } from "../../constants/TypesDefaults";

export default function Header({ scrollPosition }: any) {
  const { logout } = useAuth();
  const [storeData, setStoreData] = useState<any>(Store.getState());
  const [Chains, setSupportedChains] = useRecoilState(supportedChainsState);
  const [defaultChainId] = useState<number>(Config.DEFAULT_NETWORK.CHAIN_ID);
  const [currentChainLogo, setCurrentChainLogo] = useState<string>("");
  const [currentCoinName, setCurrentCoinName] = useState<string>("");
  const [isChainSelectionModalOpen, setIsChainSelectionModalOpen] =
    useState<boolean>(false);
  const [isAccountSelectionModalOpen, setIsAccountSelectionModalOpen] =
    useState<boolean>(false);
  const [isBackUpWalletModalOpen, setIsBackUpWalletModalOpen] =
    useState<boolean>(false);
  const [isSecureYourWalletModalOpen, setIsSecureYourWalletModalOpen] =
    useState<boolean>(false);
  const [isWalletSecured, setIsWalletSecured] = useState<boolean>(false);

  const [smartWalletAddress, setSmartWalletAddress] = useState<string>("");

  const [activeDevice, setActiveDevice] =
    useState<UserSettingsType>(UserSettingsDefault);
  const item = getItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT);
  const storageChainId = getItemFromStorage(STORAGE_KEYS.NETWORK);
  const [SCW] = useState(item || null);
  const [currentChainName, setCurrentChainName] = useState(storageChainId);

  const { init, EOA } = useConfig();
  const smartAccountAddress = getItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT);

  // const accentColor = getAccentColor(storageChainId);
  const navigate = useNavigate();

  useEffect(() => {
    const deviceInStorage = getDevicesFromStorage();

    if (deviceInStorage && deviceInStorage.length) {
      logout();
    }
  }, []);

  const handleAccountChange = (data: any) => {
    const tempData: any = Store.getTempState();

    if (!Object.keys(tempData).length)
      EthProvider.extensionResponseForChangeAddress({
        method: DAPP_INTERACTION_METHODS.CHANGE_ADDRESS,
        newAddress: data?.detail?.newAddress || smartAccountAddress || SCW,
      });
  };

  const handleError = async () => {
    const errorChainId = getItemFromStorage(STORAGE_KEYS.NETWORK);
    const newChain =
      getItemFromStorage(STORAGE_KEYS.OLD_NETWORK) ||
      Config.DEFAULT_NETWORK.CHAIN_ID;

    await setItemInStorage(STORAGE_KEYS.NETWORK, newChain);
    init(newChain);

    if (newChain !== errorChainId)
      toast.error(getNetworkErrorMessage(errorChainId, newChain));
  };

  useEffect(() => {
    window.addEventListener(ERROR_EVENTS.SMART_WALLET_ERROR, handleError);
    window.addEventListener(CUSTOM_EVENTS.ACCOUNT_CHANGE, handleAccountChange);
    return () => {
      window.removeEventListener(ERROR_EVENTS.SMART_WALLET_ERROR, handleError);
      window.removeEventListener(
        CUSTOM_EVENTS.ACCOUNT_CHANGE,
        handleAccountChange,
      );
    };
  });

  const openChainSelectionModal = () => {
    setIsChainSelectionModalOpen(true);
  };

  const closeChainSelectionModal = () => {
    setIsChainSelectionModalOpen(false);
  };

  const showBackUpWalletModal = () => {
    setIsBackUpWalletModalOpen(!isBackUpWalletModalOpen);
  };

  const showSecureYourWalletModal = () => {
    setIsSecureYourWalletModalOpen(!isSecureYourWalletModalOpen);
  };

  const closeAccountSelectionModal = (addressChanged?: boolean) => {
    if (addressChanged) {
      handleAccountChange({ detail: SCW || smartAccountAddress });
    }

    setIsAccountSelectionModalOpen(false);
  };

  const openAccountSelectionModal = () => {
    setIsAccountSelectionModalOpen(true);
  };

  async function setUserDevices() {
    setActiveDevice(await getActiveUserDevice(EOA));
  }

  useEffect(() => {
    setUserDevices();
  }, [EOA]);

  const getCurrentChainName = () => {
    const currentChain = Chains.find(
      (chain) => chain.chainId === storageChainId,
    );

    if (currentChain && currentChain.name) {
      setCurrentChainName(currentChain.name);
    } else {
      setCurrentChainName("");
    }
  };

  useEffect(() => {
    getCurrentChainName();
  }, [storageChainId]);

  useEffect(() => {
    async function getSupportedChains() {
      const chainsData: [SupportedChainType] = await getChains();

      setSupportedChains(chainsData);
      await setChains(chainsData);
    }
    getSupportedChains();
  }, [Chains.length]);

  useEffect(() => {
    if (storageChainId) {
      const currentChain = Chains.filter((ch) => ch.chainId === storageChainId);

      setCurrentChainLogo(currentChain?.[0]?.chainUri);
      setCurrentCoinName(currentChain?.[0]?.nativeAsset);
    } else {
      setCurrentChainLogo(Chains[0]?.chainUri);
      setCurrentCoinName(Chains?.[0]?.nativeAsset);
    }
  }, [storageChainId]);

  useEffect(() => {
    async function initializeSmartWallet() {
      if (!smartAccountAddress) {
        init(storageChainId || defaultChainId);
      }
    }

    setSmartWalletAddress(SCW || smartAccountAddress);

    initializeSmartWallet();
  }, [smartAccountAddress, smartWalletAddress]);

  const disconnectDapp = () => {
    if (storeData?.connect_origin) {
      Store.saveState({ connect_title: false, connect_origin: false });

      EthProvider.respond(
        1,
        {
          method: DAPP_INTERACTION_METHODS.DISCONNECT,
          params: [SCW || smartAccountAddress],
        },
        DAPP_INTERACTION_METHODS.DISCONNECT,
      );
    }
  };

  useEffect(() => {
    const data = Store.getState();

    setStoreData(data);
  }, [
    Store.getState().connect_origin,
    Store.getState().connect_title,
    storeData.connect_origin,
    storeData.connect_title,
  ]);

  useEffect(() => {
    const fetchUserSettings = async () => {
      try {
        const usersSettings: UserSettingsType[] = await getUserSettingsData();

        if (!usersSettings || usersSettings.length === 0) {
          logout();
          return;
        }

        const userIndex = usersSettings.findIndex((user: UserSettingsType) =>
          isAddressSame(user.address || "", EOA || ""),
        );

        if (userIndex !== -1) {
          const { recoveryPhrase, security } =
            usersSettings[userIndex].settings;

          if (!recoveryPhrase.seedPhraseBackedUp) {
            setIsBackUpWalletModalOpen(true);
          }

          if (!security.password && !security.biometrics) {
            setIsWalletSecured(false);
          } else {
            setIsWalletSecured(true);
          }
        } else {
          log("User not found in local storage");
        }
      } catch (error) {
        log("Error fetching user settings:", error);
      }
    };

    fetchUserSettings();
  }, [EOA, item, SCW, smartAccountAddress, smartWalletAddress]);

  const interpolate = (start: number, end: number, speed = 1) => {
    const clampedScrollPosition = Math.min(Math.max(scrollPosition, 0), 200);
    const adjustedScrollPosition = clampedScrollPosition * speed;
    const clampedAdjustedScrollPosition = Math.min(adjustedScrollPosition, 200);
    const ratio = clampedAdjustedScrollPosition / 200;

    return start + (end - start) * ratio;
  };

  return (
    <>
      <nav className="flex flex-col items-center justify-between py-3 text-white rounded-b-xl w-full h-64 bg-secondary-bg shadow-md shadow-black select-none ">
        <div
          className="absolute top-0 mx-2 w-[100%]  h-14 bg-secondary-bg z-20 rounded-b-xl"
          style={{
            opacity: `${interpolate(0, 1, 2)}`,
          }}
        ></div>
        <motion.div className="absolute top-0 left-0 flex items-center w-full h-fit px-4 pt-3 z-20">
          <div
            className="group flex align-center justify-center bg-black rounded-full p-2 hover:bg-card-bg2 self-start cursor-pointer"
            onClick={() => {
              openChainSelectionModal();
            }}
          >
            <img
              className="h-5 rounded-full"
              src={currentChainLogo || worldIcon}
              alt={`${currentCoinName} logo`}
            />
            <span className="flex flex-col justify-center items-center absolute bottom-[69px] left-5 scale-0 rounded bg-black shadow-xl p-1 px-2 text-sm text-white group-hover:scale-100 whitespace-nowrap">
              {currentChainName}
              <span className="text-xs">(click to change)</span>
            </span>
          </div>

          <div
            className="mx-auto w-60 h-fit font-bold flex flex-col gap-3 borders items-center z-20"
            style={{
              paddingTop: `${interpolate(3, 0.5)}rem`,
            }}
            onClick={openAccountSelectionModal}
          >
            <motion.img
              style={{
                height: "70px",
                scale: interpolate(1, 0, 2.5),
                y: `${interpolate(0, -55)}px`,
              }}
              className="rounded-full object-cover  border-2 cursor-pointer"
              src={generateAddressIcon(SCW || smartWalletAddress)}
              alt="profile icon"
            />
            <motion.p
              style={{
                y: `${interpolate(0, -85)}px`,
                x: `${interpolate(-3, 0)}px`,
              }}
              className="text-center w-fit max-w-[200px] truncate cursor-pointer flex items-center"
            >
              <img
                src={generateAddressIcon(SCW || smartWalletAddress)}
                className="h-5 rounded-full border-2 mr-2"
                style={{
                  scale: `${interpolate(0.8, 1)}`,
                  opacity: `${interpolate(0, 1)}`,
                }}
              />
              {activeDevice?.walletName}
              <img src={angleDown} alt="dropdown" className="h-6 ml-1" />
            </motion.p>
          </div>

          <div className="justify-end right-3 flex gap-3 items-center self-start mt-2">
            {!isWalletSecured && (
              <ShieldOff
                onClick={showSecureYourWalletModal}
                size={20}
                color="red"
                className="animate-pulse cursor-pointer"
              />
            )}
            <img
              onClick={disconnectDapp}
              className="h-[18px] cursor-pointer"
              src={storeData?.connect_origin ? worldConnectIcon : worldIcon}
              alt="connect dapp icon"
            />
          </div>
        </motion.div>

        <div className="pr-3">Account 1</div>
        <div className="sticky float-start top-3 h-32 w-full bg-secondary-bg z-10"></div>
        <div className="flex justify-center items-center gap-5 mb-4">
          <img
            onClick={() =>
              copyToClipboard(
                SCW || smartAccountAddress,
                "Address copied successfully",
              )
            }
            className="h-8 cursor-pointer scale-x-[-1] z-0"
            src={copy}
            alt="copy and paste"
          />
          <img
            src={send}
            alt="Send"
            className={`h-10 cursor-pointer rounded-full p-1 border-2`}
            onClick={() => navigate("/dashboard/transaction/add-address")}
          />
          <img
            src={send}
            alt="Receive"
            className={`h-10 cursor-pointer rounded-full p-1 rotate-180 border-2`}
            style={{ border: `2px solid white` }}
            onClick={() => navigate("/dashboard/receive")}
          />
          <img
            src={dashboard}
            alt="Dashboard"
            className={`cursor-pointer h-9`}
            onClick={() =>
              window.open(`${Config.USER_DASHBOARD_URL}`, "_blank")
            }
          />
        </div>
      </nav>
      {isChainSelectionModalOpen && (
        <ChainSelection
          isOpen={isChainSelectionModalOpen}
          onClose={closeChainSelectionModal}
        />
      )}
      {isAccountSelectionModalOpen && (
        <AccountSelection
          isOpen={isAccountSelectionModalOpen}
          onClose={closeAccountSelectionModal}
        />
      )}
      {isBackUpWalletModalOpen && (
        <BackUpWallet
          showModal={isBackUpWalletModalOpen}
          toggleModal={showBackUpWalletModal}
        />
      )}
      {isSecureYourWalletModalOpen && (
        <SecureYourWallet
          showModal={isSecureYourWalletModalOpen}
          toggleModal={showSecureYourWalletModal}
        />
      )}
    </>
  );
}
