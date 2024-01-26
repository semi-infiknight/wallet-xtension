import { useState } from "react";
import GasToken from "./GasToken";
import Gasless from "./Gasless";
import GasTokenSelectionDrawer from "../GasTokenSelectionDrawer";
import {
  SelectedTokenForGasType,
  GasManagementType,
} from "../../constants/Types";
import Modal from "../../components/common/Modal";

const GasManagement = ({
  transactionInProcess,
  selectedTokenForGas,
  setSelectedTokenForGas,
  sendGaslessTransaction,
}: GasManagementType) => {
  const [isGasless, setIsGasless] = useState<boolean>(false);
  const [isGasDrawerVisible, setIsGasDrawerVisible] = useState<boolean>(false);
  const [showIframe, setShowIframe] = useState<string>("");

  const toggleSwitch = () => {
    setIsGasless(!isGasless);
    setShowIframe(
      "https://bafybeiaewqmznmdb2r73vcrm32jmhf5babixhmf6j7bwlam6jw7wo2sqe4.ipfs.dweb.link/",
    );
  };

  const openGasSelectionDrawer = () => {
    setIsGasDrawerVisible(true);
  };
  const closeGasSelectionDrawer = () => {
    setIsGasDrawerVisible(false);
  };

  const updateSelectedTokenForGas = ({
    icon,
    tokenName,
    tokenSymbol,
    tokenAddress,
    tokenGasValue,
  }: SelectedTokenForGasType) => {
    // takes the values in the parameter and then sets it up in the SelectedTokenForGasType
    setSelectedTokenForGas({
      icon,
      tokenName,
      tokenSymbol,
      tokenAddress,
      tokenGasValue,
    });
    closeGasSelectionDrawer();
  };

  return (
    <div>
      <Gasless isGasless={isGasless} toggleSwitch={toggleSwitch} />
      <GasToken
        transactionInProcess={transactionInProcess}
        openGasSelectionDrawer={openGasSelectionDrawer}
        isGasless={isGasless}
        selectedTokenForGas={selectedTokenForGas}
      />

      <GasTokenSelectionDrawer
        isOpen={isGasDrawerVisible}
        updateGasToken={updateSelectedTokenForGas}
        selectedTokenForGas={selectedTokenForGas}
        onClose={closeGasSelectionDrawer}
      />

      <Modal
        isOpen={showIframe !== ""}
        onClose={() => {
          sendGaslessTransaction(true);
          setShowIframe("");
        }}
        modalClass="fixed inset-0 flex items-center justify-center z-50 p-2"
        // headerText="Advertised by X company"
        headerClass="text-white"
      >
        {/* WE will be showing iframe using SDK here */}
        <iframe
          // width="357"
          // height="400"
          src={showIframe}
          title={"YouTube video player"}
          referrerPolicy="no-referrer-when-downgrade"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="max-w-[270px]"
        ></iframe>
      </Modal>
    </div>
  );
};

export default GasManagement;
