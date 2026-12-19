import { FontFamily, FontSize, Radius, Spacing, themed } from '../../theme/theme';

export const useStyles = themed((Colors) => ({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.lg,
  },

  listContainer: {
    flex: 1,
    marginBottom: Spacing.xxl,
  },

  listContent: {
    paddingBottom: Spacing.xxl,
  },

  loader: {
    marginTop: Spacing.xxl,
  },
}));
