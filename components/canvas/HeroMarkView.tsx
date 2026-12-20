"use client";

import { View } from "@react-three/drei";
import { useUI } from "@/lib/store";
import { LogoCamera, LogoMark, StudioLights } from "./LogoMark";

export default function HeroMarkView() {
  const tier = useUI((s) => s.tier);
  return (
    <View className="absolute inset-0">
      <LogoCamera />
      <StudioLights />
      <LogoMark tier={tier} />
    </View>
  );
}
