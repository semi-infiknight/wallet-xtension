import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { client } from "@passwordless-id/webauthn";
import { v4 } from "uuid";
import { ethers } from "ethers";

import * as Config from "../../config/env";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import {
  getItemFromStorage,
  setItemInStorage,
  generateSHA256Hash,
  log,
  encryptData,
  generateEoaWithMnemonic,
  getDevicesFromStorage,
  getPassKeyAuthenticatorType,
} from "../../utils/helper";
import { useAuth } from "../../hooks/system-hooks/useAuth";
import { useConfig } from "../../context/ConfigProvider";
import { DeviceType } from "../../constants/Types";
import MixPanel from "../../utils/MixPanel";
import { MIXPANEL_KEY, STORAGE_KEYS } from "../../constants/Enums";

const KEY = {
  DEVICE: "DEVICE",
  MNEMONIC: "MNEMONIC",
};

const Import = () => {
  const [deviceName, setDeviceName] = useState<string | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [mnemonic, setMnemonic] = useState<string>("");
  const [signer, setSigner] = useState<any>(null);
  const [buttonTitle, setButtonTitle] = useState<string>("Import");
  const [defaultChainId] = useState<number>(Config.DEFAULT_NETWORK.CHAIN_ID);

  const navigate = useNavigate();
  const { login } = useAuth();
  const { init } = useConfig();
  const smartAccountAddress = getItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT);
  const allDevicesData = getDevicesFromStorage();

  async function getSmartWalletAddress() {
    await init(defaultChainId, deviceName);
    log("Import.jsx getSmartWalletAddress");
  }

  useEffect(() => {
    if (signer) {
      getSmartWalletAddress();
    }
  }, [signer]);

  useEffect(() => {
    if (smartAccountAddress) {
      setButtonTitle("Done");
      login();
      toast.success("Account Imported Successfully !", {
        icon: "🚀", // Custom icon
        duration: 3000, // Duration in milliseconds
      });
      navigate(`/dashboard`);
    }
  }, [smartAccountAddress]);

  function generateEOA(data: any, _mnemonic: string) {
    setButtonTitle("Importing...");
    const eoa = generateEoaWithMnemonic(_mnemonic);

    const newData: DeviceType = {
      ...data,
      signer: eoa.address,
    };

    log("allDevicesData generateEOA", allDevicesData);
    if (allDevicesData) {
      setItemInStorage(STORAGE_KEYS.DEVICES, [newData, ...allDevicesData]);
    } else {
      setItemInStorage(STORAGE_KEYS.DEVICES, [newData]);
    }

    const provider = new ethers.providers.JsonRpcProvider(
      Config.DEFAULT_NETWORK.RPC,
    );
    const localSigner = eoa.connect(provider);
    // if device entered in storage

    setSigner(localSigner);
    log("signer execute");
  }

  const handleInputChange = (
    key: string,
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    if (key === KEY.DEVICE) setDeviceName(event.target.value);
    else setMnemonic(event.target.value);
  };

  async function importDevice() {
    if (!deviceName) {
      toast.error("Device name cannot be empty");
      return;
    }

    if (!mnemonic) {
      toast.error("Mnemonic cannot be empty");
      return;
    }

    if (deviceName && allDevicesData) {
      const deviceExist = allDevicesData.find(
        (dev: any) => dev.name === deviceName,
      );

      if (deviceExist) {
        toast.error(`An Username with ${deviceName} already exists.`);
        return;
      }
    }

    const challenge = v4();

    const authenticatorType = await getPassKeyAuthenticatorType(client);

    if (authenticatorType === "both") {
      toast.error(
        "Passkeys not supported for this device. Please opt for password.",
      );
      return;
    }

    const registration = deviceName
      ? await client.register(deviceName, challenge, {
          authenticatorType,
          userVerification: "required",
          timeout: 60000,
          attestation: false,
          debug: false,
        })
      : null;

    log("deviceName ", { deviceName, registration });
    if (deviceName && registration) {
      const deviceData = {
        hashCode: generateSHA256Hash(deviceName?.toString()),
        mnemonic: encryptData(mnemonic, registration?.credential.id),
        name: deviceName?.toString(),
        id: registration?.credential.id,
      };

      log("Import wallet and register deviceData", { deviceData });
      MixPanel.track(MIXPANEL_KEY.Successful_Import, {
        name: deviceName.toString(),
      });
      setItemInStorage(STORAGE_KEYS.IS_LOGGED_IN, true);
      generateEOA(deviceData, mnemonic);
    }
  }

  return (
    <>
      <div className="min-h-screen flex flex-col items-center justify-top gap-10">
        <div className="h-1/2 min-w-[75%]  flex flex-col items-center justify-center mt-[60px]">
          <Input
            className="min-w-[300px] placeholder:text-sm placeholder:italic placeholder:text-slate-400 max-w-xs text-center rounded-lg mb-4 outline-none"
            type="text"
            id="name"
            name="name"
            placeholder="Enter a Unique Username"
            onChange={(e) => handleInputChange(KEY.DEVICE, e)}
          />
          <Input
            className="min-w-[300px] placeholder:text-sm placeholder:italic placeholder:text-slate-400 max-w-xs text-center rounded-lg mb-4 outline-none"
            type="text"
            id="mnemonic"
            name="mnemonic"
            placeholder="Enter your mnemonic"
            onChange={(e) => handleInputChange(KEY.MNEMONIC, e)}
          />
          <Button
            className="min-w-[300px] text-white bg-gray-900 hover:bg-neutral-600 rounded-lg flex justify-center m-auto
        transition duration-500 hover:scale-110 p-2 "
            onClick={importDevice}
          >
            {buttonTitle}
          </Button>
          <Link className={`mt-3 text-sm `} to={"/login"}>
            Already Have an account ? Login
          </Link>
        </div>

        <div className="absolute bottom-2 underline underline-offset-4 decoration-sky-600/30">
          <p className="mb-2">Non-custodial biometric wallet</p>
        </div>
      </div>
    </>
  );
};

export default Import;
