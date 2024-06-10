import { Navigate, Route, Routes } from "react-router-dom";

import LandingPage from "../pages/LandingPage";
// import Registration from "../pages/Registration";
// import Login from "../pages/Login";
import PublicLayout from "../pages/Layout/PublicLayout";
import { getItemFromStorage } from "../utils/helper";
import { STORAGE_KEYS } from "../constants/Enums";
import Password from "../pages/Password";
import UpdatePassword from "../pages/Password/UpdatePassword";
import Registration from "../pages/OnboardingAndAuthentication/Landing/Registration";
import WelcomePage from "../pages/OnboardingAndAuthentication/Landing/WelcomePage";
import UseExistingWallet from "../pages/OnboardingAndAuthentication/UseExistingWallet";
import ImportWallet from "../pages/OnboardingAndAuthentication/ImportWallet/ImportWallet";
import LockScreen from "../pages/OnboardingAndAuthentication/LockScreen";
import ForgotPassword from "../pages/OnboardingAndAuthentication/LockScreen/ForgotPassword";
import SignOut from "../pages/OnboardingAndAuthentication/SignOut";
import Login from "../pages/OnboardingAndAuthentication/Login";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const devices = getItemFromStorage(STORAGE_KEYS.DEVICES);

function PublicRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route
          element={!devices || !devices.length ? <LandingPage /> : <Login />}
          // element={<LandingPage />}
          path="/"
        />
        <Route element={<Login />} path="/login" />
        <Route element={<LandingPage />} path="/landing" />
        <Route element={<Registration />} path="/register" />
        <Route element={<Password />} path="/password" />
        <Route element={<UpdatePassword />} path="/update-password" />
        <Route element={<WelcomePage />} path="/welcome" />
        <Route element={<UseExistingWallet />} path="/use-existing-wallet" />
        <Route element={<ImportWallet />} path="/import-wallet" />
        <Route element={<LockScreen />} path="/lock-screen" />
        <Route element={<ForgotPassword />} path="/forgot-password" />
        <Route element={<SignOut />} path="/sign-out" />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default PublicRoutes;
