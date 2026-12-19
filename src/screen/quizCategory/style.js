import { FontFamily, FontSize, Radius, Spacing, themed } from '../../theme/theme';

export const useStyles = themed((Colors) => ({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.lg,
  },

  preview: {
    marginBottom: Spacing.sm,
  },

  listContainer: {
    flex: 1,
    marginBottom: Spacing.xxl,
  },

  listContent: {
    paddingBottom: Spacing.xxl,
  },

  qrSheet: {
    padding: Spacing.lg,
    alignItems: 'center',
  },

  qrTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing.xs,
  },

  qrHint: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },

  qr: {
    backgroundColor: '#FFFFFF',
    padding: Spacing.md,
  },

  qrShare: {
    alignSelf: 'stretch',
    marginTop: Spacing.lg,
  },

  loader: {
    marginTop: Spacing.xxl,
  },
}));
