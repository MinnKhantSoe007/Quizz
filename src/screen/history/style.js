import { Shadow, FontFamily, FontSize, Radius, Spacing, themed } from '../../theme/theme';

export const useStyles = themed((Colors) => ({

  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.lg,
  },

  card: {
    backgroundColor: Colors.surface,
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

}));
