"use client";

import { View } from "@react-three/drei";
import { BrowserBuild } from "./BrowserBuild";

export default function StoryView() {
  return (
    <View className="absolute inset-0">
      <BrowserBuild />
    </View>
  );
}
