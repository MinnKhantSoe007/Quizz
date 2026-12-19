import { Shadow, FontFamily, FontSize, Radius, Spacing, themed } from '../../theme/theme';

export const useStyles = themed((Colors) => ({

    question: {
        flex: 1,
    },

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

    saveNotice: {
        alignSelf: 'stretch',
        gap: Spacing.sm,
        marginTop: Spacing.sm,
    },

    saveNoticeText: {
        fontFamily: FontFamily.regular,
        fontSize: FontSize.md,
        color: Colors.error,
        textAlign: 'center',
    },

    questionImage: {
        width: '100%',
        height: 180,
        marginBottom: Spacing.md,
    },

    headerTitle: {
        flex: 1,
        fontFamily: FontFamily.bold,
        fontSize: FontSize.xl,
        color: Colors.primary,
        textAlign: 'center',
        marginHorizontal: Spacing.sm,
    },

    card: {
        flex: 1,
        backgroundColor: Colors.surface,
        borderRadius: Radius.lg,
        padding: Spacing.lg,
        ...Shadow.card,
    },

    timerText: {
        fontFamily: FontFamily.bold,
        fontSize: FontSize.md,
        color: Colors.warning,
        textAlign: 'right',
        marginBottom: Spacing.md,
    },

    metaRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: Spacing.lg,
    },

    questionCount: {
        fontFamily: FontFamily.bold,
        fontSize: FontSize.sm,
        color: Colors.primary,
    },

    levelText: {
        fontFamily: FontFamily.regular,
        fontSize: FontSize.sm,
        color: Colors.textSecondary,
    },

    questionText: {
        fontFamily: FontFamily.bold,
        fontSize: FontSize.lg,
        color: Colors.textPrimary,
        marginBottom: Spacing.lg,
    },

    optionsScroll: {
        flexShrink: 1, // lets long option lists scroll inside the card instead of overflowing under navRow
    },

    rippleWrapper: {
        borderRadius: Radius.md,
        overflow: 'hidden', // keeps the Android ripple inside the rounded corners
    },

    answer_container: {
        padding: Spacing.md,
        backgroundColor: Colors.searchBackground,
        borderRadius: Radius.md,
        marginBottom: Spacing.md,
    },

    selected_option_container: {
        padding: Spacing.md,
        backgroundColor: Colors.primary,
        borderRadius: Radius.md,
        marginBottom: Spacing.md,
    },

    correct_answer_container: {
        padding: Spacing.md,
        backgroundColor: Colors.primary,
        borderRadius: Radius.md,
        marginBottom: Spacing.md,
    },

    wrong_answer_container: {
        padding: Spacing.md,
        backgroundColor: Colors.error,
        borderRadius: Radius.md,
        marginBottom: Spacing.md,
    },

    answer: {
        fontFamily: FontFamily.regular,
        fontSize: FontSize.md,
        color: Colors.textPrimary,
    },

    answerSelected: {
        color: Colors.white,
    },

    reasonText: {
        fontFamily: FontFamily.regular,
        fontSize: FontSize.sm,
        color: Colors.textSecondary,
        marginTop: Spacing.sm,
    },

    navRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: Spacing.lg,
    },

    navButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.xs,
    },

    navButtonText: {
        fontFamily: FontFamily.bold,
        fontSize: FontSize.md,
        color: Colors.textPrimary,
    },

    navButtonTextPrimary: {
        color: Colors.primary,
    },

    result_text: {
        fontFamily: FontFamily.bold,
        color: Colors.textPrimary,
        fontSize: 24,
    },

    img_congraz: {
        width: 100,
        height: 100,
    },

    scoreText: (isPass) => {
        return {
          fontSize: 22,
          color: isPass ? Colors.success : Colors.error,
        }
    },

}));
