import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "./ui/button";
import home from "../assets/NavBarIcons/home-icon.svg";
import angleRight from "../assets/angle-right.svg";
import AccountSelection from "./Modals/AccountSelection";

const AccountImportedMsg = () => {
  const [isAccountSelectionModalOpen, setIsAccountSelectionModalOpen] =
    useState<boolean>(false);
  const navigate = useNavigate();

  const closeAccountSelectionModal = () => {
    setIsAccountSelectionModalOpen(false);
    navigate("/dashboard");
  };

  const openAccountSelectionModal = () => {
    setIsAccountSelectionModalOpen(true);
  };

  return (
    <div className="absolute top-0 left-0 h-full w-full bg-black text-white text-justify">
      <div className="relative h-full  flex flex-col gap-4 p-4 px-6  text-sm font-semibold">
        <p className="font-semibold text-center text-md">Account Imported</p>

        <p
          className="mt-4 text-left
        "
        >
          Congratulations! 🎉 You've successfully imported your{" "}
          <span className="font-  bold">General EOA Wallet</span>.
        </p>

        <p className="mt-2 text-center">
          You can now see your General EOA Wallet here
        </p>
        <div
          onClick={() => openAccountSelectionModal()}
          className="flex items-center gap-2 bg-white bg-opacity-40 p-2 px-4 mt-2  text-sm rounded w-fit mx-auto"
        >
          <div className="flex gap-1">
            <img src={home} className="h-5 w-5" />
            <p>Home</p>
          </div>
          <img src={angleRight} className="h-5 w-5" />
          <div className="flex gap-1">
            <p className="whitespace-nowrap">Account</p>
          </div>
        </div>

        <p className="mt-2">
          To unlock even more powerful features, we've created a{" "}
          <span className="font-bold">Smart Wallet</span> for you using your EOA
          Wallet.
        </p>

        <p className="mt-2">
          A Smart Wallet offers enhanced features like{" "}
          <span className="font-bold">
            Gasless transactions, Batch transactions, and more
          </span>
          , improving your WalletX experience.
        </p>

        <a
          className="text-center p-1 px-4 border rounded-lg w-fit mx-auto font-semibold"
          target="_blank"
          href="https://medium.com/@getwalletx/introduction-to-walletx-revolutionizing-the-web3-experience-with-gasless-transactions-92d480b709a5"
        >
          Learn more about Smart Wallet
        </a>

        <Button
          variant={"tsxButton"}
          className="absolute block mx-auto bottom-4"
          size={"tsx"}
          onClick={() =>
            navigate("/dashboard", { state: { from: "save-seedphrase-page" } })
          }
        >
          <span>Okay</span>
        </Button>

        <AccountSelection
          isOpen={isAccountSelectionModalOpen}
          onClose={closeAccountSelectionModal}
        />
      </div>
    </div>
  );
};

export default AccountImportedMsg;
