import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import dappConnection from "../assets/illustrations/dapp-connection.png";
import gasless from "../assets/illustrations/gasless.png";
import multichain from "../assets/illustrations/multichain.png";
import smartWallet from "../assets/illustrations/smart-wallets.png";
import stateOfArt from "../assets/illustrations/state-of-art.png";

const AccountImportedMsg = () => {
  const [exciteImages, setExciteImages] = useState(false);
  const navigate = useNavigate();

  const imgVariants1 = {
    bounce: {
      y: [0, 10, -10, 0],
      transition: {
        duration: 2,
        repeat: Infinity,
        repeatType: "reverse" as const,
      },
    },
  };

  const imgVariants2 = {
    bounce: {
      y: [0, -10, 10, 0],
      transition: {
        duration: 2,
        repeat: Infinity,
        repeatType: "reverse" as const,
      },
    },
  };

  return (
    <div className="bg-black px-4 ">
      <div className="flex justify-center gap-1 mt-20">
        <motion.img
          src={multichain}
          alt="multichain"
          className={`h-12 w-12 mt-4 ${exciteImages ? "" : "img-greyscale"}`}
          variants={imgVariants1}
          animate={exciteImages ? "bounce" : ""}
        />

        <motion.img
          src={stateOfArt}
          alt="stateOfArt"
          className={`h-12 w-12 mb-4 ${exciteImages ? "" : "img-greyscale"}`}
          variants={imgVariants2}
          animate={exciteImages ? "bounce" : ""}
        />
        <motion.img
          src={gasless}
          alt="gasless"
          className={`h-12 w-12 mt-4 ${exciteImages ? "" : "img-greyscale"}`}
          variants={imgVariants1}
          animate={exciteImages ? "bounce" : ""}
        />
        <motion.img
          src={smartWallet}
          alt="smartWallet"
          className={`h-12 w-12 mb-4 ${exciteImages ? "" : "img-greyscale"}`}
          variants={imgVariants2}
          animate={exciteImages ? "bounce" : ""}
        />
        <motion.img
          src={dappConnection}
          alt="dappConnection"
          className={`h-12 w-12 mt-4 ${exciteImages ? "" : "img-greyscale"}`}
          variants={imgVariants1}
          animate={exciteImages ? "bounce" : ""}
        />
      </div>
      <div className="flex flex-col items-center mt-12">
        <h1 className="text-white text-lg font-semibold text-center">
          Account Imported Successfully!
        </h1>
        <p className="text-white text-sm font-normal text-center mt-6">
          Unlock the full potential of WalletX by creating a Smart Wallet from
          your imported account. Enjoy features like gasless transactions, batch
          transactions, and more. Learn more here.
        </p>
      </div>
      <div className="flex flex-col gap-2 absolute w-full bottom-0 left-0 p-4">
        <motion.button
          onHoverStart={() => {
            setExciteImages(true);
          }}
          onHoverEnd={() => {
            setExciteImages(false);
          }}
          onClick={() => navigate("/welcome")}
          className="p-4 rounded-full bg-white hover:bg-opacity-80 text-black"
        >
          Create my Smart Wallet
        </motion.button>
        <button className="p-4 rounded-full hover:bg-zinc-800">Cancel</button>
      </div>
    </div>
  );
};

export default AccountImportedMsg;
