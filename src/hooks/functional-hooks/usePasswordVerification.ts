import { useState } from "react";
import CryptoJS from "crypto-js";
import { getUserSettingsData, log } from "../../utils/helper";
import { UserSettingsType } from "../../constants/Types";
import { useConfig } from "../../context/ConfigProvider";

export const usePasswordVerification = () => {
  const [isVerifyPassModalOpen, setIsVerifyPassModalOpen] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [showPasswordError, setShowPasswordError] = useState(false);
  const { EOA } = useConfig();

  const verifyPassword = (): Promise<boolean> =>
    new Promise((resolve) => {
      setIsVerifyPassModalOpen(true);
      setShowPasswordError(false);

      const handleVerify = async (password: string) => {
        try {
          setIsVerifying(true);
          setShowPasswordError(false);
          const usersSettings: UserSettingsType[] = await getUserSettingsData();
          const userIndex = usersSettings.findIndex(
            (user: UserSettingsType) => user.address === EOA,
          );

          if (userIndex !== -1) {
            const encryptedPassword =
              usersSettings[userIndex].settings.security.password;

            if (encryptedPassword) {
              const bytes = CryptoJS.AES.decrypt(encryptedPassword, password);
              const isValid = bytes.toString(CryptoJS.enc.Utf8) === EOA;

              if (isValid) {
                setIsVerifyPassModalOpen(false);
                resolve(true);
              } else {
                setShowPasswordError(true);
              }
            } else {
              setShowPasswordError(true);
            }
          } else {
            setShowPasswordError(true);
          }
        } catch (error) {
          log("Error verifying password:", error);
          setShowPasswordError(true);
        } finally {
          setIsVerifying(false);
        }
      };

      const handleClose = () => {
        setIsVerifyPassModalOpen(false);
        setShowPasswordError(false);
        resolve(false);
      };

      window.verifyPasswordCallback = { handleVerify, handleClose };
    });

  return {
    isVerifyPassModalOpen,
    isVerifying,
    showPasswordError,
    verifyPassword,
  };
};

export default usePasswordVerification;
