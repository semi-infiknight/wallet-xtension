import { useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import { Link } from "react-router-dom";
import { client } from "@passwordless-id/webauthn";
import { v4 } from "uuid";

import Button from "../../components/common/Button";
import { useAuth } from "../../hooks/system-hooks/useAuth";
import {
  customEventHandler,
  getDevicesFromStorage,
  setItemInStorage,
} from "../../utils/helper";
import icon128 from "../../assets/icons/main-logo.png";
import Select from "../../components/common/Select";
import MixPanel from "../../utils/MixPanel";
import { DeviceType } from "../../constants/Types";
import {
  CUSTOM_EVENTS,
  MIXPANEL_KEY,
  STORAGE_KEYS,
} from "../../constants/Enums";

function Login() {
  const [deviceName, setDeviceName] = useState<string | null>(null);

  const { login } = useAuth();

  const handleInputChange = (val: any) => {
    setDeviceName(val);
  };

  const devicesFromStorage: DeviceType[] = getDevicesFromStorage();

  const allDevices = useMemo(() => {
    if (devicesFromStorage) {
      const resultedOption: any[] = [];

      devicesFromStorage.forEach((d: DeviceType) => {
        if (!d.index || d.index === 0) {
          resultedOption.push({
            ...d,
            label: d?.name,
            value: d?.name,
          });
        }
      });

      return resultedOption;
    }

    return [];
  }, [devicesFromStorage]);

  async function authenticateDevice() {
    if (deviceName) {
      try {
        const filterDevice = allDevices.filter(
          (d: any) => d.name === deviceName,
        )?.[0];

        const challenge = v4();

        const authentication = await client.authenticate(
          [filterDevice?.id],
          challenge,
          {
            authenticatorType: "both",
            userVerification: "required",
            timeout: 60000,
          },
        );

        if (filterDevice?.address) {
          setItemInStorage(STORAGE_KEYS.SMART_ACCOUNT, filterDevice.address);
          setItemInStorage(STORAGE_KEYS.SIGNER, filterDevice.signer);
        } else {
          toast.error("Some error Occurred !");
        }

        if (authentication.credentialId) {
          login();
          setItemInStorage(STORAGE_KEYS.IS_LOGGED_IN, true);

          MixPanel.identify(filterDevice?.address);

          MixPanel.register({
            name: deviceName,
            walletAddress: filterDevice.address,
          });

          MixPanel.track(MIXPANEL_KEY.Login_Successful, {
            name: deviceName,
            walletAddress: filterDevice?.address,
          });

          customEventHandler(
            { newAddress: filterDevice?.address },
            CUSTOM_EVENTS.ACCOUNT_CHANGE,
          );

          toast.success("Login Successful !", {
            icon: "🚀",
            duration: 3000,
          });
        }
      } catch (err) {
        MixPanel.track(MIXPANEL_KEY.Login_Error, {
          name: deviceName,
          error: err,
        });

        toast.error("Something went wrong!", {
          duration: 3000,
        });
      }
    } else {
      toast.error("Please select an option !", {
        duration: 3000,
      });
    }
  }

  return (
    <>
      <img src={icon128} alt="logo" className="w-40  h-36 m-auto mt-12" />
      <h1 className="font-bold  text-center text-xl m-auto">WalletX</h1>
      <div className="min-h-screen flex flex-col items-center justify-top gap-10">
        <div className="h-1/2 min-w-[75%]  flex flex-col items-center justify-center mt-[60px]">
          <Select
            label="Select a wallet"
            options={allDevices || []}
            onChange={handleInputChange}
            className="min-w-[300px]  bg-gray-900 placeholder:text-sm placeholder:italic placeholder:text-slate-400 max-w-xs text-center rounded-lg mt-2 mb-4 outline-none"
          />
          <Button
            className="min-w-[300px] mt-[80px] bg-gray-900 text-white  hover:bg-gray-600 rounded-lg flex justify-center m-auto
        transition duration-500 hover:scale-110 p-2"
            onClick={authenticateDevice}
          >
            Login
          </Button>
          <Link className="mt-3 text-sm cursor-pointer" to="/register">
            Don't have a Wallet? Register
          </Link>
        </div>

        <div className="absolute bottom-2 underline underline-offset-4 decoration-sky-600/30">
          <p className="mb-2">Non-custodial biometric wallet</p>
        </div>
      </div>
    </>
  );
}

export default Login;
