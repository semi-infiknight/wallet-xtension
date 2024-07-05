import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ShieldOff } from "react-feather";
import { useRecoilState } from "recoil";
import { useLocation, useNavigate } from "react-router-dom";
import { supportedChainsState } from "../../state/SupportedChainsState";

import { useConfig } from "../../context/ConfigProvider";
import worldIcon from "../../assets/world.svg";
import worldConnectIcon from "../../assets/world-connect.svg";
import {
  getDevelopModeData,
  getDevicesFromStorage,
  getItemFromStorage,
  getNetworkErrorMessage,
  getTime,
  getUserSettingsData,
  isAddressSame,
  log,
  setChains,
  setItemInStorage,
  setUserSettingsData,
} from "../../utils/helper";
import { getChains } from "../../utils/api";
import { SupportedChainType, UserSettingsType } from "../../constants/Types";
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
  WALLET_TYPE,
  DEVICE_AUTH_TYPE,
  TIME,
} from "../../constants/Enums";
import BackUpWallet from "../Modals/BackUpWallet";
import SecureYourWallet from "../Modals/SecureYourWallet";
import { useAuth } from "../../hooks/system-hooks/useAuth";
import Web3AvatarComponent from "../Web3AvatarComponent";

export default function Header() {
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

  const item = getItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT);
  const storageChainId = getItemFromStorage(STORAGE_KEYS.NETWORK);
  const [SCW] = useState(item || null);
  const [currentChainName, setCurrentChainName] = useState(storageChainId);

  const { init, EOA } = useConfig();
  const smartAccountAddress = getItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT);

  const navigate = useNavigate();

  const location = useLocation();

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

  const deviceName = getDevicesFromStorage().filter(
    (dev: any) => dev.address === item,
  );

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
        let usersSettings: UserSettingsType[] = await getUserSettingsData();

        if (
          item &&
          usersSettings.length === 0 &&
          deviceName &&
          deviceName[0]?.signer
        ) {
          const isDeveloper = await getDevelopModeData();
          const time = getTime(TIME.HOUR_24);
          const data: UserSettingsType = {
            address: deviceName[0]?.signer, // EOA
            walletType: WALLET_TYPE.GENERATED,
            walletName: deviceName[0]?.name,
            activeSmartAccountAddress: smartAccountAddress,
            settings: {
              // TODO update the accounts array and save all the smart accounts present of a perticular EOA and also generate different User Settings based on different eoa and when new eoa is change then update the user settings and delete all the things related to it in the local storage
              preferences: {
                theme: "default",
                currency: null,
              },
              accounts: [
                {
                  address: smartAccountAddress,
                  name: "Account 1",
                },
              ],
              security: {
                autoLockTimer: time.minutes,
                autoLockTimerLabel: time.time,
                authenticationType: DEVICE_AUTH_TYPE.NONE,
                password: null,
                biometrics: deviceName[0]?.id, // TODO update this line and encrypt it with the address to make it backwar compatable with the new version and also delete all the files from the local storage after making it happen.
              },
              recoveryPhrase: {
                seedPhraseBackedUp: false,
              },
              addressBook: [],
              transactionSettings: {
                connect: DEVICE_AUTH_TYPE.NONE,
                signMsg: DEVICE_AUTH_TYPE.NONE,
                approveTransaction: DEVICE_AUTH_TYPE.NONE,
              },
              developerMode: {
                showTestnet: isDeveloper,
                turnOffAds: isDeveloper,
              },
            },
          };

          setUserSettingsData([data]);
          usersSettings = [data];
        } else if (
          usersSettings.length === 0 &&
          (!item || !deviceName || deviceName[0]?.signer)
        ) {
          logout();
          return;
        }

        const userIndex = usersSettings.findIndex((user: UserSettingsType) =>
          isAddressSame(user.address || "", EOA || ""),
        );

        if (userIndex !== -1) {
          const { recoveryPhrase, security } =
            usersSettings[userIndex].settings;

          if (
            recoveryPhrase.seedPhraseBackedUp === false &&
            location?.state?.showBackUpModal === true
          ) {
            setIsBackUpWalletModalOpen(true);
          }

          if (security.password === null && security.biometrics === null) {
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
  }, [EOA, item, SCW, smartAccountAddress]);

  return (
    <>
      <nav className="text-white absolute left-0 px-2 py-1 rounded-b-xl w-full   bg-secondary-bg  shadow-md shadow-black select-none">
        <div className="flex items-center w-full px-1 py-2">
          <div
            className="group fixed flex align-center justify-center bg-black rounded-full p-2 hover:bg-card-bg2 cursor-pointer"
            onClick={() => {
              openChainSelectionModal();
            }}
          >
            <img
              className="h-5 rounded-full "
              src={currentChainLogo || worldIcon}
              alt={`${currentCoinName} logo`}
            />
            {/* <ChevronDown size={23} className="ml-2" /> */}
            <span className="flex flex-col justify-center items-center absolute -bottom-12 left-0 scale-0 rounded bg-black shadow-xl p-1 px-2 text-sm text-white group-hover:scale-100 whitespace-nowrap">
              {currentChainName}
              <span className="text-xs">(click to change)</span>
            </span>
          </div>

          <div className="mx-auto font-bold flex gap-1 items-center cursor-pointer ">
            <Web3AvatarComponent
              address={SCW || smartWalletAddress}
              className=" w-6 h-6"
            />
            <p
              className="text-center w-fit max-w-[200px] truncate"
              // onClick={openAccountSelectionModal}
              onClick={() => navigate("/dashboard/select-an-address")}
            >
              {deviceName?.[0]?.name}
            </p>
          </div>

          <div className="justify-end fixed right-3 flex gap-3 items-center ">
            {/* <button onClick={() => navigate("/dashboard/settings")}>
              <img className="h-[22px]" src={supportIcon} alt="support icon" />
            </button> */}
            {isWalletSecured === false && (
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
