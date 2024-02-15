import { useEffect } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import localforage from "localforage";
import Dashboard from "../pages/Dashboard";
import PrivateLayout from "../pages/Layout/PrivateLayout";
import AddAddresses from "../pages/Transaction/AddAddress";
import AddTokens from "../pages/Transaction/AddToken";
import ApproveTransaction from "../pages/Transaction/ApproveTransaction";
import TransactionModal from "../components/TransactionDrawer";
import Settings from "../pages/Settings";
import Bridge from "../pages/UpcomingFeatures/Bridge";
import Swap from "../pages/UpcomingFeatures/Swap";
import Receive from "../pages/UpcomingFeatures/Receive";
import { getItemFromStorage } from "../utils/helper";
import Collectables from "../pages/Collectables";
import Activity from "../pages/Activity";
import { TransactionDrawerDetailsDefault } from "../constants/TypesDefaults";

export default function PrivateRoutes() {
  const navigate = useNavigate();

  const devices = getItemFromStorage("devices");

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
        <Route path="/dashboard/collectables" element={<Collectables />} />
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
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />

      <Route
        path="transaction"
        element={
          <TransactionModal
            isOpen={true}
            transactionDetails={TransactionDrawerDetailsDefault}
          />
        }
      />
    </Routes>
  );
}
