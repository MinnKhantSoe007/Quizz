import { FontFamily, themed } from '../../theme/theme';

// Must match expo-splash-screen's imageWidth in app.json, so the hand-off from the system splash is invisible.
const LOGO = 240;
const RING = 134;

export const useStyles = themed((Colors) => ({

  // No safe area: the system splash centres its logo on the whole screen.
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background
  },

  logo: {
    width: LOGO,
    height: LOGO,
  },

  ring: {
    position: 'absolute',
    width: RING,
    height: RING,
    borderRadius: RING / 2,
    borderWidth: 2,
    borderColor: Colors.primary,
  },

  wordmark: {
    position: 'absolute',
    top: '50%',
    marginTop: 55,
    flexDirection: 'row',
  },

  letter: {
    fontFamily: FontFamily.bold,
    fontSize: 39,
    color: Colors.textPrimary,
  },

  accent: {
    color: Colors.primary,
  },

  dots: {
    position: 'absolute',
    bottom: '12%',
    flexDirection: 'row',
    gap: 10,
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },

}));
