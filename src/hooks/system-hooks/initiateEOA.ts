import { ethers } from "ethers";
import { setItemInStorage, generateMnemonicAndEoa } from "../../utils/helper";
import { UserSettingsType } from "../../constants/Types";
import { STORAGE_KEYS } from "../../constants/Enums";

export default function initiateEOA(
  device: UserSettingsType,
  setSigner: any,
  rpc: string,
  setProvider: any,
  setEOA: any,
) {
  return () => {
    if (!device || (!device?.id && !device.address)) {
      return;
    }

    const { eoa } = generateMnemonicAndEoa(device);

    setItemInStorage(STORAGE_KEYS.SIGNER, eoa.address);

    const provider = new ethers.providers.JsonRpcProvider(rpc);
    const signer = eoa.connect(provider);

    setSigner(signer);
    setProvider(provider);
    setEOA(eoa.address);
  };
}
