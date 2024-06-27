import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import Store from "../../../dapp-connection/js/components/StoreComponent";
import EthProvider from "../../../dapp-connection/js/services/EthProvider";
import { useConfig } from "../../../context/ConfigProvider";
import VerifyPassword from "../../../components/Modals/VerifyPassword";
import {
  generateAddressIcon,
  getChainDetails,
  getItemFromStorage,
  getShortDisplayString,
  log,
  isAddressSame,
  getCoinBalance,
  getUserSettingsData,
} from "../../../utils/helper";
import { validateBiometric } from "../../../hooks/functional-hooks";
import { UserSettingsType } from "../../../constants/Types";
import {
  DAPP_INTERACTION_METHODS,
  ERROR_EVENTS,
  ERROR_MESSAGE,
  STORAGE_KEYS,
  DEVICE_AUTH_TYPE,
} from "../../../constants/Enums";
import Loader from "../../../components/common/Loader";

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
  const [credId, setCredId] = useState<string>("");

  const {
    smartAccountProvider,
    getSmartWalletHandler,
    smartAccountAddress,
    init,
    provider,
    EOA,
  } = useConfig();
  const item = getItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT);
  const chainIDFromStorage = getItemFromStorage(STORAGE_KEYS.NETWORK);
  const [chainDetails, setChainDetails] = useState(
    getChainDetails(chainIDFromStorage),
  );
  const [walletAuthType, setWalletAuthType] = useState<DEVICE_AUTH_TYPE>(
    DEVICE_AUTH_TYPE.PASSWORD,
  );
  const storeData: any = Store.getState();

  const [SCW] = useState(item || null);
  const [chainId] = useState(chainIDFromStorage || null);
  const [isVerifyPassModalOpen, setIsVerifyPassModalOpen] =
    useState<boolean>(false);

  useEffect(() => {
    const fetchUserSettings = async () => {
      try {
        const usersSettings: UserSettingsType[] = await getUserSettingsData();

        const userIndex = usersSettings.findIndex(
          (user: UserSettingsType) => user.address === EOA,
        );

        if (userIndex !== -1) {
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
  }, []);

  useEffect(() => {
    const _chainDetails = getChainDetails(chainIDFromStorage);

    setChainDetails(_chainDetails);
  }, [chainIDFromStorage]);

  useEffect(() => {
    if (provider)
      getCoinBalance(SCW || smartAccountAddress, provider, setBalance);
  }, [provider, smartAccountAddress, chainIDFromStorage]);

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
        init(chainId);
      }
    }

    setSmartWalletAddress(SCW || smartAccountAddress);

    initializeSmartWallet();
    getSmartWalletHandler();

    // if (provider && smartAccountAddress) setIsLoading(false);
  }, [smartAccountAddress, smartWalletAddress]);

  const openVerifyPasswordModal = () => {
    setIsVerifyPassModalOpen(true);
  };

  const closeVerifyPasswordModal = (_isPassValid: boolean | null) => {
    setIsVerifyPassModalOpen(false);
    if (_isPassValid === false) {
      toast.error("Authentication Failed", { id: "auth-failed" });
    }
  };

  const userSignMessage = async () => {
    if (!isAddressSame(dappData.address, SCW || smartAccountAddress)) {
      rejectSignRequest("Not the correct signer address");
      return;
    }

    let isValid = false;

    if (walletAuthType === DEVICE_AUTH_TYPE.BOTH) {
      isValid = await biometricAuth(credId);
    } else if (walletAuthType === DEVICE_AUTH_TYPE.PASSKEY) {
      isValid = await biometricAuth(credId);
    } else if (walletAuthType === DEVICE_AUTH_TYPE.PASSWORD) {
      openVerifyPasswordModal();
      return;
    } else if (walletAuthType === DEVICE_AUTH_TYPE.NONE) {
      isValid = true;
    }

    if (!isValid) {
      rejectSignRequest("Authentication Failed");
      return;
    }

    const signMessageResponse = await smartAccountProvider.signMessage(
      dappData.message,
    );

    EthProvider.onAccept(signMessageResponse);
  };

  useEffect(() => {
    if (smartAccountProvider && provider && smartAccountAddress) {
      setIsLoading(false);
    }
  }, [smartAccountProvider, smartAccountAddress, provider]);

  return (
    <>
      {isLoading ? (
        <Loader />
      ) : (
        <div className=" mx-auto w-[341px] h-[600px] relative top-1/2 translate-y-[-50%] text-white  ">
          <div className=" py-2 flex items-center gap-4 w-full border-b border-slate-400">
            <div className="relative w-fit">
              <img
                src={generateAddressIcon(SCW || smartWalletAddress)}
                alt="pfp"
                className="h-12"
              />
              <img
                src={chainDetails.coinUri}
                alt="logo"
                className="h-6 absolute top-[-25%] right-[-25%] rounded-full"
              />
            </div>

            <div className="w-full">
              <div className="flex w-full justify-between mb-2">
                <p>{chainDetails.name}</p>
                <p>Balance</p>
              </div>
              <div className="flex w-full justify-between">
                <p className="font-semibold">
                  {getShortDisplayString(SCW || smartWalletAddress)}
                </p>
                <p className="font-semibold">
                  {Number(balance).toFixed(5)} {chainDetails.nativeAsset}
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
        isModalOpen={isVerifyPassModalOpen}
        onClose={closeVerifyPasswordModal}
      />
    </>
  );
}
