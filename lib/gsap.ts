"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { Flip } from "gsap/Flip";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { CustomEase } from "gsap/CustomEase";
import { useGSAP } from "@gsap/react";

let registered = false;
if (typeof window !== "undefined" && !registered) {
  gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin, Flip, MotionPathPlugin, CustomEase, useGSAP);
  CustomEase.create("expo", "0.16,1,0.3,1");
  CustomEase.create("circ", "0.85,0,0.15,1");
  gsap.defaults({ ease: "expo", duration: 0.9 });
  registered = true;
}

export { gsap, ScrollTrigger, SplitText, Flip, useGSAP };
export const SCRAMBLE_CHARS = "◆▮/_";
