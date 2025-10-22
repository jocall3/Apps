import resolveConfig from "tailwindcss/resolveConfig";
import tailwindConfig from "../../../../../tailwind.config";

/** @type {import('tailwindcss').Config} */
const fullConfig = resolveConfig(tailwindConfig);

type ColorMap = {
  1000: string;
  900: string;
  800: string;
  700: string;
  600: string;
  500: string;
  400: string;
  "300a": string;
  300: string;
  "200a": string;
  200: string;
  "100a": string;
  100: string;
  "50a": string;
  50: string;
  25: string;
};

export type Colors = {
  white: string;
  black: string;
  alpha: {
    black: ColorMap;
    white: ColorMap;
  };
  gray: ColorMap;
  green: ColorMap;
  yellow: ColorMap;
  orange: ColorMap;
  red: ColorMap;
  violet: ColorMap;
  purple: ColorMap;
  blue: ColorMap;
  cyan: ColorMap;
  mist: ColorMap;
  cash: ColorMap;
  qualitative: {
    positive: string;
    negative: string;
    neutral: string;
  };
  categorical: {
    1: string;
    2: string;
    3: string;
    4: string;
    5: string;
    6: string;
    7: string;
    8: string;
  };
  current: string;
  transparent: string;
};

const colors: Colors = fullConfig.theme?.colors;

export default colors;
