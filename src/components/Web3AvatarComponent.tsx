import React, { useEffect, useRef } from "react";
import createWeb3Avatar from "web3-avatar";

interface Web3AvatarComponentProps {
  address: string;
  className?: string;
}
const Web3AvatarComponent: React.FC<Web3AvatarComponentProps> = ({
  address,
  className,
}) => {
  const avatarRef = useRef(null);

  useEffect(() => {
    if (avatarRef.current && address) {
      createWeb3Avatar(avatarRef.current, address);
    }
  }, [address]);

  return <div ref={avatarRef} className={className}></div>;
};

export default Web3AvatarComponent;
