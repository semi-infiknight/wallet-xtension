import { useEffect, useState } from "react";
import EthProvider from "../../dapp-connection/js/services/EthProvider";
import Store from "../../dapp-connection/js/components/StoreComponent";
import logo from "../../../assets/tokens/eth.png";
import angleRight from "../../../assets/angle-right.svg";
import { validateBiometric } from "../../hooks/functional-hooks";
import {
  getChainDetails,
  getItemFromStorage,
  setItemInStorage,
  getCoinBalance,
  getUserSettingsData,
  log,
} from "../../utils/helper";
import { UserSettingsType } from "../../constants/Types";
import { STORAGE_KEYS, DEVICE_AUTH_TYPE } from "../../constants/Enums";
import Loader from "../../components/common/Loader";
import VerifyPassword from "../../components/Modals/VerifyPassword";
import usePasswordVerification from "../../hooks/functional-hooks/usePasswordVerification";
import useWalletConfig from "../../lib/store/hooks/useWalletConfig";

const BlinkConnect = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [balance, setBalance] = useState(0);
  const biometricAuth = validateBiometric();
  const [credId, setCredId] = useState<string>("");
  const [walletAuthType, setWalletAuthType] = useState<DEVICE_AUTH_TYPE | null>(
    null,
  );
  const [blinkData, setBlinkData] = useState<any>({
    connect_title: null,
    connect_origin: null,
    data: null,
  });
  const [activeSmartWallet, setActiveSmartWallet] =
    useState<UserSettingsType | null>(null);
  const {
    smartAccountAddress,
    provider,
    init,
    isInitialized,
    eoaAddress,
    userSettings,
  } = useWalletConfig();

  const {
    isVerifyPassModalOpen,
    verifyPassword,
    isVerifying,
    showPasswordError,
  } = usePasswordVerification();

  const chainIDFromStorage = getItemFromStorage(STORAGE_KEYS.NETWORK);
  const [chainDetails, setChainDetails] = useState(
    getChainDetails(chainIDFromStorage),
  );

  const storeData: any = Store.getTempState();

  useEffect(() => {
    const fetchUserSettings = async () => {
      try {
        const usersSettings: UserSettingsType[] = await getUserSettingsData();

        const userIndex = usersSettings.findIndex(
          (user: UserSettingsType) => user.address === eoaAddress,
        );

        if (userIndex !== -1) {
          setActiveSmartWallet(usersSettings[userIndex]);
          const { authenticationType, biometrics } =
            usersSettings[userIndex].settings.security;

          setWalletAuthType(authenticationType);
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
    const _chainDetails = getChainDetails(chainIDFromStorage);

    setChainDetails(_chainDetails);
  }, [chainIDFromStorage]);

  useEffect(() => {
    if (provider) getCoinBalance(smartAccountAddress, provider, setBalance);
  }, [provider, smartAccountAddress, chainIDFromStorage]);

  const rejectConnectionRequest = (reason: string | null = null) => {
    console.log("GETTING REASON ", reason);
    EthProvider.onCancel(reason);
  };

  useEffect(() => {
    if (isInitialized && provider && smartAccountAddress) {
      setIsLoading(false);
    }
  }, [isInitialized, smartAccountAddress, provider]);

  useEffect(() => {
    const data: any = Store.getTempState();

    log("Connect dapp request useEffect", { data, blinkData });
    if (data)
      setBlinkData({
        connect_title: data.connect_title,
        connect_origin: data.connect_origin,
        data: data.data,
      });
  }, [blinkData.connect_title, blinkData.connect_origin]);

  const connectWallet = async () => {
    let isValid = false;

    if (walletAuthType === DEVICE_AUTH_TYPE.BOTH) {
      isValid = await biometricAuth(credId);
    } else if (walletAuthType === DEVICE_AUTH_TYPE.PASSKEY) {
      isValid = await biometricAuth(credId);
    } else if (walletAuthType === DEVICE_AUTH_TYPE.PASSWORD) {
      isValid = await verifyPassword();
    } else if (walletAuthType === DEVICE_AUTH_TYPE.NONE) {
      isValid = true;
    }

    if (!isValid) {
      rejectConnectionRequest("Authentication Failed");
      return;
    }

    EthProvider.onAccept({
      address: userSettings?.isEoaSelected ? eoaAddress : smartAccountAddress,
      isConnected: true,
      balance,
      chainDetails,
    });
  };

  return (
    <>
      {isLoading ? (
        <Loader />
      ) : (
        <div className="p-2 mx-auto w-[341px] h-[600px] text-white relative top-1/2 translate-y-[-50%]">
          <div
            dangerouslySetInnerHTML={{
              __html: `${blinkData?.data && blinkData?.data?.description}`,
            }}
          />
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
      )}
    </>
  );
};

export default BlinkConnect;
