import { useEffect, useRef } from "react";
import { BrowserRouter } from "react-router-dom";
import "./App.css";
import { RecoilRoot } from "recoil";
import { Toaster } from "react-hot-toast";
import Moralis from "moralis";
import AppRoutes from "./routes";
import { AuthProvider } from "./hooks/system-hooks/useAuth";
import ConfigProvider from "./context/ConfigProvider";
import { SERVICES_ENV } from "./config/env";

function App() {
  const isMoralisInitialized = useRef(false);

  useEffect(() => {
    if (!isMoralisInitialized.current) {
      Moralis.start({
        apiKey: SERVICES_ENV.MORALIS_NFT_API,
      });
      isMoralisInitialized.current = true;
    }
  }, []);

  return (
    <ConfigProvider>
      <BrowserRouter>
        <AuthProvider>
          <RecoilRoot>
            <AppRoutes />
            <Toaster
              toastOptions={{
                style: {
                  border: "1px solid white",
                  color: "white",
                  background: "#030712",
                  padding: "5px 8px",
                },
              }}
            />
          </RecoilRoot>
        </AuthProvider>
      </BrowserRouter>
    </ConfigProvider>
  );
}

export default App;
