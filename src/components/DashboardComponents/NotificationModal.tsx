import { AnimatePresence, motion } from "framer-motion";
import { useNavigate } from "react-router";
import X from "../../assets/NftDiscoveryPage/close.svg";

type NotificationModalProps = {
  isOpen: boolean;
  onClose: () => void;
  adDetails: any;
};

export default function NotificationModal({
  isOpen,
  onClose,
  adDetails,
}: NotificationModalProps) {
  const navigate = useNavigate();

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="absolute w-[360px] h-[600px] top-0 bg-primary-bg/30 shadow-xl z-30"
            initial={{ backdropFilter: "blur(0px)" }}
            animate={{ backdropFilter: "blur(10px)" }}
            exit={{ backdropFilter: "blur(0px)", opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <motion.div
              className="fixed flex justify-start items-center flex-col pt-7 rounded-xl px-5 pb-5 bg-card-bg"
              initial={{
                height: 200,
                width: 300,
                x: 25,
                y: 200,
                opacity: 0,
              }}
              animate={{
                height: 550,
                width: 320,
                x: 20,
                y: 25,
                opacity: 1,
              }}
              exit={{ height: 200, width: 300, x: 25, y: 200, opacity: 0.5 }}
              transition={{ duration: 0.5 }}
            >
              <img
                src={X}
                alt="Close"
                className="h-5 w-5 absolute right-2 top-2 cursor-pointer rounded-full hover:bg-red-500"
                onClick={() => onClose()}
              />
              <h1 className="text-[1.3rem] font-bold text-white mb-3">
                {adDetails.title}
              </h1>
              <motion.img
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ delay: 0.5 }}
                src={adDetails.bannerImage}
                alt="Banner-Image"
                className="h-[130px] w-[270px] rounded-xl mb-5"
              />
              <motion.p
                className="text-sm w-full max-h-10 text-pretty truncate mb-5"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
              >
                {adDetails.description}
              </motion.p>

              <motion.div
                className="flex items-center flex-col w-full max-h-[250px] my-2 pb-8 overflow-y-auto"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
              >
                {adDetails.points.map((point: any) => (
                  <div className="w-full h-fit flex mb-3">
                    <div className="h-full w-fit">
                      <img
                        src={point.iconSVG}
                        alt="Point"
                        className="h-[50px] w-[50px]"
                      />
                    </div>
                    <div className="h-full ml-2 max-w-[220px]">
                      <p className="text-md w-full">{point.title}</p>
                      <p className="text-sm w-full max-h-12 text-pretty truncate">
                        {point.description}
                      </p>
                    </div>
                  </div>
                ))}
              </motion.div>
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="absolute bottom-3 w-[90%] py-2 rounded-lg bg-black text-white"
                onClick={() => {
                  if (adDetails.redirectLink) {
                    window.open(adDetails.redirectLink, "_blank");
                  } else {
                    navigate(adDetails.navigateRoute);
                  }
                }}
              >
                {adDetails.actionButtonText}
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
