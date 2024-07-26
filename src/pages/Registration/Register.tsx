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
  getDevicesFromStorage,
  generateEoaWithCredentialId,
  getPassKeyAuthenticatorType,
} from "../../utils/helper";
import { useAuth } from "../../hooks/system-hooks/useAuth";
import { useConfig } from "../../context/ConfigProvider";
import MixPanel from "../../utils/MixPanel";
import { MIXPANEL_KEY, STORAGE_KEYS } from "../../constants/Enums";

const Register = () => {
  const [deviceName, setDeviceName] = useState<string | null>(null);
  const [signer, setSigner] = useState<any>(null);
  const [buttonTitle, setButtonTitle] = useState<string>("Register");
  const [defaultChainId] = useState<number>(Config.DEFAULT_NETWORK.CHAIN_ID);

  const navigate = useNavigate();
  const { login } = useAuth();
  const { init } = useConfig();
  const smartAccountAddress = getItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT);
  const allDevicesData = getDevicesFromStorage();

  async function getSmartWalletAddress() {
    await init(defaultChainId, deviceName);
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

      if (deviceName) {
        MixPanel.identify(smartAccountAddress);

        MixPanel.register({
          name: deviceName,
          walletAddress: smartAccountAddress,
        });

        MixPanel.track(MIXPANEL_KEY.Register_Successful, {
          name: deviceName,
        });
      }

      toast.success("Account Created Successfully !", {
        icon: "🚀",
        duration: 3000,
      });
      navigate(`/save-seedphrase-page`);
    }
  }, [smartAccountAddress]);

  function generateEOA(credentialId: any, data: any) {
    setButtonTitle("Registering...");
    const { eoa } = generateEoaWithCredentialId(credentialId);

    const newData = {
      ...data,
      signer: eoa.address,
    };

    if (allDevicesData) {
      setItemInStorage(STORAGE_KEYS.DEVICES, [newData, ...allDevicesData]);
    } else {
      setItemInStorage(STORAGE_KEYS.DEVICES, [newData]);
    }

    const provider = new ethers.providers.JsonRpcProvider(
      Config.DEFAULT_NETWORK.RPC,
    );
    const localSigner = eoa.connect(provider);

    setSigner(localSigner);
  }

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setDeviceName(event.target.value);
  };

  async function registerDevice() {
    try {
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

      if (deviceName && registration) {
        const deviceData = {
          hashCode: generateSHA256Hash(deviceName?.toString()),
          name: deviceName?.toString(),
          id: registration?.credential.id,
        };

        setItemInStorage(STORAGE_KEYS.IS_LOGGED_IN, true);
        generateEOA(registration?.credential.id, deviceData);
      }
    } catch (error) {
      toast.error("The operation either timed out or was not allowed.");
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
            onChange={(e) => handleInputChange(e)}
          />
          <Button
            className="min-w-[300px] mt-[70px] text-white bg-gray-900 hover:bg-neutral-600 rounded-lg flex justify-center m-auto
        transition duration-500 hover:scale-110 p-2 "
            onClick={registerDevice}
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

export default Register;
