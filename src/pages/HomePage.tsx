import Closing from "../story/Closing";
import Growth from "../story/Growth";
import ScrollStory from "../story/ScrollStory";
import Workshop from "../story/Workshop";

export default function HomePage() {
  return (
    <>
      <ScrollStory />
      <Workshop />
      <Growth />
      <Closing />
    </>
  );
}
