import { ethers } from "ethers";
import {
  setItemInStorage,
  getCoinBalance,
  generateMnemonicAndEoa,
} from "../../utils/helper";
import { DeviceType } from "~/src/constants/Types";

export default function initiateEOA(
  device: DeviceType,
  setSigner: any,
  rpc: string,
  setProvider: any,
  setEOA: any,
  setBalance: any,
) {
  return () => {
    if (!device || !device?.id) {
      return;
    }

    const { eoa } = generateMnemonicAndEoa(device);

    setItemInStorage("signer", eoa.address);

    const provider = new ethers.providers.JsonRpcProvider(rpc);
    const signer = eoa.connect(provider);

    setSigner(signer);
    setProvider(provider);
    setEOA(eoa.address);

    getCoinBalance(eoa.address, provider, setBalance);
  };
}
