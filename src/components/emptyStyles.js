import { FontFamily, FontSize, Spacing, themed } from '../theme/theme';

export const useEmptyStyles = themed((Colors) => ({
  host: { height: 280 },
  container: { alignItems: 'center', marginTop: Spacing.xxl, paddingHorizontal: Spacing.lg },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.md,
  },
  description: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.sm,
  },
}));
