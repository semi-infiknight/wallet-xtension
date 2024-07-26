import React, { useContext, useState } from "react";
import { getItemFromStorage, removeItemFromStorage } from "../../utils/helper";
import { STORAGE_KEYS } from "../../constants/Enums";

const AuthContext = React.createContext({
  isLoggedIn: false,
  login: () => null,
  logout: () => null,
});

export const AuthProvider = (props: any) => {
  const user = getItemFromStorage(STORAGE_KEYS.IS_LOGGED_IN);
  const [isLoggedIn, setIsLoggedIn] = useState(!!user);

  const login = () => setIsLoggedIn(true);
  const logout = async () => {
    await removeItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT);
    await removeItemFromStorage(STORAGE_KEYS.SIGNER);
    setIsLoggedIn(false);
  };

  return (
    <AuthContext.Provider value={{ isLoggedIn, login, logout }} {...props} />
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
};
