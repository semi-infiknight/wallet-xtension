import { useEffect } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import localforage from "localforage";
import Dashboard from "../pages/Dashboard";
import PrivateLayout from "../pages/Layout/PrivateLayout";
import AddAddresses from "../pages/Transaction/AddAddress";
import AddTokens from "../pages/Transaction/AddToken";
import ApproveTransaction from "../pages/Transaction/ApproveTransaction";
// import Collectables from "../pages/Collectables";
// import Activity from "../pages/Activity";
import Activity from "../components/DashboardComponents/Tabs/DashboardTabs/TabContent/Activity";
import Settings from "../pages/Settings";
import Bridge from "../pages/UpcomingFeatures/Bridge";
import Swap from "../pages/UpcomingFeatures/Swap";
import Receive from "../pages/UpcomingFeatures/Receive";
import { getItemFromStorage } from "../utils/helper";
import TransactionModal from "../components/TransactionDrawer";
import Nfts from "../components/DashboardComponents/Tabs/DashboardTabs/TabContent/Nfts";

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
        <Route path="/dashboard/collectables" element={<Nfts />} />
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

      <Route
        path="transaction"
        element={<TransactionModal isOpen={true} transactionHash="" />}
      />
    </Routes>
  );
}
