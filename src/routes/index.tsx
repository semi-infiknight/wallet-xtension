import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import PublicRoutes from "./publicRoutes";
import PrivateRoutes from "./privateRoutes";
import { useAuth } from "../hooks/system-hooks/useAuth";
import {
  getItemFromStorage,
  removeItemFromStorage,
  setItemInStorage,
} from "../utils/helper";
import { useConfig } from "../context/ConfigProvider";
import EthProvider from "../dapp-connection/js/services/EthProvider";

function AppRoutes() {
  const navigate = useNavigate();
  const { isLoggedIn, logout } = useAuth();

  const { setSigner } = useConfig();

  const storedTime = getItemFromStorage("lastActive");

  const difference = Date.now() - storedTime;

  const redirectApp = (path: string) => {
    navigate(path);
  };

  useEffect(() => {
    EthProvider.init(redirectApp);
  });

  useEffect(() => {
    // Logout user after 24 hours of inactivity
    if (storedTime && difference > 24 * 60 * 60 * 1000) {
      setSigner(null);
      logout();
      setItemInStorage("isLoggedIn", false);
      navigate("/login");
      removeItemFromStorage("lastActive");
    } else {
      setItemInStorage("lastActive", Date.now());
    }
  }, []);

  return isLoggedIn ? <PrivateRoutes /> : <PublicRoutes />;
}

export default AppRoutes;
