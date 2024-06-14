import PageTitle from "../../../src/components/PageTitle";
import { PAGE_TITLE_BUTTON_TYPE } from "../../../src/constants/Enums";

const index = () => (
  <div>
    <PageTitle
      leftButtonIcon={PAGE_TITLE_BUTTON_TYPE.X}
      leftDestinationRoute="/dashboard"
      title="What's New"
      rightButtonIcon={PAGE_TITLE_BUTTON_TYPE.NONE}
    />
  </div>
);

export default index;
