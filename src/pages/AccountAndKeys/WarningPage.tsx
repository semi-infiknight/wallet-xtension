import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import {
  AlertTriangle,
  Aperture,
  EyeOff,
  FileText,
  Unlock,
} from "react-feather";
import localforage from "localforage";

import {
  generateMnemonicAndEoa,
  getActiveDevice,
  getDevicesFromStorage,
  log,
} from "../../utils/helper";
import PageTitle from "../../components/PageTitle";
import {
  DEVICE_AUTH_TYPE,
  PAGE_TITLE_BUTTON_TYPE,
} from "../../constants/Enums";
import { Button } from "../../components/ui/button";
import { validateBiometric } from "../../hooks/functional-hooks";
import { DeviceType, UserSettingsType } from "../../constants/Types";
import { DeviceDefault } from "../../constants/TypesDefaults";
import { useConfig } from "../../context/ConfigProvider";
import VerifyPassword from "../../../src/components/Modals/VerifyPassword";
import PageTransitionWrapper from "../../../src/components/PageTransitionWrapper";

const WarningPage = () => {
  const [activeDevice, setActiveDevice] = useState<DeviceType>(DeviceDefault);
  const [walletAuthType, setWalletAuthType] = useState<DEVICE_AUTH_TYPE>(
    DEVICE_AUTH_TYPE.PASSWORD,
  );
  const [isVerifyPassModalOpen, setIsVerifyPassModalOpen] =
    useState<boolean>(false);
  const { SCW, smartAccountAddress, EOA } = useConfig();
  const devices = getDevicesFromStorage();
  const navigate = useNavigate();
  const biometricAuth = validateBiometric();

  const location = useLocation();
  const fromRoute = location.state?.from;

  const openVerifyPasswordModal = () => {
    setIsVerifyPassModalOpen(true);
  };

  const generateMnemonicAndNavigate = () => {
    const { mnemonic } = generateMnemonicAndEoa(activeDevice);

    navigate("/settings/recoveryphrase-page", { state: mnemonic });
  };

  const closeVerifyPasswordModal = (_isPassValid: boolean | null) => {
    setIsVerifyPassModalOpen(false);
    if (_isPassValid === true) {
      generateMnemonicAndNavigate();
    } else if (_isPassValid === false) {
      toast.error("Authentication Failed", { id: "auth-failed" });
    }
  };

  const verifyAndNavigate = async () => {
    try {
      let isValid = false;

      if (walletAuthType === DEVICE_AUTH_TYPE.BOTH) {
        isValid = await biometricAuth(activeDevice.id);
      } else if (walletAuthType === DEVICE_AUTH_TYPE.PASSKEY) {
        isValid = await biometricAuth(activeDevice.id);
      } else if (walletAuthType === DEVICE_AUTH_TYPE.PASSWORD) {
        openVerifyPasswordModal();
        return;
      } else if (walletAuthType === DEVICE_AUTH_TYPE.NONE) {
        isValid = true;
      }

      if (!isValid) {
        toast.error("Authentication Failed", { id: "auth-failed" });
      } else {
        generateMnemonicAndNavigate();
      }
    } catch (e) {
      toast.error("Can't export mnemonic, try again later.");
    }
  };

  useEffect(() => {
    const device = getActiveDevice(devices, SCW || smartAccountAddress);

    setActiveDevice(device);
  }, [SCW, smartAccountAddress]);

  useEffect(() => {
    const fetchUserSettings = async () => {
      try {
        const usersSettings: UserSettingsType[] =
          (await localforage.getItem<UserSettingsType[]>("usersSettings")) ||
          [];
        const userIndex = usersSettings.findIndex(
          (user: UserSettingsType) => user.address === EOA,
        );

        if (userIndex !== -1) {
          const { authenticationType } =
            usersSettings[userIndex].settings.security;

          setWalletAuthType(authenticationType);
        } else {
          log("User not found in local storage");
        }
      } catch (error) {
        log("Error fetching user settings:", error);
      }
    };

    fetchUserSettings();
  }, []);

  return (
    <PageTransitionWrapper>
      <PageTitle
        leftButtonIcon={PAGE_TITLE_BUTTON_TYPE.ARROW_LEFT}
        leftDestinationRoute={!fromRoute ? "/dashboard/settings" : "/"}
        title=""
        rightButtonIcon={PAGE_TITLE_BUTTON_TYPE.NONE}
        backRouteState={!fromRoute}
      />

      <div className="flex flex-col h-full items-center gap-5 py-4">
        <div className="flex flex-col gap-3 justify-center items-center">
          <div className="w-fit bg-red-500 rounded-full p-4">
            <AlertTriangle size={25} />
          </div>
          <p>Before you proceed</p>
        </div>

        <div className="w-full flex flex-col gap-4 mt-5 px-4">
          <div className="flex gap-5 justify-center items-center">
            <AlertTriangle size={25} className="text-red-500" />
            <p className="text-sm w-[90%]">
              Never Share your Secret Recovery Phrase or enter it into any apps.
            </p>
          </div>
          <div className="flex gap-5 justify-center items-center">
            <EyeOff size={22} className="text-purple-400" />
            <p className="text-sm w-[90%]">
              Make sure nobody can view your screen when viewing your Secret
              Recovery Phrase.
            </p>
          </div>
          <div className="flex gap-5 justify-center items-center">
            <Unlock size={25} className="text-yellow-300" />
            <p className="text-sm w-[90%]">
              Anyone with your Secret Recovery Phrase can access your entire
              wallet.
            </p>
          </div>
          <div className="flex gap-5 justify-center items-center">
            <Aperture size={25} className="text-blue-500" />
            <p className="text-sm w-[90%]">
              WalletX team will never ask you for your Secret Recovery Phrase.
            </p>
          </div>
        </div>
      </div>

      <Button
        variant={"tsxButton"}
        className="flex gap-2 bottom-4 absolute left-1/2 translate-x-[-50%]"
        size={"tsx"}
        onClick={() => verifyAndNavigate()}
      >
        <FileText />
        <span>Show Recovery Phrase</span>
      </Button>
      <VerifyPassword
        isModalOpen={isVerifyPassModalOpen}
        onClose={closeVerifyPasswordModal}
      />
    </PageTransitionWrapper>
  );
};

export default WarningPage;
