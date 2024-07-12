import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ShieldOff } from "react-feather";
import { useRecoilState } from "recoil";
import { useLocation, useNavigate } from "react-router-dom";
import { supportedChainsState } from "../../state/SupportedChainsState";

import worldIcon from "../../assets/world.svg";
import worldConnectIcon from "../../assets/world-connect.svg";
import {
  getActiveUserDevice,
  getDevicesFromStorage,
  getItemFromStorage,
  getNetworkErrorMessage,
  getUserSettingsData,
  isAddressSame,
  log,
  setItemInStorage,
} from "../../utils/helper";
import { UserSettingsType } from "../../constants/Types";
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
// import { UserSettingsDefault } from "../../constants/TypesDefaults";
import Web3AvatarComponent from "../Web3AvatarComponent";
import useWallet from "../../../src/lib/store/hooks/useWallet";

export default function Header() {
  const [storeData, setStoreData] = useState<any>(Store.getState());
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
  const [Chains] = useRecoilState(supportedChainsState);

  const [activeWallet, setActiveWallet] = useState<UserSettingsType | null>(
    null,
  );
  const storageChainId = getItemFromStorage(STORAGE_KEYS.NETWORK);
  const [currentChainName, setCurrentChainName] = useState(storageChainId);

  const { eoaAddress, init, logout } = useWallet();
  const smartAccountAddress = getItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT);
  const signerAccountAddress = getItemFromStorage(STORAGE_KEYS.SIGNER);

  const navigate = useNavigate();

  const location = useLocation();

  // TODO - Remove this useEffect after 3 versions are released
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
        newAddress: data?.detail?.newAddress || smartAccountAddress,
      });
  };

  const handleError = async () => {
    const errorChainId = getItemFromStorage(STORAGE_KEYS.NETWORK);
    const newChain =
      getItemFromStorage(STORAGE_KEYS.OLD_NETWORK) ||
      Config.DEFAULT_NETWORK.CHAIN_ID;

    await setItemInStorage(STORAGE_KEYS.NETWORK, newChain);

    init({ walletName: activeWallet?.walletName, chainId: newChain });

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
      handleAccountChange({ detail: smartAccountAddress });
    }

    setIsAccountSelectionModalOpen(false);
  };

  // const openAccountSelectionModal = () => {
  //   setIsAccountSelectionModalOpen(true);
  // };

  const setUserDevices = async () => {
    const addressToUse = eoaAddress || signerAccountAddress;

    if (!addressToUse) {
      return;
    }

    const activeWalletInUserSettings = await getActiveUserDevice(addressToUse);

    setActiveWallet(activeWalletInUserSettings);
  };

  useEffect(() => {
    setUserDevices();
  }, [eoaAddress, signerAccountAddress]);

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
        init({
          walletName: activeWallet?.walletName,
          chainId: storageChainId || defaultChainId,
        });
      }
    }

    setSmartWalletAddress(smartAccountAddress);

    initializeSmartWallet();
  }, [smartAccountAddress, smartWalletAddress]);

  const disconnectDapp = () => {
    if (storeData?.connect_origin) {
      Store.saveState({ connect_title: false, connect_origin: false });

      EthProvider.respond(
        1,
        {
          method: DAPP_INTERACTION_METHODS.DISCONNECT,
          params: [smartAccountAddress],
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
          isAddressSame(user.address || "", eoaAddress || ""),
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

          if (!security.password && !security.biometrics) {
            setIsWalletSecured(false);
          } else {
            setIsWalletSecured(true);
          }
        } else {
          log("HERE User not found in local storage");
        }
      } catch (error) {
        log("Error fetching user settings:", error);
      }
    };

    fetchUserSettings();
  }, [eoaAddress, smartAccountAddress, smartWalletAddress]);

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

          <div
            className="mx-auto font-bold flex gap-1 items-center cursor-pointer "
            onClick={() => navigate("/dashboard/select-an-address")}
          >
            <Web3AvatarComponent
              address={smartWalletAddress}
              className=" w-6 h-6"
            />
            <p
              className="text-center w-fit max-w-[200px] truncate"
              // onClick={openAccountSelectionModal}
            >
              {activeWallet?.walletName}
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
