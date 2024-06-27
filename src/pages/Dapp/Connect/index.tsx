import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import Store from "../../../dapp-connection/js/components/StoreComponent";
import EthProvider from "../../../dapp-connection/js/services/EthProvider";
import { useConfig } from "../../../context/ConfigProvider";
import VerifyPassword from "../../../components/Modals/VerifyPassword";
import {
  getItemFromStorage,
  getShortDisplayString,
  getChainDetails,
  getCoinBalance,
  getUserSettingsData,
  log,
} from "../../../utils/helper";
import { validateBiometric } from "../../../hooks/functional-hooks";
import eye from "../../../assets/eye.svg";
import { UserSettingsType } from "../../../constants/Types";
import {
  ERROR_EVENTS,
  ERROR_MESSAGE,
  STORAGE_KEYS,
  DEVICE_AUTH_TYPE,
} from "../../../constants/Enums";
import Loader from "../../../components/common/Loader";

type ConnectRequestDataType = {
  connect_title: string | null;
  connect_origin: string | null;
};

export default function DappConnect() {
  const [isLoading, setIsLoading] = useState(true);
  const [balance, setBalance] = useState(0);
  const [smartWalletAddress, setSmartWalletAddress] = useState<string>("");
  const [dappData, setDappData] = useState<ConnectRequestDataType>({
    connect_title: null,
    connect_origin: null,
  });
  const biometricAuth = validateBiometric();
  const [credId, setCredId] = useState<string>("");

  const {
    getSmartWalletHandler,
    smartAccountAddress,
    init,
    provider,
    smartAccountProvider,
    EOA,
  } = useConfig();

  const item = getItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT);
  const chainIDFromStorage = getItemFromStorage(STORAGE_KEYS.NETWORK);

  const [SCW] = useState(item || null);
  const [chainId] = useState(chainIDFromStorage || null);

  const [chainDetails, setChainDetails] = useState(
    getChainDetails(chainIDFromStorage),
  );
  const [walletAuthType, setWalletAuthType] = useState<DEVICE_AUTH_TYPE>(
    DEVICE_AUTH_TYPE.PASSWORD,
  );

  const [isVerifyPassModalOpen, setIsVerifyPassModalOpen] =
    useState<boolean>(false);

  const openVerifyPasswordModal = () => {
    setIsVerifyPassModalOpen(true);
  };

  const closeVerifyPasswordModal = (_isPassValid: boolean | null) => {
    setIsVerifyPassModalOpen(false);
    if (_isPassValid === false) {
      toast.error("Authentication Failed", { id: "auth-failed" });
    }
  };

  useEffect(() => {
    const fetchUserSettings = async () => {
      try {
        const usersSettings: UserSettingsType[] = await getUserSettingsData();

        const userIndex = usersSettings.findIndex(
          (user: UserSettingsType) => user.address === EOA,
        );

        if (userIndex !== -1) {
          const { biometrics } = usersSettings[userIndex].settings.security;

          const { connect } =
            usersSettings[userIndex].settings.transactionSettings;

          setWalletAuthType(connect);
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

    // log("Connect dapp request useEffect", { data, dappData });
    if (data)
      setDappData({
        connect_title: data.connect_title,
        connect_origin: data.connect_origin,
      });
  }, [dappData.connect_title, dappData.connect_origin]);

  const rejectConnectionRequest = (reason: string | null = null) => {
    EthProvider.onCancel(reason);
  };

  const handleError = () => {
    rejectConnectionRequest(ERROR_MESSAGE.DAPP_NETWORK_ERROR);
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

  const connectWallet = async () => {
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
      rejectConnectionRequest("Authentication Failed");
      return;
    }

    EthProvider.onAccept({
      address: SCW || smartAccountAddress,
      chainId,
      isConnected: true,
      balance,
      chainDetails,
    });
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
        <div className="p-2 mx-auto w-[341px] h-[600px] text-white  relative top-1/2 translate-y-[-50%]">
          <div className="flex items-center py-2"></div>
          <p className="p-2 w-fit max-w-full  mx-auto mt-4 text-[18px] truncate text-slate-200 border border-slate-500 rounded-full ">
            {dappData.connect_origin}
          </p>
          <p className="text-center text-lg font-bold mt-4">Connect to</p>
          <p className="text-center ">
            {getShortDisplayString(SCW || smartWalletAddress)}
          </p>
          <p className="text-center text-md font-semibold mt-6">
            Allow this site to:
          </p>
          <div className="mt-8 pb-6 flex item-center gap-2 border-b border-slate-500">
            <img
              src={eye}
              alt="eye"
              className="h-8 p-2 bg-blue-400 bg-opacity-10 rounded-full"
            />
            <p className="text-slate-300">
              See address, account balance, activity and suggest transactions to
              approve
            </p>
          </div>
          <div className=" absolute left-0 bottom-0 w-full  ">
            <p className=" mb-2 text-center text-sm text-slate-300">
              Only connect with sites you trust.
            </p>
            <div className="py-4 border-t border-gray-500  flex justify-around gap-2">
              <button
                className="w-[46%] p-2 px-4 shadow-lg rounded-lg border hover:border-gray-500"
                onClick={() => rejectConnectionRequest()}
              >
                Cancel
              </button>
              <button
                className="w-[46%] p-2 px-4 bg-gray-300 hover:bg-gray-500 text-black shadow-lg rounded-lg"
                onClick={connectWallet}
              >
                Connect
              </button>
            </div>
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
