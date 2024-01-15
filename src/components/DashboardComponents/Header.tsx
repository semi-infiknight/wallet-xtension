import { useEffect, useState } from "react";
import { ChevronDown } from "react-feather";
import toast from "react-hot-toast";

import Store from "../../dapp-connection/js/components/StoreComponent";
import EthProvider from "../../dapp-connection/js/services/EthProvider";
import { useConfig } from "../../context/ConfigProvider";
import notificationIcon from "../../assets/notifications.svg";
import worldIcon from "../../assets/world.svg";
import worldConnectIcon from "../../assets/world-connect.svg";
import threeDots from "../../assets/dots-three-vertical.svg";

import { generateAddressIcon, getItemFromStorage } from "../../utils/helper";
import Chains from "../../constants/chains";
import ChainSelection from "../Modals/ChainSelection";
import AccountSelection from "../Modals/AccountSelection";
import QuickSettings from "../Modals/QuickSettings";

export default function Header() {
  // const [toggle, setToggle] = useState(false);
  const [defaultChainId] = useState<number>(80001);
  const [currentChainLogo, setCurrentChainLogo] = useState<string>("");
  const [currentCoinName, setCurrentCoinName] = useState<string>("");
  // const [isChainSelectionDrawerOpen, setIsChainSelectionDrawerOpen] =
  //   useState<boolean>(false);
  const [isChainSelectionModalOpen, setIsChainSelectionModalOpen] =
    useState<boolean>(false);
  const [isAccountSelectionModalOpen, setIsAccountSelectionModalOpen] =
    useState<boolean>(false);
  const [isQuickSettingsModalOpen, setIsQuickSettingsModalOpen] =
    useState<boolean>(false);

  const [smartWalletAddress, setSmartWalletAddress] = useState<string>("");

  const item = getItemFromStorage("smartAccount");
  const storageChainId = getItemFromStorage("network");
  const [SCW] = useState(item || null);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [chainId, setChainId] = useState(storageChainId);

  const {
    smartAccountAddress,
    init,
    // balance: { SCW: SCWBalance, EOA: EOABalance },
  } = useConfig();

  const openChainSelectionModal = () => {
    setIsChainSelectionModalOpen(true);
  };

  const closeChainSelectionModal = () => {
    setIsChainSelectionModalOpen(false);
  };

  const openAccountSelectionModal = () => {
    setIsAccountSelectionModalOpen(true);
  };

  const closeAccountSelectionModal = () => {
    setIsAccountSelectionModalOpen(false);
  };

  const openQuickSettingsModal = () => {
    setIsQuickSettingsModalOpen(true);
  };

  const closeQuickSettingsModal = () => {
    setIsQuickSettingsModalOpen(false);
  };

  // const storeData: any = Store.getState();
  const [storeData, setStoreData] = useState<any>(Store.getState());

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
        init(chainId || defaultChainId);
      }
    }

    setSmartWalletAddress(SCW || smartAccountAddress);

    initializeSmartWallet();
  }, [smartAccountAddress, smartWalletAddress]);

  // const handleNetworkSwitch = (
  //   _chainId: number,
  //   _chainUri: string,
  //   nativeAsset: string,
  // ) => {
  //   setCurrentChainLogo(_chainUri);
  //   setChainId(_chainId);
  //   setCurrentCoinName(nativeAsset);
  //   init(_chainId);
  //   setItemInStorage("network", _chainId);
  // };

  // const navigate = useNavigate();
  // const { logout } = useAuth();

  // const showNav = (key?: string) => {
  //   if (key === "/logout") {
  //     logout();
  //     setItemInStorage("isLoggedIn", false);
  //     removeItemFromStorage("smartAccount");

  //     navigate("/login");
  //   }

  //   setToggle(!toggle);
  // };

  // start mobile first plus facile

  useEffect(() => {
    const data = Store.getState();

    setStoreData(data);
  }, [storeData.connect_origin, storeData.connect_title, Store.getState()]);

  const disconnectDapp = () => {
    if (storeData?.connect_origin) {
      Store.saveState({ connect_title: false, connect_origin: false });

      EthProvider.respond(
        1,
        {
          method: "disconnect",
        },
        "disconnect",
      );
    }
  };

  return (
    <>
      <nav className="text-white fixed top-0 w-full p-2  bg-[#1f1f20] shadow-md shadow-black">
        <div className="flex justify-between items-center w-full py-2 px-1">
          {/* Network selection  */}
          <div
            className="flex align-center justify-center  cursor-pointer bg-black hover:bg-gray-950 rounded-full py-1 pl-2 pr-1 "
            onClick={() => {
              // openChainSelectionDrawer();
              openChainSelectionModal();
            }}
          >
            <img
              className="h-4 m-auto rounded-full"
              src={currentChainLogo}
              alt={`${currentCoinName} logo`}
            />
            <ChevronDown size={23} className="ml-2" />
          </div>

          {/* Account Type Selection  */}
          <div
            className=" justify-center text-base font-bold flex gap-1 items-center cursor-pointer  rounded-lg   px-2 py-3 h-8 text-gray-200  text-ellipsis overflow-hidden truncate"
            onClick={() => {
              // setOpenAccountModal(true);
              openAccountSelectionModal();
            }}
          >
            <img
              className=" w-7 rounded-full object-cover  border-2"
              src={generateAddressIcon(SCW || smartWalletAddress)}
              alt="profile icon"
            />
            Smart Wallet
            <ChevronDown size={25} />
          </div>

          {/* Notifications  & Quick Settings
           */}

          <div className="justify-end flex gap-2 items-center">
            <img
              onClick={disconnectDapp}
              className="h-5"
              src={storeData?.connect_origin ? worldConnectIcon : worldIcon}
              alt="connect dapp icon"
            />
            <img
              onClick={() => {
                toast("Coming Soon", {
                  icon: "🔥",
                });
              }}
              className="h-5"
              src={notificationIcon}
              alt="notification icon"
            />
            <img
              onClick={() => openQuickSettingsModal()}
              className="h-5"
              src={threeDots}
              alt="Additional settings"
            />
          </div>

          <>
            {/* CURRENTLY NOT IN USE FUNCTIONS AND FEATURES  */}

            {/* User & quick settings  */}
            {/* <div className=" border rounded-lg ">
                <img
                  className="h-8"
                  src={generateAddressIcon(smartAccountAddress)}
                  alt="profile icon"
                />
              </div> */}

            {/* <button
                className="flex justify-end  hover:opacity-70"
                onClick={() => showNav()}
              >
                <img className="w-6" src={menuIcon} alt="X" />
              </button>
              <ul
                className={`${
                  toggle
                    ? "fixed flex flex-col top-[61px] right-0 text-white bg-gray-700 rounded-md"
                    : " hidden"
                }  `}
              >
                {toggle &&
                  navbarData.map((link, index) => {
                    return (
                      <li
                        key={index}
                        className={`relative flex flex-row items-center h-9 focus:outline-none  border-l-4 border-transparent pr-6 ${link.cname}`}
                      >
                        <Link
                          className="inline-flex justify-center items-center ml-4"
                          to={link.href}
                          onClick={() => showNav(link.href)}
                        >
                          {link.title}
                        </Link>
                      </li>
                    );
                  })}
              </ul> */}
          </>
        </div>
      </nav>

      <ChainSelection
        isOpen={isChainSelectionModalOpen}
        onClose={closeChainSelectionModal}
      />
      <AccountSelection
        isOpen={isAccountSelectionModalOpen}
        onClose={closeAccountSelectionModal}
      />
      <QuickSettings
        isOpen={isQuickSettingsModalOpen}
        onClose={closeQuickSettingsModal}
      />
    </>
  );
}
