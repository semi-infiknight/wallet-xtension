import { useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import LandingPage from "../pages/LandingPage";
// import Registration from "../pages/Registration";
// import Login from "../pages/Login";
import Registration from "../pages/OnboardingAndAuthentication/Landing/Registration";
import Login from "../pages/OnboardingAndAuthentication/Login";
import PublicLayout from "../pages/Layout/PublicLayout";
import { getItemFromStorage, getUserSettingsData, log } from "../utils/helper";
import { STORAGE_KEYS } from "../constants/Enums";
import UseExistingWallet from "../pages/OnboardingAndAuthentication/UseExistingWallet";
import ImportWallet from "../pages/OnboardingAndAuthentication/ImportWallet/ImportWallet";
import ForgotPassword from "../pages/OnboardingAndAuthentication/Login/ForgotPassword";
import SignOut from "../pages/OnboardingAndAuthentication/SignOut";
import CreateSmartWallet from "../components/CreateSmartWallet";
import { UserSettingsType } from "../constants/Types";

// eslint-disable-next-line @typescript-eslint/no-unused-vars

// take the length of the userSetting Devices.

function PublicRoutes() {
  const devices = getItemFromStorage(STORAGE_KEYS.DEVICES);
  const [existingUserSettings, setExistingUserSettings] = useState<
    UserSettingsType[]
  >([]);
  const fetchAutoLockTime = async () => {
    try {
      const usersSettings: UserSettingsType[] = await getUserSettingsData();

      setExistingUserSettings(usersSettings);
    } catch (error) {
      log("Error fetching auto-lock time:", error);
    }
  };

  fetchAutoLockTime();

  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route
          element={
            !devices ||
            !devices.length ||
            !existingUserSettings ||
            !existingUserSettings.length ? (
              <LandingPage />
            ) : (
              <Login />
            )
          }
          // element={<LandingPage />}
          path="/"
        />
        <Route element={<Login />} path="/login" />
        <Route element={<LandingPage />} path="/landing" />
        <Route element={<Registration />} path="/register" />
        <Route element={<UseExistingWallet />} path="/use-existing-wallet" />
        <Route element={<ImportWallet />} path="/import-wallet" />
        <Route
          path="/import-wallet/create-smart-wallet"
          element={<CreateSmartWallet />}
        />
        <Route element={<ForgotPassword />} path="/forgot-password" />
        <Route element={<SignOut />} path="/sign-out" />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default PublicRoutes;
