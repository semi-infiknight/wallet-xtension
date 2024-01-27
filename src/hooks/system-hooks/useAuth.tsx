import React, { useContext, useState } from "react";
import { getItemFromStorage, removeItemFromStorage } from "../../utils/helper";

const AuthContext = React.createContext({
  isLoggedIn: false,
  login: () => null,
  logout: () => null,
});

export const AuthProvider = (props: any) => {
  const user = getItemFromStorage("isLoggedIn");
  const [isLoggedIn, setIsLoggedIn] = useState(!!user);

  const login = () => setIsLoggedIn(true);
  const logout = async () => {
    await removeItemFromStorage("smartAccount");
    await removeItemFromStorage("signer");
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
