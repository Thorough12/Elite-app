import { useWindowDimensions , Platform} from "react-native";

export const useDimensions = () => {
  const { width, height, fontScale ,scale} = useWindowDimensions();
  const BASE_WIDTH = Platform.OS === 'android' ? 375 : 393;
  const BASE_HEIGHT = Platform.OS === 'android' ? 812 : 852;

  console.log('sca',scale);

  return {
    // Screen type detection
    isSmallPhone: width < 375,
    isPhone: width < 768,
    isTablet: width >= 768 && width < 1024,
    isLarge: width >= 1024,
    isPortrait: height > width,
    isLandscape: width > height,

    // Scaling functions
    scaleSize: (size: number) => (width / BASE_WIDTH) * size,
    scaleVerticalSize: (size: number) => (height / BASE_HEIGHT) * size,
    scaleFont: (size: number) => {
      const scaleFactor = Math.min(width / BASE_WIDTH, height / BASE_HEIGHT);
      return Math.round(size * scaleFactor);
    },
    scaleWidth: (percent: number) => (width * percent) / 100,
    scaleHeight: (percent: number) => (height * percent) / 100,

    // Export the useWindowDimension Return Values
    screenWidth: width,
    screenHeight: height,
    fontScale,
  };
};


// ------------usage-----------

//   const styles = StyleSheet.create({
//   box: {flex: 1},
//   container: {
//     flex: 1,
//     backgroundColor: '#f5f5f5',
//     padding: responsive.padding(10),
//   },
//   headerText: {
//     fontSize: responsive.fontSize(22),
//     fontWeight: 'bold',
//     marginBottom: responsive.margin(20),
//     textAlign: 'center',
//   },
//   bannerImage: {
//     width: '94%',
//     alignSelf: 'center',
//     height: responsive.height(150),
//     borderRadius: responsive.borderRadius(10),
//     marginBottom: responsive.margin(20),
//   },
//   sectionHeading: {
//     fontSize: responsive.fontSize(18),
//     fontWeight: 'bold',
//     marginBottom: responsive.margin(10),
//     marginTop: responsive.margin(20),
//   },
//   categoriesContainer: {
//     marginBottom: responsive.margin(20),
//   },
//   categoryItem: {
//     backgroundColor: '#007bff',
//     paddingVertical: responsive.padding(8),
//     paddingHorizontal: responsive.padding(15),
//     marginRight: responsive.margin(10),
//     borderRadius: responsive.borderRadius(10),
//   },
//   categoryText: {
//     fontSize: responsive.fontSize(14),
//     color: '#fff',
//   },
//   trendingItemsContainer: {
//     marginBottom: responsive.margin(20),
