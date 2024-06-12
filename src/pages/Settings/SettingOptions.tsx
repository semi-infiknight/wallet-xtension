import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { ChevronRight } from "react-feather";

import Modal from "../../components/Modal";
import { useAuth } from "../../hooks/system-hooks/useAuth";
import { removeItemFromStorage, setItemInStorage } from "../../utils/helper";
import { settingOptions } from "./settingOptionsData";
import MixPanel from "../../utils/MixPanel";

// import twitterLogo from "../../assets/SocialIcons/twitter.svg";
// import websiteLogo from "../../assets/SocialIcons/website.svg";
// import manifest from "../../manifest/manifest.json";
// import * as config from "../../config/env";
import { STORAGE_KEYS } from "../../constants/Enums";

const SettingOptions = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [isLogOutModalOpen, setIsLogOutModalOpen] = useState<boolean>(false);

  const openLogOutModal = () => {
    setIsLogOutModalOpen(true);
  };

  const closeLogOutModal = () => {
    setIsLogOutModalOpen(false);
  };

  const logOut = async () => {
    logout();

    setItemInStorage(STORAGE_KEYS.IS_LOGGED_IN, false);
    await removeItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT);
    navigate("/login");

    MixPanel.reset();
  };

  return (
    <div className="relative  max-h-[525px]  overflow-y-scroll">
      <div className=" w-full mx-auto mt-2  flex  flex-col  ">
        {settingOptions.map((options, index: number) => (
          <div
            key={index}
            onClick={() => {
              if (options.navigateTo === "" && !options.shouldNavigate) {
                toast("Coming Soon", {
                  icon: "🔥",
                });
              } else navigate(options.navigateTo);
            }}
            className={`flex justify-between gap-1 text-gray-100  hover:bg-card-bg  cursor-pointer rounded-lg px-2 py-3  w-full`}
          >
            <div className="w-[7%] flex justify-center items-center ml-1">
              {typeof options.logo !== "string" ? (
                <>{options.logo}</>
              ) : (
                <>
                  <img src={options.logo} alt="" />
                </>
              )}
            </div>
            <div className="w-[80%] px-2 my-auto">
              <h1 className="font-medium text-md "> {options.title}</h1>
              <p className="text-xs pr-1 text-gray-300 ">
                {options.description}
              </p>
            </div>
            <div className=" flex justify-end items-center w-[13%] text-xl font-semibold text-gray-300">
              <ChevronRight />
            </div>
          </div>
        ))}
        <button
          onClick={() => openLogOutModal()}
          className="p-4 w-full duration-200 rounded-[2rem] bg-card-bg hover:bg-card-bg2 text-white hover:bg-opacity-90 mt-5 mb-20 tracking-wide hover:text-gray-200 "
        >
          Lock wallet
        </button>
      </div>
      {/* <div className="flex flex-col gap-3 justify-center item-center    ">
        <div className="flex gap-10 justify-center items-center">
          <a href={`${config.BASE_URL}`} target="_blank" rel="noreferrer">
            <img className="h-6 mr-1" src={websiteLogo} alt="twitter logo" />
          </a>
          <a
            href="https://twitter.com/getWalletX"
            target="_blank"
            rel="noreferrer"
          >
            <img className="h-4" src={twitterLogo} alt="twitter logo" />
          </a>
        </div>

        <span className="text-gray-400 text-xs text-center">
          Version {manifest.version}
        </span>
      </div> */}
      <Modal
        isOpen={isLogOutModalOpen}
        onCancel={closeLogOutModal}
        message="Do you want to logout"
        actionBtnName="Log Out"
        onRemove={() => logOut()}
      />
    </div>
  );
};

export default SettingOptions;
