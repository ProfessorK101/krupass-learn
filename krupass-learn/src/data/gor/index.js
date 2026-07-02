import { gor1 } from "./gor1/index.js";
import { gor2 } from "./gor2/index.js";
import { gor3 } from "./gor3/index.js";

export const gorTopics = [gor1, gor2, gor3];

export const gorData = {
  id: "gor",
  label: "ภาค ก",
  fullTitle: "ความรู้ความสามารถทั่วไป",
  score: 200,
  color: "#7c3a00",
  lightColor: "#a0522d",
  bg: "#fdf3e7",
  border: "#e8c89a",
  topics: gorTopics,
};
