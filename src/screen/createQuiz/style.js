import { FontFamily, FontSize, Spacing, themed } from '../../theme/theme';

export const useStyles = themed((Colors) => ({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  // This screen has no side padding of its own.
  header: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  label: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  // Same height as the input, so the number sits level with it.
  optionNumber: {
    height: 52,
    minWidth: 28,
    justifyContent: 'center',
  },
  optionNumberText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    color: Colors.primary,
  },
  optionInput: {
    flex: 1,
    marginBottom: Spacing.sm,
  },
  removeOption: {
    height: 52,
    paddingLeft: Spacing.sm,
    justifyContent: 'center',
  },
  imageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },

  image: {
    flex: 1,
    height: 180,
  },

  addOption: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginBottom: Spacing.lg,
    paddingVertical: Spacing.xs,
  },
  addOptionText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    marginLeft: Spacing.sm,
  },
  segmented: {
    marginBottom: Spacing.md,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeCol: {
    width: '48%',
  },
  primaryButton: {
    marginTop: Spacing.lg,
  },
  deleteButton: {
    marginTop: Spacing.md,
  },
}));
