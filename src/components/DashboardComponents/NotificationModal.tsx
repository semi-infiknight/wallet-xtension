import { AnimatePresence, motion } from "framer-motion";
import { useNavigate } from "react-router";
import X from "../../assets/NftDiscoveryPage/close.svg";

type NotificationModalProps = {
  isOpen: boolean;
  onClose: () => void;
  adDetails: any;
  scrollPosition: number;
  accentColor: string;
};

export default function NotificationModal({
  isOpen,
  onClose,
  adDetails,
  scrollPosition,
  accentColor,
}: NotificationModalProps) {
  const navigate = useNavigate();

  return (
    <>
      <AnimatePresence mode="wait">
        {isOpen && (
          <motion.div
            className="absolute w-[360px] h-[600px] top-0 bg-primary-bg/30 shadow-xl z-30"
            initial={{ backdropFilter: "blur(0px)" }}
            animate={{ backdropFilter: "blur(10px)" }}
            exit={{
              backdropFilter: "blur(0px)",
              backgroundColor: "transparent",
            }}
            transition={{ duration: 0.5 }}
          >
            <motion.div
              className="fixed flex justify-start items-center flex-col pt-7 rounded-xl px-5 pb-5 bg-card-bg"
              style={{
                y: 270 - scrollPosition,
              }}
              initial={{
                height: 130,
                width: 270,
                x: 40,
              }}
              animate={{
                height: 550,
                width: 320,
                x: 20,
                y: 25,
              }}
              exit={{
                height: 130,
                width: 270,
                x: 40,
                y: 270 - scrollPosition,
                opacity: 0,
                transition: {
                  duration: 0.3,
                  opacity: { duration: 0.2, delay: 0.3 },
                },
              }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <motion.img
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                src={X}
                alt="Close"
                className={`h-6 w-6 absolute -right-1 -top-1 cursor-pointer rounded-full`}
                style={{
                  background: accentColor,
                }}
                onClick={() => onClose()}
              />
              <motion.h1
                className="w-[320px] h- px-2 text-[1.3rem] text-pretty font-bold text-white mb-3 text-center "
                initial={{ height: 32 }}
                animate={{ height: "auto" }}
                exit={{ height: 32, opacity: 0, transition: { duration: 0.3 } }}
                transition={{ duration: 0.5 }}
              >
                {adDetails.title}
              </motion.h1>
              <motion.img
                initial={{ scale: 1.18, y: -63, x: 5 }}
                animate={{ scale: 1, y: 0, x: 0 }}
                exit={{
                  scale: 1.18,
                  y: -63,
                  x: 5,
                  transition: { duration: 0.3 },
                }}
                transition={{ duration: 0.5, delay: 0.1 }}
                src={adDetails.bannerImageLink}
                alt="Banner-Image"
                className="h-[130px] w-[270px] rounded-xl mb-5 z-10 text-center"
              />
              <motion.p
                className="text-sm w-full max-h-10 text-pretty truncate mb-5 bg-card-bg text-neutral-300"
                initial={{ y: -150 }}
                animate={{ y: 0 }}
                exit={{
                  y: -150,
                  opacity: 0,
                  transition: { duration: 0.4, ease: "easeInOut" },
                }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                {adDetails.description}
              </motion.p>

              <motion.div
                className="flex items-center flex-col w-full max-h-[230px] my-2 pt-1 pb-8 overflow-y-auto"
                initial={{ y: -200 }}
                animate={{ y: 0 }}
                exit={{
                  y: -200,
                  opacity: 0,
                  transition: { duration: 0.4, ease: "easeInOut" },
                }}
                transition={{ duration: 0.5, delay: 0.3 }}
                style={{
                  maskImage:
                    "linear-gradient(to bottom, hsl(0 0% 0% / 0), hsl(0 0% 0% / 1) 5%, hsl(0 0% 0% / 1) 70%, hsl(0 0% 0% / 0))",
                }}
              >
                {adDetails.points.map((point: any) => (
                  <motion.div
                    className="w-full h-fit flex mb-3"
                    initial={{ x: -200, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{
                      duration: 0.3,
                      delay: 0.6,
                      ease: "easeOut",
                    }}
                  >
                    <div className="h-full w-fit">
                      <img
                        src={point.iconImageLink}
                        alt="Point"
                        className="h-[50px] w-[50px]"
                      />
                    </div>
                    <div className="h-full ml-2 max-w-[220px]">
                      <p className="text-md w-full">{point.title}</p>
                      <p className="text-sm w-full max-h-12 text-pretty truncate text-neutral-300">
                        {point.description}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
              <motion.button
                initial={{ y: -50 }}
                animate={{ y: 0 }}
                exit={{
                  y: -50,
                  opacity: 0,
                  transition: { duration: 0.2, ease: "easeInOut" },
                }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="absolute bottom-3 w-[90%] py-2 rounded-lg bg-primary-bg text-white"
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
