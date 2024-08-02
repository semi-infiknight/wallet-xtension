import { useEffect, useState } from "react";
import { ethers } from "ethers";
import Store from "../../../dapp-connection/js/components/StoreComponent";
import EthProvider from "../../../dapp-connection/js/services/EthProvider";
import VerifyPassword from "../../../components/Modals/VerifyPassword";
import {
  getShortDisplayString,
  log,
  isAddressSame,
  getCoinBalance,
  getUserSettingsData,
  getEoaSigner,
} from "../../../utils/helper";
import { validateBiometric } from "../../../hooks/functional-hooks";
import usePasswordVerification from "../../../hooks/functional-hooks/usePasswordVerification";
import { UserSettingsType } from "../../../constants/Types";
import {
  DAPP_INTERACTION_METHODS,
  ERROR_EVENTS,
  ERROR_MESSAGE,
  DEVICE_AUTH_TYPE,
} from "../../../constants/Enums";
import Loader from "../../../components/common/Loader";
import Web3AvatarComponent from "../../../components/Web3AvatarComponent";
import useWalletConfig from "../../../lib/store/hooks/useWalletConfig";

type SignatureRequestDataType = {
  address: string;
  message: string;
  method: string;
  connect_title: string | null;
  connect_origin: string | null;
};

export default function SignatureRequest() {
  const [isLoading, setIsLoading] = useState(true);
  const [balance, setBalance] = useState(0);
  const [smartWalletAddress, setSmartWalletAddress] = useState<string>("");
  const [dappData, setDappData] = useState<SignatureRequestDataType>({
    address: "",
    message: "",
    method: "",
    connect_title: null,
    connect_origin: null,
  });
  const [actualMessage, setActualMessage] = useState("");
  const biometricAuth = validateBiometric();
  const {
    isVerifyPassModalOpen,
    verifyPassword,
    isVerifying,
    showPasswordError,
  } = usePasswordVerification();
  const [credId, setCredId] = useState<string>("");
  const [activeSmartWallet, setActiveSmartWallet] =
    useState<UserSettingsType | null>(null);
  const {
    getSmartAccountProvider,
    isInitialized,
    init,
    smartAccountAddress,
    provider,
    eoaAddress,
    chainData,
    chainID,
    userSettings,
    eoaPrivateKey,
  } = useWalletConfig();
  const [walletAuthType, setWalletAuthType] = useState<DEVICE_AUTH_TYPE | null>(
    null,
  );
  const storeData: any = Store.getState();

  useEffect(() => {
    const fetchUserSettings = async () => {
      try {
        const usersSettings: UserSettingsType[] = await getUserSettingsData();

        const userIndex = usersSettings.findIndex(
          (user: UserSettingsType) => user.address === eoaAddress,
        );

        if (userIndex !== -1) {
          setActiveSmartWallet(usersSettings[userIndex]);
          const { biometrics } = usersSettings[userIndex].settings.security;

          const { signMsg } =
            usersSettings[userIndex].settings.transactionSettings;

          setWalletAuthType(signMsg);
          setCredId(biometrics || "");
        } else {
          log("User not found in local storage");
        }
      } catch (error) {
        log("Error fetching user settings:", error);
      }
    };

    fetchUserSettings();
  }, [walletAuthType, eoaAddress]);

  useEffect(() => {
    if (provider) getCoinBalance(smartAccountAddress, provider, setBalance);
  }, [provider, smartAccountAddress, chainID]);

  useEffect(() => {
    const data: any = Store.getTempState();

    log("SignatureRequest useEffect", { data });
    if (data) {
      setDappData({
        address: data.address,
        message: data.message,
        method: data.method,
        connect_title: data.connect_title,
        connect_origin: data.connect_origin,
      });
      if (data.method === DAPP_INTERACTION_METHODS.PERSONAL_SIGN) {
        const msg = Buffer.from(data.message.substring(2), "hex").toString();

        setActualMessage(msg || data.message);
      } else if (
        data.method === DAPP_INTERACTION_METHODS.ETH_SIGN_TYPED_DATA_V4
      ) {
        // TODO: add support
        EthProvider.onCancel("Method not supported");
      } else {
        setActualMessage(data.message);
      }
    }
  }, [
    dappData.address,
    dappData.message,
    dappData.method,
    dappData.connect_title,
    dappData.connect_origin,
  ]);

  const rejectSignRequest = (reason: string | null = null) => {
    EthProvider.onCancel(reason);
  };

  const handleError = () => {
    rejectSignRequest(ERROR_MESSAGE.DAPP_NETWORK_ERROR);
  };

  useEffect(() => {
    window.addEventListener(ERROR_EVENTS.SMART_WALLET_ERROR, handleError);
    return () => {
      window.addEventListener(ERROR_EVENTS.SMART_WALLET_ERROR, handleError);
    };
  });

  useEffect(() => {
    async function initializeSmartWallet() {
      if (!smartAccountAddress) {
        init({
          walletName: activeSmartWallet?.walletName || "",
          chainId: chainID,
        });
      }
    }

    setSmartWalletAddress(smartAccountAddress);

    initializeSmartWallet();

    // if (provider && smartAccountAddress) setIsLoading(false);
  }, [smartAccountAddress, smartWalletAddress]);

  const userSignMessage = async () => {
    const smartAccountProvider = await getSmartAccountProvider();

    if (
      !isAddressSame(
        dappData.address,
        userSettings?.isEoaSelected ? eoaAddress : smartAccountAddress,
      )
    ) {
      rejectSignRequest("Not the correct signer address");
      return;
    }

    let isValid = false;

    if (walletAuthType === DEVICE_AUTH_TYPE.BOTH) {
      isValid = await biometricAuth(credId);
    } else if (walletAuthType === DEVICE_AUTH_TYPE.PASSKEY) {
      isValid = await biometricAuth(credId);
    } else if (walletAuthType === DEVICE_AUTH_TYPE.PASSWORD) {
      isValid = await verifyPassword();
      return;
    } else if (walletAuthType === DEVICE_AUTH_TYPE.NONE) {
      isValid = true;
    }

    if (!isValid) {
      rejectSignRequest("Authentication Failed");
      return;
    }

    if (userSettings?.isEoaSelected) {
      const signer = getEoaSigner(eoaPrivateKey, provider);

      const messageHashBytes = ethers.utils.arrayify(dappData.message);

      // Sign the binary data
      const flatSig = await signer.signMessage(messageHashBytes);

      EthProvider.onAccept(flatSig);
    } else {
      const signMessageResponse = await smartAccountProvider?.signMessage(
        dappData.message,
      );

      EthProvider.onAccept(signMessageResponse);
    }
  };

  useEffect(() => {
    if (isInitialized && provider && smartAccountAddress) {
      setIsLoading(false);
    }
  }, [isInitialized, smartAccountAddress, provider]);

  return (
    <>
      {isLoading ? (
        <Loader />
      ) : (
        <div className=" mx-auto w-[341px] h-[600px] relative top-1/2 translate-y-[-50%] text-white  ">
          <div className=" py-2 flex items-center gap-4 w-full border-b border-slate-400">
            <div className="relative w-fit">
              <Web3AvatarComponent
                address={smartWalletAddress}
                className=" w-10 h-10"
              />
              <img
                src={chainData.coinUri}
                alt="logo"
                className="h-6 absolute top-[-25%] right-[-25%] rounded-full"
              />
            </div>

            <div className="w-full">
              <div className="flex w-full justify-between mb-2">
                <p>{chainData.name}</p>
                <p>Balance</p>
              </div>
              <div className="flex w-full justify-between">
                <p className="font-semibold">
                  {getShortDisplayString(smartWalletAddress)}
                </p>
                <p className="font-semibold">
                  {Number(balance).toFixed(5)} {chainData.nativeAsset}
                </p>
              </div>
            </div>
          </div>
          <p className="p-2 px-4 mt-6 mx-auto rounded-full border w-min max-w-full truncate">
            {storeData?.connect_origin}
          </p>
          <p className="mt-4 text-center text-3xl font-bold">
            Signature request
          </p>
          <p className="mt-2 mx-auto w-[90%] text-center text-slate-400 text-[14px] ">
            Only sign this message if you fully understand the content and trust
            the requesting site.
          </p>
          <p className="mt-4 mb-2 text-slate-400 text-[17px] text-center ">
            You are signing:
          </p>
          <div className="p-4 border-y border-slate-400 text-slate-400 max-h-[207px] overflow-y-scroll">
            <p className="mb-2 text-[17px]">Message:</p>
            <p className="text-wrap text-sm break-words">{actualMessage}</p>
          </div>
          <div className="py-4 absolute left-0 bottom-0 w-full border-t border-gray-500  flex justify-around gap-2">
            <button
              className="w-[46%] p-2 px-4  border hover:border-gray-500 shadow-lg rounded-lg"
              onClick={() => rejectSignRequest(null)}
            >
              Reject
            </button>
            <button
              className="w-[46%] p-2 px-4 bg-gray-300 hover:bg-gray-500 shadow-lg text-black rounded-lg"
              onClick={userSignMessage}
            >
              Sign
            </button>
          </div>
        </div>
      )}
      <VerifyPassword
        isOpen={isVerifyPassModalOpen}
        isVerifying={isVerifying}
        showPasswordError={showPasswordError}
      />
    </>
  );
}
