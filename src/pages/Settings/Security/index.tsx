import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import localforage from "localforage";
import { ChevronRight } from "react-feather";
import { motion } from "framer-motion";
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
import RemoveModal from "../../../../src/components/Modal";
import VerifyPassword from "../../../../src/components/Modals/VerifyPassword";
import PageTransitonWrapper from "../../../../src/components/PageTransitionWrapper";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../../../../src/components/ui/tooltip";

import trashIcon from "../../../assets/trash.svg";
import settingIcon from "../../../assets/setting.svg";
import trashIconFilled from "../../../assets/trashFilled.svg";
import settingIconFilled from "../../../assets/settingFilled.svg";

const Security = () => {
  const [isPasswordEnabled, setIsPasswordEnabled] = useState<boolean>(false);
  const [isPasskeysEnabled, setIsPasskeysEnabled] = useState<boolean>(false);
  const [autoLockTimer, setAutoLockTimer] = useState<string>("");
  const [isPasswordAndPasskeysModalOpen, setIsPasswordAndPasskeysModalOpen] =
    useState<boolean>(false);
  const [isVerifyPasswordModalOpen, setIsVerifyPasswordModalOpen] =
    useState<boolean>(false);
  const [authenticationTypeInDB, setAuthenticationTypeInDB] = useState(
    DEVICE_AUTH_TYPE.NONE,
  );
  const [modalType, setModalType] = useState<DEVICE_AUTH_TYPE>(
    DEVICE_AUTH_TYPE.NONE,
  );

  const location = useLocation();

  const [
    isDisablePasswordAndPasskeysModalOpen,
    setIsDisablePasswordAndPasskeysModalOpen,
  ] = useState<boolean>(false);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
  const [deleteHovered, setDeleteHovered] = useState<boolean>(false);
  const [deletePasskeyHovered, setDeletePasskeyHovered] =
    useState<boolean>(false);
  const [settingHovered, setSettingHovered] = useState<boolean>(false);

  const { EOA } = useConfig();
  const navigate = useNavigate();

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
    // when the authentication type is NONE then the switch should be off
    if (authenticationTypeInDB === DEVICE_AUTH_TYPE.NONE) {
      if (modalType === DEVICE_AUTH_TYPE.PASSWORD) {
        setIsPasswordEnabled(false);
      } else if (modalType === DEVICE_AUTH_TYPE.PASSKEY) {
        setIsPasskeysEnabled(false);
      }

      return;
    }

    if (modalType === DEVICE_AUTH_TYPE.PASSWORD) {
      setIsPasswordEnabled(!isPasswordEnabled);
    } else if (modalType === DEVICE_AUTH_TYPE.PASSKEY) {
      setIsPasskeysEnabled(!isPasskeysEnabled);
    }
  };

  const closeDisablePasswordAndPasskeysModal = () => {
    setIsDisablePasswordAndPasskeysModalOpen(false);

    if (authenticationTypeInDB === DEVICE_AUTH_TYPE.NONE) {
      if (modalType === DEVICE_AUTH_TYPE.PASSWORD) {
        setIsPasswordEnabled(false);
      } else if (modalType === DEVICE_AUTH_TYPE.PASSKEY) {
        setIsPasskeysEnabled(false);
      }

      return;
    }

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

        // Update transactionSettings
        if (modalType === DEVICE_AUTH_TYPE.PASSWORD) {
          usersSettings[userIndex].settings.transactionSettings.sign =
            usersSettings[userIndex].settings.transactionSettings.sign ===
            DEVICE_AUTH_TYPE.PASSWORD
              ? DEVICE_AUTH_TYPE.NONE
              : usersSettings[userIndex].settings.transactionSettings.sign;
          usersSettings[
            userIndex
          ].settings.transactionSettings.approveTransaction =
            usersSettings[userIndex].settings.transactionSettings
              .approveTransaction === DEVICE_AUTH_TYPE.PASSWORD
              ? DEVICE_AUTH_TYPE.NONE
              : usersSettings[userIndex].settings.transactionSettings
                  .approveTransaction;
        } else if (modalType === DEVICE_AUTH_TYPE.PASSKEY) {
          usersSettings[userIndex].settings.transactionSettings.sign =
            usersSettings[userIndex].settings.transactionSettings.sign ===
            DEVICE_AUTH_TYPE.PASSKEY
              ? DEVICE_AUTH_TYPE.NONE
              : usersSettings[userIndex].settings.transactionSettings.sign;
          usersSettings[
            userIndex
          ].settings.transactionSettings.approveTransaction =
            usersSettings[userIndex].settings.transactionSettings
              .approveTransaction === DEVICE_AUTH_TYPE.PASSKEY
              ? DEVICE_AUTH_TYPE.NONE
              : usersSettings[userIndex].settings.transactionSettings
                  .approveTransaction;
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

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
  };

  const deletePasswordAndPasskey = async () => {
    try {
      const usersSettings: UserSettingsType[] =
        (await localforage.getItem<UserSettingsType[]>("usersSettings")) || [];
      const userIndex = usersSettings.findIndex(
        (user: UserSettingsType) => user.address === EOA,
      );

      if (userIndex !== -1) {
        if (modalType === DEVICE_AUTH_TYPE.PASSWORD) {
          usersSettings[userIndex].settings.security.password = null;

          if (
            usersSettings[userIndex].settings.security.authenticationType ===
            DEVICE_AUTH_TYPE.BOTH
          ) {
            usersSettings[userIndex].settings.security.authenticationType =
              DEVICE_AUTH_TYPE.PASSKEY;
          } else {
            usersSettings[userIndex].settings.security.authenticationType =
              DEVICE_AUTH_TYPE.NONE;
          }

          // Update transactionSettings
          usersSettings[userIndex].settings.transactionSettings.sign =
            usersSettings[userIndex].settings.transactionSettings.sign ===
            DEVICE_AUTH_TYPE.PASSWORD
              ? DEVICE_AUTH_TYPE.NONE
              : usersSettings[userIndex].settings.transactionSettings.sign;
          usersSettings[
            userIndex
          ].settings.transactionSettings.approveTransaction =
            usersSettings[userIndex].settings.transactionSettings
              .approveTransaction === DEVICE_AUTH_TYPE.PASSWORD
              ? DEVICE_AUTH_TYPE.NONE
              : usersSettings[userIndex].settings.transactionSettings
                  .approveTransaction;

          setIsPasswordEnabled(!isPasswordEnabled);
        } else if (modalType === DEVICE_AUTH_TYPE.PASSKEY) {
          usersSettings[userIndex].settings.security.biometrics = null;

          if (
            usersSettings[userIndex].settings.security.authenticationType ===
            DEVICE_AUTH_TYPE.BOTH
          ) {
            usersSettings[userIndex].settings.security.authenticationType =
              DEVICE_AUTH_TYPE.PASSWORD;
          } else {
            usersSettings[userIndex].settings.security.authenticationType =
              DEVICE_AUTH_TYPE.NONE;
          }

          // Update transactionSettings
          usersSettings[userIndex].settings.transactionSettings.sign =
            usersSettings[userIndex].settings.transactionSettings.sign ===
            DEVICE_AUTH_TYPE.PASSKEY
              ? DEVICE_AUTH_TYPE.NONE
              : usersSettings[userIndex].settings.transactionSettings.sign;
          usersSettings[
            userIndex
          ].settings.transactionSettings.approveTransaction =
            usersSettings[userIndex].settings.transactionSettings
              .approveTransaction === DEVICE_AUTH_TYPE.PASSKEY
              ? DEVICE_AUTH_TYPE.NONE
              : usersSettings[userIndex].settings.transactionSettings
                  .approveTransaction;

          setIsPasskeysEnabled(!isPasskeysEnabled);
        }

        await localforage.setItem("usersSettings", usersSettings);
      }

      setIsDeleteModalOpen(false);
    } catch (error) {
      log("Error deleting password and passkeys:", error);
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

          setAuthenticationTypeInDB(authenticationType);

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
  }, [
    EOA,
    isPasskeysEnabled,
    isPasswordEnabled,
    isDisablePasswordAndPasskeysModalOpen,
    isDeleteModalOpen,
    isPasswordAndPasskeysModalOpen,
    modalType,
    authenticationTypeInDB,
  ]);

  return (
    <PageTransitonWrapper back={location.state?.back}>
      <div>
        <PageTitle
          leftButtonIcon={PAGE_TITLE_BUTTON_TYPE.ARROW_LEFT}
          leftDestinationRoute="/dashboard/settings"
          backRouteState={true}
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
            <div className="max-w-[75%]">
              <h1 className="font-medium text-md">Password</h1>
              <p className="text-xs text-gray-400">
                Secure your wallet and also you can use it as an added
                authentication for your transactions.
              </p>
            </div>
            <div className=" flex flex-col gap-2 justify-between items-center">
              <ToggleSwitch
                width={40}
                value={isPasswordEnabled}
                onChange={togglePassword}
              />
              {
                // If passkeys is enabled, show the edit and delete icons
                isPasswordEnabled && (
                  <div className="  flex gap-2">
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger>
                          <motion.img
                            onHoverStart={() => setSettingHovered(true)}
                            onHoverEnd={() => setSettingHovered(false)}
                            onClick={() => {
                              setIsVerifyPasswordModalOpen(true);
                            }}
                            src={
                              settingHovered ? settingIconFilled : settingIcon
                            }
                            className="h-4"
                          />
                        </TooltipTrigger>
                        <TooltipContent className="fixed top-5 -right-10 bg-card-bg text-white border-black ">
                          <p className="whitespace-nowrap">Update Password</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                    <motion.img
                      onHoverStart={() => setDeleteHovered(true)}
                      onHoverEnd={() => setDeleteHovered(false)}
                      onClick={() => {
                        setIsDeleteModalOpen(true);
                        setModalType(DEVICE_AUTH_TYPE.PASSWORD);
                      }}
                      src={deleteHovered ? trashIconFilled : trashIcon}
                      className="h-4 w-4"
                    />
                  </div>
                )
              }
            </div>
          </div>

          <div
            className={`flex justify-between items-center gap-1 text-gray-100 hover:bg-card-bg cursor-pointer rounded-lg pl-4 pr-2 py-3 w-full`}
          >
            <div className="max-w-[75%]">
              <h1 className="font-medium text-md">Passkeys</h1>
              <p className="text-xs text-gray-400">
                Secure your wallet and also you can use it as an added
                authentication for your transactions.
              </p>
            </div>
            <div className=" flex flex-col gap-2 justify-between items-center">
              <ToggleSwitch
                width={40}
                value={isPasskeysEnabled}
                onChange={togglePasskeys}
              />
              {
                // If passkeys is enabled, show the edit and delete icons
                isPasskeysEnabled && (
                  <div className=" flex gap-2 place-self-end">
                    <motion.img
                      onHoverStart={() => setDeletePasskeyHovered(true)}
                      onHoverEnd={() => setDeletePasskeyHovered(false)}
                      onClick={() => {
                        setIsDeleteModalOpen(true);
                        setModalType(DEVICE_AUTH_TYPE.PASSKEY);
                      }}
                      src={deletePasskeyHovered ? trashIconFilled : trashIcon}
                      className="h-4 w-4"
                    />
                  </div>
                )
              }
            </div>
          </div>
        </div>
      </div>
      <AddPasswordAndPasskeys
        isModalOpen={isPasswordAndPasskeysModalOpen}
        modalType={modalType}
        onClose={closePasswordAndPasskeysModal}
        isPasswordEnabled={isPasswordEnabled}
        isPasskeysEnabled={isPasskeysEnabled}
      />
      <RemoveModal
        actionBtnName="Disable"
        isOpen={isDisablePasswordAndPasskeysModalOpen}
        onCancel={closeDisablePasswordAndPasskeysModal}
        onRemove={handleDisablePasswordAndPasskeys}
        message={`Do you want to disable ${
          modalType === DEVICE_AUTH_TYPE.PASSWORD ? "Password" : "Passkeys"
        }?`}
      />
      <RemoveModal
        actionBtnName="Delete"
        isOpen={isDeleteModalOpen}
        onCancel={() => closeDeleteModal()}
        onRemove={() => deletePasswordAndPasskey()}
        message={`Do you want to Delete ${
          modalType === DEVICE_AUTH_TYPE.PASSWORD ? "Password" : "Passkeys"
        }?`}
      />
      <VerifyPassword
        isModalOpen={isVerifyPasswordModalOpen}
        onClose={(_isPassValid: boolean | null) => {
          if (_isPassValid) {
            navigate("/settings/security/update-password");
          } else {
            setIsVerifyPasswordModalOpen(false);
          }
        }}
      />
    </PageTransitonWrapper>
  );
};

export default Security;
