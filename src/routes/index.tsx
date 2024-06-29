import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import PublicRoutes from "./publicRoutes";
import PrivateRoutes from "./privateRoutes";
import { useAuth } from "../hooks/system-hooks/useAuth";
import {
  getItemFromStorage,
  removeItemFromStorage,
  setItemInStorage,
  log,
} from "../utils/helper";
import { useConfig } from "../context/ConfigProvider";
import EthProvider from "../dapp-connection/js/services/EthProvider";
import { STORAGE_KEYS } from "../constants/Enums";

function AppRoutes() {
  const navigate = useNavigate();
  const { isLoggedIn, logout } = useAuth();

  const { setSigner } = useConfig();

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
    // Logout user after 24 hours of inactivity
    if (storedTime && difference > 24 * 60 * 60 * 1000) {
      setSigner(null);
      logout();
      setItemInStorage(STORAGE_KEYS.IS_LOGGED_IN, false);
      navigate("/login");
      removeItemFromStorage(STORAGE_KEYS.LAST_ACTIVE);
    } else {
      setItemInStorage(STORAGE_KEYS.LAST_ACTIVE, Date.now());
    }
  }, []);

  return isLoggedIn ? <PrivateRoutes /> : <PublicRoutes />;
}

export default AppRoutes;
