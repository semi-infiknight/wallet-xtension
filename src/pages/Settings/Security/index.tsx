import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import localforage from "localforage";
import { ChevronRight } from "react-feather";
import PageTitle from "../../../../src/components/PageTitle";
import {
  DEVICE_AUTH_TYPE,
  PAGE_TITLE_BUTTON_TYPE,
} from "../../../../src/constants/Enums";
import { UserSettingsType } from "../../../../src/constants/Types";
import { useConfig } from "../../../context/ConfigProvider";
import { log } from "../../../../src/utils/helper";
import ToggleSwitch from "../../../../src/components/ToggleSwitch";
import AddPasswordAndPasskeys from "../../../../src/components/Modals/AddPasswordAndPasskeys";
import DisableModal from "../../../../src/components/Modal";

const Security = () => {
  const [isPasswordEnabled, setIsPasswordEnabled] = useState<boolean>(false);
  const [isPasskeysEnabled, setIsPasskeysEnabled] = useState<boolean>(false);
  const [autoLockTimer, setAutoLockTimer] = useState<string>("");
  const [isPasswordAndPasskeysModalOpen, setIsPasswordAndPasskeysModalOpen] =
    useState<boolean>(false);
  const [
    isDisablePasswordAndPasskeysModalOpen,
    setIsDisablePasswordAndPasskeysModalOpen,
  ] = useState<boolean>(false);

  const [modalType, setModalType] = useState<DEVICE_AUTH_TYPE>(
    DEVICE_AUTH_TYPE.NONE,
  );

  const { EOA } = useConfig();

  const togglePassword = async () => {
    if (isPasswordEnabled) {
      setModalType(DEVICE_AUTH_TYPE.PASSWORD);
      setIsDisablePasswordAndPasskeysModalOpen(true);
    } else {
      setModalType(DEVICE_AUTH_TYPE.PASSWORD);
      setIsPasswordAndPasskeysModalOpen(true);
    }
  };

  const togglePasskeys = async () => {
    if (isPasskeysEnabled) {
      setModalType(DEVICE_AUTH_TYPE.PASSKEY);
      setIsDisablePasswordAndPasskeysModalOpen(true);
    } else {
      setModalType(DEVICE_AUTH_TYPE.PASSKEY);

      setIsPasswordAndPasskeysModalOpen(true);
    }
  };

  const closePasswordAndPasskeysModal = () => {
    setIsPasswordAndPasskeysModalOpen(false);
    if (modalType === DEVICE_AUTH_TYPE.PASSWORD) {
      setIsPasswordEnabled(!isPasswordEnabled);
    } else if (modalType === DEVICE_AUTH_TYPE.PASSKEY) {
      setIsPasskeysEnabled(!isPasskeysEnabled);
    }
  };

  const closeDisablePasswordAndPasskeysModal = () => {
    setIsDisablePasswordAndPasskeysModalOpen(false);
    if (modalType === DEVICE_AUTH_TYPE.PASSWORD) {
      setIsPasswordEnabled(!isPasswordEnabled);
    } else if (modalType === DEVICE_AUTH_TYPE.PASSKEY) {
      setIsPasskeysEnabled(!isPasskeysEnabled);
    }
  };

  const handleDisablePasswordAndPasskeys = async () => {
    try {
      const usersSettings: UserSettingsType[] =
        (await localforage.getItem<UserSettingsType[]>("usersSettings")) || [];
      const userIndex = usersSettings.findIndex(
        (user: UserSettingsType) => user.address === EOA,
      );

      if (userIndex !== -1) {
        const currentAuthType =
          usersSettings[userIndex].settings.security.authenticationType;

        if (currentAuthType === DEVICE_AUTH_TYPE.BOTH) {
          usersSettings[userIndex].settings.security.authenticationType =
            modalType === DEVICE_AUTH_TYPE.PASSWORD
              ? DEVICE_AUTH_TYPE.PASSKEY
              : DEVICE_AUTH_TYPE.PASSWORD;
        } else {
          usersSettings[userIndex].settings.security.authenticationType =
            DEVICE_AUTH_TYPE.NONE;
        }

        await localforage.setItem("usersSettings", usersSettings);

        const updatedAuthType =
          usersSettings[userIndex].settings.security.authenticationType;

        setIsPasswordEnabled(
          updatedAuthType === DEVICE_AUTH_TYPE.PASSWORD ||
            updatedAuthType === DEVICE_AUTH_TYPE.BOTH,
        );
        setIsPasskeysEnabled(
          updatedAuthType === DEVICE_AUTH_TYPE.PASSKEY ||
            updatedAuthType === DEVICE_AUTH_TYPE.BOTH,
        );
      }

      setIsDisablePasswordAndPasskeysModalOpen(false);
    } catch (error) {
      log("Error disabling password and passkeys:", error);
    }
  };

  useEffect(() => {
    const fetchSecuritySettings = async () => {
      try {
        const usersSettings: UserSettingsType[] =
          (await localforage.getItem<UserSettingsType[]>("usersSettings")) ||
          [];
        const userIndex = usersSettings.findIndex(
          (user: UserSettingsType) => user.address === EOA,
        );

        if (userIndex !== -1) {
          const { autoLockTimerLabel, authenticationType } =
            usersSettings[userIndex].settings.security;

          setAutoLockTimer(autoLockTimerLabel);
          setIsPasswordEnabled(
            authenticationType === DEVICE_AUTH_TYPE.PASSWORD ||
              authenticationType === DEVICE_AUTH_TYPE.BOTH,
          );
          setIsPasskeysEnabled(
            authenticationType === DEVICE_AUTH_TYPE.PASSKEY ||
              authenticationType === DEVICE_AUTH_TYPE.BOTH,
          );
        } else {
          setAutoLockTimer("15 minutes");
        }
      } catch (error) {
        log("Error fetching security settings:", error);
      }
    };

    fetchSecuritySettings();
  }, [EOA, isPasskeysEnabled, isPasswordEnabled]);

  return (
    <>
      <div>
        <PageTitle
          leftButtonIcon={PAGE_TITLE_BUTTON_TYPE.ARROW_LEFT}
          leftDestinationRoute="/dashboard/settings"
          title="Security"
          rightButtonIcon={PAGE_TITLE_BUTTON_TYPE.NONE}
        />
        <div className="px-2">
          <Link
            to="/settings/security/auto-lock"
            className={`flex justify-between gap-1 text-gray-100 hover:bg-card-bg cursor-pointer rounded-lg pl-4 pr-2 py-3 w-full`}
          >
            <h1 className="font-medium text-md">Auto-lock Timer</h1>
            <div className="flex justify-center items-center">
              <p className="text-gray-300 text-xs">{autoLockTimer}</p>
              <ChevronRight />
            </div>
          </Link>
          <div
            className={`flex justify-between items-center gap-1 text-gray-100 hover:bg-card-bg cursor-pointer rounded-lg pl-4 pr-2 py-3 w-full`}
          >
            <h1 className="font-medium text-md">Password</h1>
            <ToggleSwitch
              width={35}
              value={isPasswordEnabled}
              onChange={togglePassword}
            />
          </div>

          <div
            className={`flex justify-between items-center gap-1 text-gray-100 hover:bg-card-bg cursor-pointer rounded-lg pl-4 pr-2 py-3 w-full`}
          >
            <h1 className="font-medium text-md">Passkeys</h1>
            <ToggleSwitch
              width={35}
              value={isPasskeysEnabled}
              onChange={togglePasskeys}
            />
          </div>
        </div>
      </div>
      <AddPasswordAndPasskeys
        isModalOpen={isPasswordAndPasskeysModalOpen}
        modalType={modalType}
        onClose={closePasswordAndPasskeysModal}
      />
      <DisableModal
        isOpen={isDisablePasswordAndPasskeysModalOpen}
        onCancel={closeDisablePasswordAndPasskeysModal}
        onRemove={handleDisablePasswordAndPasskeys}
        message={`Do you want to disable ${
          modalType === DEVICE_AUTH_TYPE.PASSWORD ? "Password" : "Passkeys"
        }?`}
        actionBtnName="Disable"
      />
    </>
  );
};

export default Security;
