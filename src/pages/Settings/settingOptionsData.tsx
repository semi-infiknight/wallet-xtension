import logOut from "../../assets/SettingPageIcons/logout.svg";

type settingOptionsType = {
  logo: string;
  title: string;
  description?: string;
  navigateTo: string;
};

// eslint-disable-next-line import/prefer-default-export
export const settingOptions: settingOptionsType[] = [
  {
    logo: `${logOut}`,
    title: "Log Out",
    navigateTo: "",
  },
];
