import { useEffect, useState } from "react";
// import { ChevronDown } from "react-feather";

import { useConfig } from "../../context/ConfigProvider";
import worldIcon from "../../assets/world.svg";
// import threeDots from "../../assets/dots-three-vertical.svg";
import visitExplorer from "../../assets/export.svg";

import { generateAddressIcon, getItemFromStorage } from "../../utils/helper";
import Chains from "../../constants/chains";
import ChainSelection from "../Modals/ChainSelection";
import AccountSelection from "../Modals/AccountSelection";
import QuickSettings from "../Modals/QuickSettings";

export default function Header() {
  const [defaultChainId] = useState<number>(80001);
  const [currentChainLogo, setCurrentChainLogo] = useState<string>("");
  const [currentCoinName, setCurrentCoinName] = useState<string>("");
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

  const { init } = useConfig();
  const smartAccountAddress = getItemFromStorage("smartAccount");

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const openChainSelectionModal = () => {
    setIsChainSelectionModalOpen(true);
  };

  const closeChainSelectionModal = () => {
    setIsChainSelectionModalOpen(false);
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const openAccountSelectionModal = () => {
    setIsAccountSelectionModalOpen(true);
  };

  const closeAccountSelectionModal = () => {
    setIsAccountSelectionModalOpen(false);
  };

  // const openQuickSettingsModal = () => {
  //   setIsQuickSettingsModalOpen(true);
  // };

  const closeQuickSettingsModal = () => {
    setIsQuickSettingsModalOpen(false);
  };

  const explorerUrl = `${
    Chains.find((chain) => chain.chainId === chainId)?.explorerUrl || ""
  }/address/${smartAccountAddress || ""}`;

  const deviceName = getItemFromStorage("devices").filter(
    (dev: any) => dev.address === item,
  );

  let currentChainName = "";
  const getCurrentChainName = () => {
    const currentChain = Chains.find((chain) => chain.chainId === chainId);

    currentChainName = currentChain ? currentChain.name : "";
  };

  getCurrentChainName();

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

  return (
    <>
      <nav className="text-white fixed top-0 w-full p-2  bg-[#1f1f20] shadow-md shadow-black">
        <div className="flex justify-between items-center w-full px-1 py-2">
          {/* Network selection  */}
          <div
            className="group relative flex align-center justify-center bg-black hover:bg-gray-950 rounded-full p-2"
            // onClick={() => {
            // openChainSelectionDrawer();
            // openChainSelectionModal();
            // }}
          >
            <img
              className="h-4 m-auto rounded-full"
              src={currentChainLogo}
              alt={`${currentCoinName} logo`}
            />
            {/* <ChevronDown size={23} className="ml-2" /> */}
            <span className="absolute -bottom-9 left-0 scale-0 rounded bg-gray-900 border p-1 px-2 text-[13px] text-white group-hover:scale-100 whitespace-nowrap">
              {currentChainName}
            </span>
          </div>

          {/* Account Type Selection  */}
          <div
            className="  font-bold flex gap-2 items-center cursor-pointer  "
            onClick={() => {
              // setOpenAccountModal(true);
              // openAccountSelectionModal();
            }}
          >
            <img
              className=" w-6 rounded-full object-cover  border-2"
              src={generateAddressIcon(SCW || smartWalletAddress)}
              alt="profile icon"
            />
            {deviceName?.[0]?.name}
            {/* <ChevronDown size={23} /> */}
            <a href={explorerUrl} target="_blank">
              <img
                className="h-5 cursor-pointer"
                src={visitExplorer}
                alt="View on explorer"
              />
            </a>
          </div>

          {/* Notifications  & Quick Settings
           */}

          <div className="justify-end flex gap-2 items-center ">
            <img className="h-[18px]" src={worldIcon} alt="connect dapp icon" />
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
