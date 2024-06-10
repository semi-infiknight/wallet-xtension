import { motion, AnimatePresence } from "framer-motion";
import dappConnection from "../assets/illustrations/dapp-connection.png";
import gasless from "../assets/illustrations/gasless.png";
import smartWallet from "../assets/illustrations/smart-wallets.png";
import stateOfArt from "../assets/illustrations/state-of-art.png";
import multichain from "../assets/illustrations/multichain.png";

const PeekingIllustrations = ({ toggleImages }: { toggleImages: boolean }) => (
  <div className="absolute top-0 left-0  flex justify-center items-center text-white h-full w-full">
    <div className="h-full w-full relative overflow-hidden">
      <AnimatePresence>
        {toggleImages && (
          <>
            <motion.div
              className="absolute bottom-[-1.4em] left-[-1.6em]"
              initial={{ translateY: 100, translateX: -100, scale: 0.8 }}
              animate={{
                translateY: 0,
                translateX: 0,
                scale: 1,
                transition: { duration: 0.4 },
              }}
              exit={{ translateY: 100, translateX: -100, scale: 0.8 }}
            >
              <img
                src={dappConnection}
                alt="dapp-connection"
                className=" rotate-[20deg] h-[6.6rem] w-[6.6rem]"
              />
            </motion.div>

            <motion.div
              className="absolute top-[44%] left-[10%]"
              initial={{ translateY: -20, translateX: -100, scale: 0.8 }}
              animate={{
                translateY: 0,
                translateX: 0,
                scale: 1,
                transition: { duration: 0.4 },
              }}
              exit={{ translateY: -20, translateX: -100, scale: 0.8 }}
            >
              <img
                src={gasless}
                alt="dapp-connection"
                className=" h-14 w-14 rotate-[12deg]"
              />
            </motion.div>

            <motion.div
              className="absolute top-[45%] right-[-2.6em] "
              initial={{ translateX: 60, scale: 0.9 }}
              animate={{
                translateX: 0,
                scale: 1,
                transition: { duration: 0.4 },
              }}
              exit={{ translateX: 60, scale: 0.9 }}
            >
              <img
                src={smartWallet}
                alt="dapp-connection"
                className="h-24 w-24 rotate-[-40deg]"
              />
            </motion.div>

            <motion.div
              className="absolute top-[14%] right-[16%]"
              initial={{ translateY: -40, translateX: 150, scale: 0.6 }}
              animate={{
                translateY: 0,
                translateX: 0,
                scale: 1,
                transition: { duration: 0.4 },
              }}
              exit={{ translateY: -40, translateX: 150, scale: 0.6 }}
            >
              <img
                src={stateOfArt}
                alt="dapp-connection"
                className=" h-[4em] w-[4em] "
              />
            </motion.div>

            <motion.div
              className="absolute top-[1em] left-[-1.4em]"
              initial={{ translateY: -120, translateX: -20, scale: 0.7 }}
              animate={{
                translateY: 0,
                translateX: 0,
                scale: 1,
                transition: { duration: 0.4 },
              }}
              exit={{ translateY: -120, translateX: -20, scale: 0.7 }}
            >
              <img
                src={multichain}
                alt="dapmultichainp"
                className=" rotate-[30deg] h-24 w-24"
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  </div>
);

export default PeekingIllustrations;
