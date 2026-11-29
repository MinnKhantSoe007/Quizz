import { FontFamily, FontSize, Radius, Spacing, themed } from '../../theme/theme';

export const useStyles = themed((Colors) => ({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.lg,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.sm,
    marginBottom: Spacing.lg,
  },

  welcomeText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl,
    color: Colors.primary,
  },

  avatar: {
    width: 40,
    height: 40,
    borderRadius: Radius.full,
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


  addModalCard: {
    padding: Spacing.lg,
  },

  addModalTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },





  modalActionButton: {
    width: '100%',
    marginBottom: Spacing.sm,
  },
}));