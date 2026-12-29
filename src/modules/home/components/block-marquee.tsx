
"use client";

import Image from "next/image";
import styles from "./BlockMarquee.module.css";

/* ================== IMAGE PATHS ================== */

const conceptualImg = "/img/landing-page/conceptual.jpg";
const fashionImg = "/img/landing-page/fashion.jpg";
const peopleImg = "/img/landing-page/people.jpg";
const automotiveImg = "/img/landing-page/automotive.jpg";
const productImg = "/img/landing-page/product.jpg";
const landscapeImg = "/img/landing-page/landscape.webp";
const natureImg = "/img/landing-page/nature.png";
const graphicsImg = "/img/landing-page/graphics.jpg";

/* ================== TILE GROUPS ================== */

function Group() {
  return (
    <div className="absolute contents left-[675px] top-[540px]">
      <div className="absolute h-[289px] left-[675px] top-[540px] w-[212px]">
        <Image
          src={conceptualImg}
          alt=""
          fill
          sizes="212px"
          className="object-cover pointer-events-none"
          draggable={false}
        />
      </div>
    </div>
  );
}

function Group1() {
  return (
    <div className="absolute contents left-[489px] top-[61px]">
      <div className="absolute h-[284px] left-[489px] top-[61px] w-[202px]">
        <Image
          src={fashionImg}
          alt=""
          fill
          sizes="202px"
          className="object-cover pointer-events-none"
          draggable={false}
        />
      </div>
    </div>
  );
}

function Group2() {
  return (
    <div className="absolute contents left-[675px] top-[540px]">
      <div className="absolute h-[289px] left-[675px] top-[540px] w-[212px]">
        <Image
          src={peopleImg}
          alt=""
          fill
          sizes="212px"
          className="object-cover pointer-events-none"
          draggable={false}
        />
      </div>
    </div>
  );
}

function Group3() {
  return (
    <div className="absolute contents left-[1062px] top-[250px]">
      <div className="absolute h-[221px] left-[1062px] top-[261px] w-[225px]">
        <Image
          src={automotiveImg}
          alt=""
          fill
          sizes="225px"
          className="object-cover pointer-events-none"
          draggable={false}
        />
      </div>
    </div>
  );
}

function Group4() {
  return (
    <div className="absolute contents left-[1486px] top-[583px]">
      <div className="absolute h-[246px] left-[1486px] top-[583px] w-[192.285px]">
        <Image
          src={productImg}
          alt=""
          fill
          sizes="192px"
          className="object-cover pointer-events-none"
          draggable={false}
        />
      </div>
    </div>
  );
}

function Group5() {
  return (
    <div className="absolute contents left-[1641px] top-[88px]">
      <div className="absolute h-[203px] left-[1641px] top-[88px] w-[290px]">
        <Image
          src={landscapeImg}
          alt=""
          fill
          sizes="290px"
          className="object-cover pointer-events-none"
          draggable={false}
        />
      </div>
    </div>
  );
}

function Group6() {
  return (
    <div className="absolute contents left-[2013px] top-[438px]">
      <div className="absolute h-[249px] left-[2013px] top-[438px] w-[171px]">
        <Image
          src={natureImg}
          alt=""
          fill
          sizes="171px"
          className="object-cover pointer-events-none"
          draggable={false}
        />
      </div>
    </div>
  );
}

function Group7() {
  return (
    <div className="absolute contents left-[2311px] top-[106px]">
      <div className="absolute h-[247px] left-[2311px] top-[115px] w-[246px]">
        <Image
          src={graphicsImg}
          alt=""
          fill
          sizes="246px"
          className="object-cover pointer-events-none"
          draggable={false}
        />
      </div>
    </div>
  );
}

/* ================== MAIN BLOCK ================== */

function Block4Categories({ title }: { title?: string }) {
  return (
    <div className="absolute left-[-7px] top-0 h-[380px] sm:h-[570px] md:h-[760px] lg:h-[948px] w-full overflow-hidden max-w-full">
      {/* Tangerine Background */}
      <div className="absolute inset-0 h-full w-full bg-tangerine" />

      {/* Contour Map Background */}
      <div className="absolute inset-0 h-full w-full">
        <Image
          src="/img/find-creator/contuor-map.png"
          alt=""
          fill
          className="object-cover sm:object-contain scale-[1]  opacity-100"
          priority
        />
      </div>

      {/* Center Text */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
        <h2 className="font-montserrat uppercase text-aqua-marine font-medium text-center text-4xl sm:text-6xl md:text-8xl lg:text-[150px]">
          {title}
        </h2>
      </div>

      {/* Scrolling Tiles */}
      <div className="absolute inset-0 ">
        <div className="absolute left-0 top-0 origin-top-left scale-[0.35] sm:scale-[0.55] md:scale-[0.75] lg:scale-95 transition-transform duration-300">
          <div
            className={`${styles.scrollAnimation} absolute left-0 top-0 h-[948px] w-[5480px] max-w-none`}
          >
            {/* First Loop */}
            <div className="absolute left-0 top-0 h-[948px] w-[2740px] max-w-none">
              <Group />
              <Group1 />
              <Group2 />
              <Group3 />
              <Group5 />
              <Group6 />
              <Group7 />
              <Group4 />
            </div>

            {/* Duplicate Loop */}
            <div className="absolute left-[2740px] top-0 h-[948px] w-[2740px]">
              <Group />
              <Group1 />
              <Group2 />
              <Group3 />
              <Group5 />
              <Group6 />
              <Group7 />
              <Group4 />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


export default function BlockMarquee({ title }: { title?: string }) {
  return (
    <section className="relative h-[350px] sm:h-[900px] w-full overflow-x-hidden overflow-y-hidden">
      <Block4Categories title={title} />
    </section>
  );
}