import { motion } from "framer-motion";
import X from "../../assets/NftDiscoveryPage/close.svg";

type NotificationModalProps = {
  id: number | null;
  setIsModalOpen: (value: boolean) => void;
};

export default function NotificationModal({
  id,
  setIsModalOpen,
}: NotificationModalProps) {
  return (
    <>
      <motion.div
        className="fixed z-20 flex justify-center items-center p-5 rounded-xl"
        initial={{ height: 130, width: 270, y: 256.9, opacity: 0.5 }}
        animate={{
          height: 600,
          width: 360,
          y: -11,
          opacity: 1,
          background: "#cccccc",
        }}
        exit={{ height: 130, width: 270, y: 256.9, opacity: 0.5 }}
        transition={{ duration: 0.5 }}
      >
        <img
          src={X}
          alt="Close"
          className="h-5 w-5 absolute right-2 top-2 cursor-pointer"
          onClick={() => setIsModalOpen(false)}
        />
        <h2>Notification ID: {id}</h2>
      </motion.div>
    </>
  );
}
