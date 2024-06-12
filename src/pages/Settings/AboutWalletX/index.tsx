import React from "react";
import PageTitle from "../../../../src/components/PageTitle";
import { PAGE_TITLE_BUTTON_TYPE } from "../../../../src/constants/Enums";

import twitterLogo from "../../../assets/SocialIcons/twitter.svg";
import websiteLogo from "../../../assets/SocialIcons/website.svg";
import manifest from "../../../manifest/manifest.json";
import * as config from "../../../config/env";

const About = () => (
  // console.log("About");

  <div>
    <PageTitle
      leftButtonIcon={PAGE_TITLE_BUTTON_TYPE.ARROW_LEFT}
      leftDestinationRoute="/dashboard/settings"
      title="About WalletX"
      rightButtonIcon={PAGE_TITLE_BUTTON_TYPE.NONE}
    />
    <div className="flex flex-col gap-3 justify-center item-center    ">
      <div className="flex gap-10 justify-center items-center">
        <a href={`${config.BASE_URL}`} target="_blank" rel="noreferrer">
          <img className="h-6 mr-1" src={websiteLogo} alt="twitter logo" />
        </a>
        <a
          href="https://twitter.com/getWalletX"
          target="_blank"
          rel="noreferrer"
        >
          <img className="h-4" src={twitterLogo} alt="twitter logo" />
        </a>
      </div>

      <span className="text-gray-400 text-xs text-center">
        Version {manifest.version}
      </span>
    </div>
  </div>
);

export default About;
