// import BlockMarquee from "./components/block-marquee";
import HowItWorks from "./components/how-it-works";
import FindCreator from "./components/find-creator";
import Creation from "./components/clarity-creation";
import HomeComponent from "./components/home";
import HomeComponentMobile from "./home-mobile";
import HomeSmoothScroll from "./components/home-smooth-scroll";

export default function Home() {
    return (
        <HomeSmoothScroll>
            <div className="bg-night-sky w-full">
                 <HomeComponent /> 
                {/* <HomeComponentMobile /> */}

                {/* <BlockMarquee /> */}
                <HowItWorks />
                <FindCreator />
                <Creation />
            </div>
        </HomeSmoothScroll>
    );
}