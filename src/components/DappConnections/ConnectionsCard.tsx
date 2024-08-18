import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import { HiOutlineExternalLink } from "react-icons/hi";
import { DappConnectionsCardType } from "../../constants/Types";

const ConnectionsCard = ({
  name,
  hostname,
  icon,
  description,
}: DappConnectionsCardType) => {
  const [hover, setHover] = useState<boolean>(false);
  const divRef = useRef<HTMLDivElement>(null);
  const [divHeight, setDivHeight] = useState<number>(0);

  useEffect(() => {
    if (divRef.current) {
      const measuredHeight = divRef.current.clientHeight;

      setDivHeight(measuredHeight);
    }
  }, []);

  return (
    <>
      <motion.div
        className=" w-full flex bg-card-bg rounded-xl group overflow-hidden cursor-default"
        onHoverStart={() => setHover(true)}
        onHoverEnd={() => setHover(false)}
        initial={{
          height: "92px",
        }}
        animate={{
          height: hover ? `${divHeight}px` : "92px",
        }}
        transition={{ duration: 0.5 }}
      >
        <div className=" w-[25%] h-full flex justify-center items-center">
          <img alt="" src={icon} className="w-11 h-11 bg-white rounded-full" />
        </div>
        <div className=" w-[75%] h-fit px-3 py-2" ref={divRef}>
          <div className="">{name}</div>
          <div
            className=" text-sm flex items-center cursor-pointer"
            onClick={() => window.open(hostname, "_blank")}
          >
            {hostname.replace(/^https?:\/\//, "")}
            <HiOutlineExternalLink className="ml-1 text-gray-400 mb-1" />
          </div>
          <div
            className=" h-full text-xs text-gray-400 overflow-hidden"
            style={{
              display: "-webkit-box",
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {description}
          </div>
        </div>
      </motion.div>
    </>
  );
};

export default ConnectionsCard;
