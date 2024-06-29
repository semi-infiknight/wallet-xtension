import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import PublicRoutes from "./publicRoutes";
import PrivateRoutes from "./privateRoutes";
import { useAuth } from "../hooks/system-hooks/useAuth";
import {
  getItemFromStorage,
  getUserSettingsData,
  log,
  removeItemFromStorage,
  setItemInStorage,
  log,
} from "../utils/helper";
import { useConfig } from "../context/ConfigProvider";
import EthProvider from "../dapp-connection/js/services/EthProvider";
import { STORAGE_KEYS } from "../constants/Enums";
import { UserSettingsType } from "../constants/Types";

function AppRoutes() {
  const navigate = useNavigate();
  const { isLoggedIn, logout } = useAuth();
  const { setSigner, EOA } = useConfig();
  const [autoLockTime, setAutoLockTime] = useState<number | null>(null);

  const storedTime = getItemFromStorage(STORAGE_KEYS.LAST_ACTIVE);
  const difference = Date.now() - storedTime;

  const redirectApp = (path: string) => {
    navigate(path);
  };

  useEffect(() => {
    try {
      EthProvider.init(redirectApp);
    } catch (e) {
      log("Error while initializing EthProvider ", e, "error");
    }
  });

  useEffect(() => {
    const fetchAutoLockTime = async () => {
      try {
        const usersSettings: UserSettingsType[] = await getUserSettingsData();
        const userIndex = usersSettings.findIndex(
          (user: UserSettingsType) => user.address === EOA,
        );

        if (userIndex !== -1) {
          const { autoLockTimer } = usersSettings[userIndex].settings.security;

          setAutoLockTime(autoLockTimer);
        }
      } catch (error) {
        log("Error fetching auto-lock time:", error);
      }
    };

    fetchAutoLockTime();
  }, [EOA]);

  useEffect(() => {
    if (autoLockTime && storedTime && difference > autoLockTime * 60 * 1000) {
      setSigner(null);
      logout();
      setItemInStorage(STORAGE_KEYS.IS_LOGGED_IN, false);
      navigate("/login");
      removeItemFromStorage(STORAGE_KEYS.LAST_ACTIVE);
    } else {
      setItemInStorage(STORAGE_KEYS.LAST_ACTIVE, Date.now());
    }
  }, [autoLockTime, storedTime]);

  return isLoggedIn ? <PrivateRoutes /> : <PublicRoutes />;
}

export default AppRoutes;
