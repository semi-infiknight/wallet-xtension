import React, { useEffect, useRef } from "react";
import createWeb3Avatar from "web3-avatar";
import { motion } from "framer-motion";

interface Web3AvatarComponentProps {
  address: string;
  className?: string;
  style?: object;
}
const Web3AvatarComponent: React.FC<Web3AvatarComponentProps> = ({
  address,
  className,
  style,
}) => {
  const avatarRef = useRef(null);

  useEffect(() => {
    if (avatarRef.current && address) {
      createWeb3Avatar(avatarRef.current, address);
    }
  }, [address]);

  return (
    <motion.div
      ref={avatarRef}
      className={className}
      style={style}
    ></motion.div>
  );
};

export default Web3AvatarComponent;
