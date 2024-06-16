import { motion, AnimatePresence } from "framer-motion";
import { log } from "../../utils/helper";

type TransactionSettingOptionProps = {
  isOpen: boolean;
  onClose: () => void;
  transactionType: string | null;
};

const TransactionSettingOption = ({
  isOpen,
  onClose,
  transactionType,
}: TransactionSettingOptionProps) => {
  const stopPropagation = (event: any) => {
    event.stopPropagation();
  };

  const handleOptionClick = (option: string) => {
    onClose();
    log(option);
  };

  let txnType;

  if (transactionType === "SIGN") {
    txnType = "Signature";
  } else if (transactionType === "APPROVE") {
    txnType = "Approve";
  } else {
    txnType = "Transaction";
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          onClick={() => {
            onClose();
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed left-0 top-0 h-full w-full bg-black bg-opacity-70 flex items-end"
        >
          <motion.div
            initial={{ translateY: "110%" }}
            animate={{ translateY: "0%" }}
            exit={{ translateY: "110%" }}
            transition={{ duration: 0.5 }}
            onClick={stopPropagation}
            className="flex flex-col gap-4 w-full p-4 pb-6 pt-4  bg-card-bg rounded-t-xl"
          >
            <p className=" px-2 text-justify font-semibold">
              Choose how you'd like to verify your {txnType}
            </p>
            <p className="text-sm text-gray-400 mb-2 w-4/5 mx-auto text-center leading-tightest tracking-tighter">
              By this you are selecting the method to verify that its you.
            </p>
            <button
              onClick={() => handleOptionClick("passkeys")}
              className="p-2 rounded-xl bg-card-bg2 hover:bg-green-400 hover:text-black duration-300 hover:font-semibold"
            >
              Passkeys
            </button>
            <button
              onClick={() => handleOptionClick("password")}
              className="p-2 rounded-xl bg-card-bg2 hover:bg-amber-400 hover:text-black duration-300 hover:font-semibold"
            >
              Password
            </button>
            <button
              onClick={() => handleOptionClick("none")}
              className="p-2 rounded-xl bg-card-bg2 hover:bg-red-400 hover:text-black duration-300 hover:font-semibold"
            >
              None
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default TransactionSettingOption;
