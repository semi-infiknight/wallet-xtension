// hooks/usePasswordVerification.ts
import { useState } from "react";
import CryptoJS from "crypto-js";
import { getUserSettingsData, log } from "../../utils/helper";
import { UserSettingsType } from "../../constants/Types";
import { useConfig } from "../../context/ConfigProvider";

export const usePasswordVerification = () => {
  const [isVerifyPassModalOpen, setIsVerifyPassModalOpen] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const { EOA } = useConfig();

  const verifyPassword = (): Promise<boolean> =>
    new Promise((resolve) => {
      setIsVerifyPassModalOpen(true);

      const handleVerify = async (password: string) => {
        try {
          setIsVerifying(true);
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

              setIsVerifyPassModalOpen(false);
              setIsVerifying(false);
              resolve(isValid);
            } else {
              log("Encrypted password is null");
              setIsVerifying(false);
              resolve(false);
            }
          } else {
            setIsVerifying(false);
            resolve(false);
          }
        } catch (error) {
          log("Error verifying password:", error);
          setIsVerifying(false);
          resolve(false);
        }
      };

      const handleClose = () => {
        setIsVerifyPassModalOpen(false);
        setIsVerifying(false);
        resolve(false);
      };

      window.verifyPasswordCallback = { handleVerify, handleClose };
    });

  return {
    isVerifyPassModalOpen,
    isVerifying,
    verifyPassword,
  };
};

export default usePasswordVerification;
