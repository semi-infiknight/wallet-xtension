import { ethers } from "ethers";
import {
  setItemInStorage,
  getCoinBalance,
  generateMnemonicAndEoa,
} from "../../utils/helper";
import { DeviceType } from "../../constants/Types";
import { STORAGE_KEYS } from "../../constants/Enums";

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

    setItemInStorage(STORAGE_KEYS.SIGNER, eoa.address);

    const provider = new ethers.providers.JsonRpcProvider(rpc);
    const signer = eoa.connect(provider);

    setSigner(signer);
    setProvider(provider);
    setEOA(eoa.address);

    getCoinBalance(eoa.address, provider, setBalance);
  };
}
