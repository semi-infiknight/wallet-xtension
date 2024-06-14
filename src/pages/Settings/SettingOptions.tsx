import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import Modal from "../../components/Modal";
import { useAuth } from "../../hooks/system-hooks/useAuth";
import {
  getExtensionURL,
  removeItemFromStorage,
  setItemInStorage,
} from "../../utils/helper";
import { settingOptions } from "./settingOptionsData";
import MixPanel from "../../utils/MixPanel";

import angle from "../../assets/angle-right.svg";
import twitterLogo from "../../assets/twitter-logo.svg";
import websiteLogo from "../../assets/website.svg";
import manifest from "../../manifest/manifest.json";
import * as config from "../../config/env";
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
    <div className="px-5">
      <div
        className={` ${
          settingOptions.length === 5 ? "mb-9" : "mb-32"
        } w-full mx-auto mt-2  mb-24  flex  flex-col  gap-3  `}
      >
        {settingOptions.map((options, index: number) => (
          <div
            key={index}
            onClick={() => {
              if (options.hasFunction && !options.shouldNavigate) {
                if (options.title === "Log Out") {
                  openLogOutModal();
                } else if (options.title === "Expand View") {
                  window.open(getExtensionURL(), "_black");
                }
              } else if (options.navigateTo === "" && !options.shouldNavigate) {
                toast("Coming Soon", {
                  icon: "🔥",
                });
              } else navigate(options.navigateTo);
            }}
            className={`flex text-gray-100  hover:opacity-75 cursor-pointer rounded-xl px-2 py-3 bg-secondary-bg w-full`}
          >
            <div className="w-[10%] flex justify-center items-center">
              {typeof options.logo !== "string" ? (
                <>{options.logo}</>
              ) : (
                <>
                  <img src={options.logo} alt="" />
                </>
              )}
            </div>
            <div className="w-[80%] px-2 my-auto">
              <h1 className="font-semibold text-md "> {options.title}</h1>
              <p className="text-xs pr-1 text-gray-300 ">
                {options.description}
              </p>
            </div>
            <div className=" flex justify-center item-center w-[10%] text-xl font-semibold text-gray-300">
              <img className="h-6" src={angle} alt="forward angle button" />
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-3 justify-center item-center   mb-32  ">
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
      </div>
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
