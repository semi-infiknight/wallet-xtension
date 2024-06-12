import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { X } from "react-feather";

interface BackUpWalletProps {
  showModal: boolean;
  toggleModal: () => void;
}

const BackUpWallet = ({ showModal, toggleModal }: BackUpWalletProps) => {
  const navigate = useNavigate();

  const handleOutsideClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      toggleModal();
    }
  };

  return (
    <>
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ backgroundColor: "rgba(0, 0, 0, 0)" }}
            animate={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
            exit={{ backgroundColor: "rgba(0, 0, 0, 0)" }}
            className="fixed inset-0 pb-4 z-50 flex items-end justify-center w-full transparent-bg"
            onClick={handleOutsideClick}
          >
            <motion.div
              initial={{ translateY: "110%" }}
              animate={{ translateY: 0 }}
              exit={{ translateY: "110%" }}
              transition={{ duration: 0.3 }}
              className=" w-[95%] bg-card-bg rounded-lg px-2 py-4"
            >
              <div>Hello World Please backup your wallet</div>
              <X onClick={() => navigate("/dashboard")} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default BackUpWallet;
