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
import Receive from "../pages/UpcomingFeatures/Receive";
import { getItemFromStorage } from "../utils/helper";
import TransactionModal from "../components/TransactionDrawer";
import Collectibles from "../pages/Collectibles";
import Activity from "../pages/Activity";

import SignatureRequest from "../pages/Dapp/Signature";
import DappTransaction from "../pages/Dapp/Transaction";
import DappConnect from "../pages/Dapp/Connect";
import SwitchNetwork from "../pages/Dapp/SwitchNetwork";

export default function PrivateRoutes() {
  const navigate = useNavigate();

  const devices = getItemFromStorage("devices");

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
      </Route>

      <Route path="/dashboard/receive" element={<Receive />} />
      <Route path="/dashboard/bridge" element={<Bridge />} />
      <Route path="/dashboard/swap" element={<Swap />} />

      <Route
        path="/dashboard/transaction/add-address"
        element={<AddAddresses />}
      />
      <Route path="/dashboard/transaction/add-tokens" element={<AddTokens />} />

      <Route
        path="/dashboard/transaction/approve-transactions"
        element={<ApproveTransaction />}
      />

      <Route path="*" element={<Navigate to="/" replace />} />

      {/* DAPP connection routes  */}
      <Route path="/dashboard/dapp/signature" element={<SignatureRequest />} />
      <Route path="/dashboard/dapp/transaction" element={<DappTransaction />} />
      <Route path="/dashboard/dapp/connect" element={<DappConnect />} />
      <Route
        path="/dashboard/dapp/switch-network"
        element={<SwitchNetwork />}
      />

      <Route path="*" element={<Navigate to="/" replace />} />

      <Route
        path="transaction"
        element={<TransactionModal isOpen={true} transactionHash="" />}
      />
    </Routes>
  );
}
