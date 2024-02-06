import mixpanel from "mixpanel-browser";
import { MIXPANEL_TOKEN, NODE_ENV } from "../config/env";

mixpanel.init(MIXPANEL_TOKEN, {
  debug: true,
  ignore_dnt: true,
  track_pageview: true,
});

const envCheck = NODE_ENV === "production";

type registerTypes = {
  name: string;
  accountAddress: string;
};
const MixPanel = {
  identify: (id: string) => {
    if (envCheck) mixpanel.identify(id);
  },
  register: ({ name, accountAddress }: registerTypes) => {
    if (envCheck) mixpanel.register({ name, accountAddress });
  },
  alias: (id: string) => {
    if (envCheck) mixpanel.alias(id);
  },
  track: (name: string, props?: { [key: string]: any }) => {
    if (envCheck) mixpanel.track(name, props);
  },
  people: {
    set: (props: any) => {
      if (envCheck) mixpanel.people.set(props);
    },
  },
};

export default MixPanel;
