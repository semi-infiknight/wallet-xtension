import React, { useState } from "react";
import { X } from "react-feather";
import { useNavigate } from "react-router-dom";
import {
  getTime,
  getUserSettingsData,
  log,
  setUserSettingsData,
} from "../../../utils/helper";

import {
  DEVICE_AUTH_TYPE,
  TIME,
  WALLET_TYPE,
} from "../../../../src/constants/Enums";
import { UserSettingsType } from "../../../../src/constants/Types";
import PageTransitionWrapper from "../../../../src/components/PageTransitionWrapper";
import GradientBg from "../../../../src/components/GradientBg";

const ImportWallet = () => {
  const navigate = useNavigate();
  const [mnemonic, setMnemonic] = useState<string>("");

  const handleMnemonicChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMnemonic(e.target.value);
  };

  const isMnemonicEmpty = mnemonic.trim() === "";

  const saveUsersSettings = async () => {
    const time = getTime(TIME.HOUR_24);

    const usersSettings: UserSettingsType[] = [
      {
        address: "", // here it should come the generated EOA address
        walletType: WALLET_TYPE.IMPORTED,
        settings: {
          security: {
            autoLockTimer: time.minutes,
            autoLockTimerLabel: time.time,
            authenticationType: DEVICE_AUTH_TYPE.NONE,
            password: null,
            biometrics: null,
          },
          recoveryPhrase: {
            seedPhraseBackedUp: true,
          },
          transactionSettings: {
            sign: DEVICE_AUTH_TYPE.NONE,
            approveTransaction: DEVICE_AUTH_TYPE.NONE,
          },
          addressBook: [],
          developerMode: {
            showTestnet: false,
            turnOffAds: false,
          },
        },
      },
    ];

    try {
      const existingSettings = await getUserSettingsData();

      if (!existingSettings || !existingSettings.length) {
        await setUserSettingsData(usersSettings);

        log("Users settings saved to IndexedDB");
      } else {
        log("Users settings already exist in IndexedDB");
      }
    } catch (error) {
      log("Error saving users settings to IndexedDB:", error);
    }
  };

  const importWallet = () => {
    saveUsersSettings();
  };

  return (
    <PageTransitionWrapper>
      <GradientBg />
      <div className="relative h-full w-full px-4 flex flex-col">
        <div className="flex justify-between p-2 mt-4">
          <h1 className="text-lg font-semibold tracking-wide">Import wallet</h1>

          <X
            onClick={() =>
              navigate("/use-existing-wallet", { state: { back: true } })
            }
            size={30}
            className="opacity-80 hover:opacity-100"
          />
        </div>
        <p className="text-gray-400  px-2 text-wrap mt-5">
          Securely import your wallet using your recovery phrase.
        </p>

        <div className="mt-20">
          <div className="flex bg-white backdrop:blur-md bg-opacity-10 border rounded-xl justify-between items-center">
            <input
              type="text"
              placeholder="Recovery Phrase"
              value={mnemonic}
              onChange={handleMnemonicChange}
              className="bg-transparent focus:outline-none w-full  pl-3 pr-2 py-5  rounded-xl"
            />
          </div>
          <span className="text-blue-500 text-sm ml-2 ">
            Where can I find my recovery phrase?
          </span>
        </div>

        <button
          onClick={() => importWallet()}
          disabled={isMnemonicEmpty}
          className={`p-4 w-[90%] absolute left-1/2 translate-x-[-50%] bottom-6 duration-200 rounded-full bg-white text-gray-950 font-semibold tracking-wider mt-3 ${
            isMnemonicEmpty
              ? "opacity-50 cursor-not-allowed"
              : "hover:bg-opacity-80"
          }`}
        >
          Import Wallet
        </button>
      </div>
    </PageTransitionWrapper>
  );
};

export default ImportWallet;
