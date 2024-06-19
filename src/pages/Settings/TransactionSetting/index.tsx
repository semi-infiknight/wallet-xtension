import { useEffect, useState } from "react";
import { ChevronRight } from "react-feather";
import localforage from "localforage";
import PageTitle from "../../../../src/components/PageTitle";
import {
  DEVICE_AUTH_TYPE,
  PAGE_TITLE_BUTTON_TYPE,
  TRANSACTION_TYPE,
} from "../../../../src/constants/Enums";
import TransactionSettingOption from "../../../components/Modals/TransactionSettingOption";
import { UserSettingsType } from "../../../../src/constants/Types";
import { useConfig } from "../../../context/ConfigProvider";
import { log } from "../../../../src/utils/helper";
import PageTransitionWrapper from "../../../components/PageTransitionWrapper";

const TransactionSetting = () => {
  const [showModal, setShowModal] = useState(false);
  const [authMethodForSign, setAuthMethodForSign] = useState<DEVICE_AUTH_TYPE>(
    DEVICE_AUTH_TYPE.NONE,
  );
  const [authMethodForApproveTransaction, setAuthMethodForApproveTransaction] =
    useState<DEVICE_AUTH_TYPE>(DEVICE_AUTH_TYPE.NONE);
  const [selectedTransactionType, setSelectedTransactionType] =
    useState<TRANSACTION_TYPE>(TRANSACTION_TYPE.NONE);
  const { EOA } = useConfig();

  useEffect(() => {
    const fetchSecuritySettings = async () => {
      try {
        const usersSettings: UserSettingsType[] =
          (await localforage.getItem<UserSettingsType[]>("usersSettings")) ||
          [];
        const userIndex = usersSettings.findIndex(
          (user: UserSettingsType) => user.address === EOA,
        );

        if (userIndex !== -1) {
          const { sign, approveTransaction } =
            usersSettings[userIndex].settings.transactionSettings;

          setAuthMethodForSign(sign);
          setAuthMethodForApproveTransaction(approveTransaction);
        }
      } catch (error) {
        log("This is error ", error);
      }
    };

    fetchSecuritySettings();
  }, [authMethodForApproveTransaction, authMethodForSign, EOA, showModal]);

  return (
    <PageTransitionWrapper>
      <PageTitle
        leftButtonIcon={PAGE_TITLE_BUTTON_TYPE.ARROW_LEFT}
        leftDestinationRoute="/dashboard/settings"
        title="Transaction Settings"
        backRouteState={true}
        rightButtonIcon={PAGE_TITLE_BUTTON_TYPE.NONE}
      />

      <div className="px-2">
        <div
          onClick={() => {
            setShowModal(true);
            setSelectedTransactionType(TRANSACTION_TYPE.SIGN);
          }}
          className={`flex justify-between gap-1 text-gray-100 hover:bg-card-bg cursor-pointer rounded-lg pl-4 pr-2 py-3 w-full`}
        >
          <h1 className="font-medium text-md">Sign</h1>
          <div className="flex justify-center items-center">
            <p className="text-gray-300 text-xs">{authMethodForSign}</p>
            <ChevronRight />
          </div>
        </div>

        <div
          onClick={() => {
            setShowModal(true);
            setSelectedTransactionType(TRANSACTION_TYPE.APPROVE_TRANSACTION);
          }}
          className={`flex justify-between gap-1 text-gray-100 hover:bg-card-bg cursor-pointer rounded-lg pl-4 pr-2 py-3 w-full`}
        >
          <h1 className="font-medium text-md">Approve Transaction</h1>
          <div className="flex justify-center items-center">
            <p className="text-gray-300 text-xs">
              {authMethodForApproveTransaction}
            </p>
            <ChevronRight />
          </div>
        </div>
      </div>

      <TransactionSettingOption
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        transactionType={selectedTransactionType}
      />
    </PageTransitionWrapper>
  );
};

export default TransactionSetting;
