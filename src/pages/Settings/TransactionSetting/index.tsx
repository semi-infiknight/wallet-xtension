import { useState } from "react";
import { ChevronRight } from "react-feather";
import PageTitle from "../../../../src/components/PageTitle";
import {
  PAGE_TITLE_BUTTON_TYPE,
  TRANSACTION_TYPE,
} from "../../../../src/constants/Enums";
import TransactionSettingOption from "../../../components/Modals/TransactionSettingOption";

const TransactionSetting = () => {
  const [showModal, setShowModal] = useState(false);
  const [selectedSign] = useState("Password");
  const [selectedTransact] = useState("Password");
  const [selectedApprove] = useState("Password");
  const [selectedOption, setSelectedOption] = useState<TRANSACTION_TYPE | null>(
    null,
  );

  return (
    <div>
      <PageTitle
        leftButtonIcon={PAGE_TITLE_BUTTON_TYPE.ARROW_LEFT}
        leftDestinationRoute="/dashboard/settings"
        title="Transaction Settings"
        rightButtonIcon={PAGE_TITLE_BUTTON_TYPE.NONE}
      />

      <div className="px-2">
        <div
          onClick={() => {
            setShowModal(true);
            setSelectedOption(TRANSACTION_TYPE.SIGN);
          }}
          className={`flex justify-between gap-1 text-gray-100 hover:bg-card-bg cursor-pointer rounded-lg pl-4 pr-2 py-3 w-full`}
        >
          <h1 className="font-medium text-md">Sign</h1>
          <div className="flex justify-center items-center">
            <p className="text-gray-300 text-xs">{selectedSign}</p>
            <ChevronRight />
          </div>
        </div>

        <div
          onClick={() => {
            setShowModal(true);
            setSelectedOption(TRANSACTION_TYPE.TRANSACT);
          }}
          className={`flex justify-between gap-1 text-gray-100 hover:bg-card-bg cursor-pointer rounded-lg pl-4 pr-2 py-3 w-full`}
        >
          <h1 className="font-medium text-md">Transact</h1>
          <div className="flex justify-center items-center">
            <p className="text-gray-300 text-xs">{selectedTransact}</p>
            <ChevronRight />
          </div>
        </div>

        <div
          onClick={() => {
            setShowModal(true);
            setSelectedOption(TRANSACTION_TYPE.APPROVE);
          }}
          className={`flex justify-between gap-1 text-gray-100 hover:bg-card-bg cursor-pointer rounded-lg pl-4 pr-2 py-3 w-full`}
        >
          <h1 className="font-medium text-md">Approve</h1>
          <div className="flex justify-center items-center">
            <p className="text-gray-300 text-xs">{selectedApprove}</p>
            <ChevronRight />
          </div>
        </div>
      </div>

      <TransactionSettingOption
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        transactionType={selectedOption}
      />
    </div>
  );
};

export default TransactionSetting;
