import { StyleSheet } from "react-native";
import { Shadow, Colors, FontFamily, FontSize, Radius, Spacing } from "../../theme/theme";

export const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.lg,
  },

  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginTop: Spacing.md,
    ...Shadow.card,
  },

  overallLabel: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },

  overallPercent: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.hero,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },

  loader: {
    marginTop: Spacing.xxl,
  },

})
