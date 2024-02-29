import logOut from "../../assets/SettingPageIcons/logout.svg";

type settingOptionsType = {
  logo: string;
  title: string;
  description?: string;
  navigateTo: string;
  shouldNavigate: boolean;
  hasFunction: boolean;
};

// eslint-disable-next-line import/prefer-default-export
export const settingOptions: settingOptionsType[] = [
  {
    logo: `${logOut}`,
    title: "Log Out",
    navigateTo: "",
    shouldNavigate: false,
    hasFunction: true,
  },
  // TODO: uncomment for later releases
  // {
  //   // TODO: change export logo
  //   logo: `${logOut}`,
  //   title: "Export Mnemonic",
  //   navigateTo: "",
  //   shouldNavigate: false,
  //   hasFunction: true,
  // },
];
