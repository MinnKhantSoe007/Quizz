import { themed } from '../../theme/theme';

export const useStyles = themed((Colors) => ({

  container: {
    flex: 1,
    backgroundColor: Colors.background
  },

  img: {
   height: 300,
   width: 300,
  },
  
  img_container: {
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 70,
  },

  activity: {
    marginTop: 50
  }

}));
