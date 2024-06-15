import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { ChevronRight } from "react-feather";

import Modal from "../../components/Modal";
import { useAuth } from "../../hooks/system-hooks/useAuth";
import {
  getExtensionURL,
  removeItemFromStorage,
  setItemInStorage,
} from "../../utils/helper";
import { settingOptions } from "./settingOptionsData";
import MixPanel from "../../utils/MixPanel";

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
    <div className="relative ">
      <div className=" w-full mx-auto mt-2  flex px-4  flex-col  ">
        <div className="w-full flex flex-col max-h-[360px] overflow-y-scroll dropdown-scrollbar">
          {settingOptions.map((options, index: number) => (
            <div
              key={index}
              onClick={() => {
                if (options.hasFunction === true) {
                  window.open(getExtensionURL(), "_black");
                } else if (
                  options.navigateTo === "" &&
                  !options.shouldNavigate
                ) {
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
        </div>

        <button
          onClick={() => openLogOutModal()}
          className="p-4 w-full duration-200 rounded-[2rem] bg-red-600 bg-opacity-70 text-white hover:bg-opacity-90 mt-5 mb-20 tracking-wide hover:text-gray-200 "
        >
          Lock wallet
        </button>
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
