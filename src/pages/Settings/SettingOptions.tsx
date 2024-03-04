import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import toast from "react-hot-toast";

import MixPanel from "../../utils/MixPanel";
import Modal from "../../components/Modal";
import { validateBiometric } from "../../hooks/functional-hooks";
import { DeviceType } from "../../constants/Types";
import { DeviceDefault } from "../../constants/TypesDefaults";
import { useConfig } from "../../context/ConfigProvider";
import { useAuth } from "../../hooks/system-hooks/useAuth";
import {
  generateMnemonicAndEoa,
  getActiveDevice,
  getDevicesFromStorage,
  getItemFromStorage,
  log,
  removeItemFromStorage,
  setItemInStorage,
} from "../../utils/helper";
import { settingOptions } from "./settingOptionsData";

import angle from "../../assets/angle-right.svg";
import twitterLogo from "../../assets/twitter-logo.svg";
import websiteLogo from "../../assets/website.svg";
import manifest from "../../manifest.json";

const SettingOptions = () => {
  const { smartAccountAddress } = useConfig();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const biometricAuth = validateBiometric();
  const devices = getDevicesFromStorage();
  const item = getItemFromStorage("smartAccount");
  const [SCW] = useState(item || null);

  const [exportedMnemonic, setExportedMnemonic] = useState<string>("");
  const [activeDevice, setActiveDevice] = useState<DeviceType>(DeviceDefault);
  const [isLogOutModalOpen, setIsLogOutModalOpen] = useState<boolean>(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);

  useEffect(() => {
    const device = getActiveDevice(devices, SCW || smartAccountAddress);

    setActiveDevice(device);
  }, [SCW, smartAccountAddress]);

  const openLogOutModal = () => {
    setIsLogOutModalOpen(true);
  };

  const closeLogOutModal = () => {
    setIsLogOutModalOpen(false);
  };

  const openExportModal = async () => {
    try {
      MixPanel.track(`Exporting Mnemonic`);
      const isValid = await biometricAuth(activeDevice.id);

      if (!isValid) {
        toast.error("Authentication Failed");
      }

      const { mnemonic } = generateMnemonicAndEoa(activeDevice);

      setExportedMnemonic(mnemonic);
      setIsExportModalOpen(true);
    } catch (e) {
      toast.error("Can't export mnemonic, try again later.");
    }
  };

  const closeExportModal = () => {
    setExportedMnemonic("");
    setIsExportModalOpen(false);
  };

  const logOut = async () => {
    logout();
    setItemInStorage("isLoggedIn", false);
    await removeItemFromStorage("smartAccount");
    navigate("/login");
  };

  return (
    <div className="px-5">
      <div
        className={` ${
          settingOptions.length === 4 ? "mb-9" : "mb-32"
        } max-w-[335px] mx-auto flex flex-col mt-2 gap-3  mb-24   `}
      >
        {settingOptions.map((options, index: number) => (
          <div key={index} className="bg-secondary-bg px-4 rounded-2xl ">
            <div
              onClick={() => {
                if (options.hasFunction && !options.shouldNavigate) {
                  if (options.title === "Log Out") {
                    openLogOutModal();
                  } else if (options.title === "Export Mnemonic") {
                    openExportModal();
                  }
                } else if (
                  options.navigateTo === "" &&
                  !options.shouldNavigate
                ) {
                  toast("Coming Soon", {
                    icon: "🔥",
                  });
                } else navigate(options.navigateTo);
              }}
              className={`flex text-gray-100 py-4 hover:opacity-75 cursor-pointer`}
            >
              <div className="w-[10%] flex justify-center items-center">
                <img
                  className="h-7 mx-auto  opacity-90"
                  src={options.logo}
                  alt={`${options.title} icon`}
                />
              </div>
              <div className="w-[80%] px-2 my-auto">
                <h1 className="font-semibold text-[15px]"> {options.title}</h1>
                <p className="text-xs pr-1 text-gray-300 ">
                  {options.description}
                </p>
              </div>
              <div className=" flex justify-center item-center w-[10%] text-xl font-semibold text-gray-300">
                <img className="h-6" src={angle} alt="forward angle button" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 justify-center item-center   mb-32  ">
        <div className="flex gap-10 justify-center items-center">
          <a href="https://getwalletx.com/" target="_blank" rel="noreferrer">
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
      <Modal
        isOpen={isExportModalOpen}
        onCancel={closeExportModal}
        message={exportedMnemonic}
        type="mnemonic"
        actionBtnName=""
        onRemove={() => {
          log("Export Modal");
        }}
      />
    </div>
  );
};

export default SettingOptions;
