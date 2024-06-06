import { useEffect } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import localforage from "localforage";
import Dashboard from "../pages/Dashboard";
import PrivateLayout from "../pages/Layout/PrivateLayout";
import AddAddresses from "../pages/Transaction/AddAddress";
import AddTokens from "../pages/Transaction/AddToken";
import ApproveTransaction from "../pages/Transaction/ApproveTransaction";
import Settings from "../pages/Settings";
import Bridge from "../pages/UpcomingFeatures/Bridge";
import Swap from "../pages/UpcomingFeatures/Swap";
import Receive from "../pages/Receive";
import { getDevicesFromStorage } from "../utils/helper";
import Collectibles from "../pages/Collectibles";
import Activity from "../pages/Activity";
import AddressBook from "../pages/AddressBook";
import UserSupport from "../pages/UserSupport";
import AccountAndKeys from "../pages/AccountAndKeys";
import WarningPage from "../pages/AccountAndKeys/WarningPage";
import RecoveryPhrase from "../pages/AccountAndKeys/RecoveryPhrase";

import SignatureRequest from "../pages/Dapp/Signature";
import DappTransaction from "../pages/Dapp/Transaction";
import DappConnect from "../pages/Dapp/Connect";
import SwitchNetwork from "../pages/Dapp/SwitchNetwork";
import DeveloperOptions from "../pages/DeveloperOptions";
import SaveSeedPhrase from "../components/SaveSeedPhrase";
import AccountImportedMsg from "../components/AccountImportedMsg";

export default function PrivateRoutes() {
  const navigate = useNavigate();

  const devices = getDevicesFromStorage();

  // Clear the local storage if you get the error
  useEffect(() => {
    if (devices.length <= 0) {
      localforage.clear();
      localStorage.clear();
      navigate("/login");
    }
  }, [devices.length]);

  return (
    <Routes>
      <Route element={<PrivateLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="/dashboard/collectibles" element={<Collectibles />} />
        <Route path="/dashboard/activity" element={<Activity />} />
        <Route path="/dashboard/settings" element={<Settings />} />
        <Route path="/dashboard/receive" element={<Receive />} />
        <Route path="/dashboard/bridge" element={<Bridge />} />
        <Route path="/dashboard/swap" element={<Swap />} />
        <Route
          path="/dashboard/transaction/add-address"
          element={<AddAddresses />}
        />
        <Route
          path="/dashboard/transaction/add-tokens"
          element={<AddTokens />}
        />

        <Route
          path="/dashboard/transaction/approve-transactions"
          element={<ApproveTransaction />}
        />
        <Route path="/settings/addressbook" element={<AddressBook />} />
        <Route path="/settings/usersupport" element={<UserSupport />} />
        <Route path="/settings/accountandkeys" element={<AccountAndKeys />} />
        <Route
          path="/settings/developeroptions"
          element={<DeveloperOptions />}
        />
        <Route path="/settings/warning-page" element={<WarningPage />} />
        <Route
          path="/settings/recoveryphrase-page"
          element={<RecoveryPhrase />}
        />
        <Route path="/save-seedphrase-page" element={<SaveSeedPhrase />} />
        <Route path="/imported-acc-page" element={<AccountImportedMsg />} />

        {/* DAPP connection routes  */}
        <Route
          path="/dashboard/dapp/signature"
          element={<SignatureRequest />}
        />
        <Route
          path="/dashboard/dapp/transaction"
          element={<DappTransaction />}
        />
        <Route path="/dashboard/dapp/connect" element={<DappConnect />} />
        <Route
          path="/dashboard/dapp/switch-network"
          element={<SwitchNetwork />}
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
