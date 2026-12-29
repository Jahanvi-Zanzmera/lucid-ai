import BlockMarquee from "./components/block-marquee";
import HowItWorks from "./components/how-it-works";
import FindCreator from "./components/find-creator";
import Creation from "./components/clarity-creation";
import HeroWithTextAnimation from "./components/hero-with-text-animation";

export default function HeroClone() {
    return (
        <div className="bg-night-sky">
            <HeroWithTextAnimation />

            <BlockMarquee />
            <HowItWorks />
            <FindCreator />
            <Creation/>
        </div>
    );
}