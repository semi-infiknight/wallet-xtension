import { Navigate, Route, Routes } from "react-router-dom";

import LandingPage from "../pages/LandingPage";
import Registration from "../pages/Registration";
import Login from "../pages/Login";
import PublicLayout from "../pages/Layout/PublicLayout";
import { getItemFromStorage } from "../utils/helper";
import { STORAGE_KEYS } from "../constants/Enums";
import Password from "../pages/Password";
import UpdatePassword from "../pages/Password/UpdatePassword";
import Temp from "../pages/Registration/Temp";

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
        <Route element={<Temp />} path="/register2" />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default PublicRoutes;
