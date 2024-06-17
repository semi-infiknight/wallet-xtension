import { ReactElement } from "react";
import { Book, LogOut, Lock, Tool } from "react-feather";

import customerSupportIcon from "../../assets/customer.svg";

type settingOptionsType = {
  logo: ReactElement | string;
  title: string;
  description?: string;
  navigateTo: string;
  shouldNavigate: boolean;
  hasFunction: boolean;
};

// eslint-disable-next-line import/prefer-default-export
export const settingOptions: settingOptionsType[] = [
  {
    logo: <Book />,
    title: "Address Book",
    navigateTo: "/settings/addressbook",
    shouldNavigate: true,
    hasFunction: false,
  },
  {
    logo: <Lock />,
    title: "Export Mnemonic",
    navigateTo: "/settings/warning-page",
    shouldNavigate: true,
    hasFunction: false,
  },
  {
    // logo: <HelpCircle />,
    logo: `${customerSupportIcon}`,
    title: "User Support",
    navigateTo: "/settings/usersupport",
    shouldNavigate: true,
    hasFunction: false,
  },
  // {
  //   logo: <Maximize2 />,
  //   title: "Expand View",
  //   navigateTo: "",
  //   shouldNavigate: false,
  //   hasFunction: true,
  // },
  {
    logo: <Tool />,
    title: "Developer Options",
    navigateTo: "/settings/developeroptions",
    shouldNavigate: true,
    hasFunction: false,
  },
  {
    logo: <LogOut />,
    title: "Log Out",
    navigateTo: "",
    shouldNavigate: false,
    hasFunction: true,
  },
];
