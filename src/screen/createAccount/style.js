import { FontFamily, FontSize, Radius, Spacing, themed } from '../../theme/theme';

export const useStyles = themed((Colors) => ({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  header: {
    marginHorizontal: Spacing.lg,
  },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },

  avatarSection: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
    marginTop: Spacing.md,
  },

  createButton: {
    marginTop: Spacing.md,
  },
}));