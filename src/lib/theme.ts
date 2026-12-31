import { useColorScheme } from "react-native";
import type { GroceryCategory } from "@/types/grocery";

export interface AppTheme {
  isDark: boolean;
  background: string;
  blob: string;
  authHeroBg: string;
  authImageBg: string;
  authSheetBg: string;
  welcomePillBg: string;
  welcomePillText: string;
  card: string;
  cardSoft: string;
  border: string;
  inputBg: string;
  inputBorder: string;
  text: string;
  textMuted: string;
  textFaint: string;
  accent: string;
  accentText: string;
  boardBg: string;
  boardText: string;
  boardSubtext: string;
  boardProgressFill: string;
  boardProgressTrack: string;
  completionFill: string;
  progressTrack: string;
  pillBg: string;
  pillText: string;
  qtyBtnBg: string;
  qtyBtnBorder: string;
  checkboxBorder: string;
  highBg: string;
  highText: string;
  lowBg: string;
  lowText: string;
  dangerBg: string;
  dangerIcon: string;
  navBg: string;
  navBorder: string;
  navActivePill: string;
  navActiveTint: string;
  navInactiveTint: string;
  appleBtnBg: string;
  appleBtnText: string;
  appleChevron: string;
  providerBtnBg: string;
  providerBtnBorder: string;
  providerBtnText: string;
  iconBoxBg: string;
  iconBoxTint: string;
  avatarBg: string;
}

export const darkTheme: AppTheme = {
  isDark: true,
  background: "#0E1F17",
  blob: "#1A3A2B",
  authHeroBg: "#12271D",
  authImageBg: "#2D483D",
  authSheetBg: "#102018",
  welcomePillBg: "#21382D",
  welcomePillText: "#C7DDD1",
  card: "#172B21",
  cardSoft: "#13241C",
  border: "#2A4437",
  inputBg: "#20362C",
  inputBorder: "#304B3E",
  text: "#F2F7F4",
  textMuted: "#95AEA1",
  textFaint: "#6D8A7B",
  accent: "#3DE87A",
  accentText: "#0A2114",
  boardBg: "#3DE87A",
  boardText: "#0A1F13",
  boardSubtext: "#103B21",
  boardProgressFill: "#163D25",
  boardProgressTrack: "#BAF9CE",
  completionFill: "#3DE87A",
  progressTrack: "#223B2F",
  pillBg: "#253D31",
  pillText: "#C6DBD0",
  qtyBtnBg: "#23392E",
  qtyBtnBorder: "#354F42",
  checkboxBorder: "#4B6759",
  highBg: "#3D2121",
  highText: "#F87171",
  lowBg: "#1D3E2E",
  lowText: "#4ADE80",
  dangerBg: "#3A1B1D",
  dangerIcon: "#EF4444",
  navBg: "#15291F",
  navBorder: "#2B4638",
  navActivePill: "#2A4336",
  navActiveTint: "#3DE87A",
  navInactiveTint: "#DCE8E1",
  appleBtnBg: "#EFF8F2",
  appleBtnText: "#0F2119",
  appleChevron: "#9AB0A4",
  providerBtnBg: "#13251C",
  providerBtnBorder: "#2B4538",
  providerBtnText: "#F2F7F4",
  iconBoxBg: "#213A2E",
  iconBoxTint: "#DCECE3",
  avatarBg: "#005A9C",
};

export const lightTheme: AppTheme = {
  isDark: false,
  background: "#EEF9F2",
  blob: "#CBEFD9",
  authHeroBg: "#0E8F43",
  authImageBg: "#259C54",
  authSheetBg: "#FFFFFF",
  welcomePillBg: "#DCF5E6",
  welcomePillText: "#1D6039",
  card: "#FFFFFF",
  cardSoft: "#F6FCF8",
  border: "#DCEBE2",
  inputBg: "#E6F4EC",
  inputBorder: "#D0E5D9",
  text: "#0D2518",
  textMuted: "#5A7465",
  textFaint: "#7B9385",
  accent: "#0D8A43",
  accentText: "#FFFFFF",
  boardBg: "#0C8A40",
  boardText: "#FFFFFF",
  boardSubtext: "#DCF7E6",
  boardProgressFill: "#FFFFFF",
  boardProgressTrack: "#48AC72",
  completionFill: "#1BC05E",
  progressTrack: "#DAF1E3",
  pillBg: "#E1F3E8",
  pillText: "#235C3B",
  qtyBtnBg: "#E6F4EC",
  qtyBtnBorder: "#D3E7DB",
  checkboxBorder: "#C5D9CE",
  highBg: "#FDE8E8",
  highText: "#DC2626",
  lowBg: "#DCF6E7",
  lowText: "#0E8A43",
  dangerBg: "#FEECEC",
  dangerIcon: "#DC2626",
  navBg: "#FFFFFF",
  navBorder: "#DDEBE2",
  navActivePill: "#E1EBE5",
  navActiveTint: "#0D8A43",
  navInactiveTint: "#163022",
  appleBtnBg: "#112F20",
  appleBtnText: "#FFFFFF",
  appleChevron: "#C7DDD1",
  providerBtnBg: "#FFFFFF",
  providerBtnBorder: "#D6E6DC",
  providerBtnText: "#133021",
  iconBoxBg: "#E5F4EB",
  iconBoxTint: "#5CA97D",
  avatarBg: "#005A9C",
};

export const CATEGORY_COLORS: Record<GroceryCategory, string> = {
  Dairy: "#7CB2F9",
  Produce: "#45C88B",
  Snacks: "#F28FB1",
  Pantry: "#B392F0",
  Bakery: "#F4B183",
};

export function useAppTheme(): AppTheme {
  const scheme = useColorScheme();
  return scheme === "light" ? lightTheme : darkTheme;
}
