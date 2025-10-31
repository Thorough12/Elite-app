// import {useEffect, useState} from 'react';
// import {Dimensions, PixelRatio} from 'react-native';

// export const useResponsive = () => {
//   const [screenWidth, setScreenWidth] = useState<number>(
//     Dimensions.get('window').width,
//   );
//   const [screenHeight, setScreenHeight] = useState<number>(
//     Dimensions.get('window').height,
//   );
//   const [isPortrait, setIsPortrait] = useState<boolean>(
//     Dimensions.get('window').height >= Dimensions.get('window').width,
//   );

//   useEffect(() => {
//     const event_listner = Dimensions.addEventListener(
//       'change',
//       newDimensions => {
//         // Retrieve and save new dimensions
//         const curr_screen_width = newDimensions.window.width;
//         const curr_screen_height = newDimensions.window.height;

//         setScreenWidth(curr_screen_width);
//         setScreenHeight(curr_screen_height);
//         setIsPortrait(curr_screen_height >= curr_screen_width);
//       },
//     );
//     return () => event_listner.remove();
//   }, []);

//   const wp = (width: number) => {
//     // Use PixelRatio.roundToNearestPixel method in order to round the layout
//     // size (dp) to the nearest one that correspons to an integer number of pixels.
//     return PixelRatio.roundToNearestPixel((screenWidth * width) / 100);
//   };

//   const hp = (height: number) => {
//     // Use PixelRatio.roundToNearestPixel method in order to round the layout
//     // size (dp) to the nearest one that correspons to an integer number of pixels.
//     return PixelRatio.roundToNearestPixel((screenHeight * height) / 100);
//   };

//   return {wp, hp, isPortrait, screenWidth, screenHeight};
// };

import {useEffect, useState} from 'react';
import {Dimensions, PixelRatio, ScaledSize} from 'react-native';

export interface ResponsiveData {
  wp: (width: number) => number;
  hp: (height: number) => number;
  isPortrait: boolean;
  screenWidth: number;
  screenHeight: number;
  isTablet: boolean;
}

export type OrientationChangeCallback = (dimensions: ResponsiveData) => void;

export const useResponsive = (onOrientationChange?: OrientationChangeCallback) => {
  const [screenWidth, setScreenWidth] = useState<number>(
    Dimensions.get('window').width,
  );
  const [screenHeight, setScreenHeight] = useState<number>(
    Dimensions.get('window').height,
  );
  const [isPortrait, setIsPortrait] = useState<boolean>(
    Dimensions.get('window').height >= Dimensions.get('window').width,
  );
  const [isTablet, setIsTablet] = useState<boolean>(
    Math.min(Dimensions.get('window').width, Dimensions.get('window').height) >= 600,
  );

  useEffect(() => {
    const event_listener = Dimensions.addEventListener(
      'change',
      ({window}: {window: ScaledSize}) => {
        const curr_screen_width = window.width;
        const curr_screen_height = window.height;
        const curr_isPortrait = curr_screen_height >= curr_screen_width;
        const curr_isTablet = Math.min(window.width, window.height) >= 600;

        setScreenWidth(curr_screen_width);
        setScreenHeight(curr_screen_height);
        setIsPortrait(curr_isPortrait);
        setIsTablet(curr_isTablet);

        if (onOrientationChange) {
          onOrientationChange({
            wp,
            hp,
            isPortrait: curr_isPortrait,
            screenWidth: curr_screen_width,
            screenHeight: curr_screen_height,
            isTablet: curr_isTablet,
          });
        }
      },
    );

    return () => event_listener.remove();
  }, [onOrientationChange]);

  const wp = (width: number) =>
    PixelRatio.roundToNearestPixel((screenWidth * width) / 100);

  const hp = (height: number) =>
    PixelRatio.roundToNearestPixel((screenHeight * height) / 100);

  return {wp, hp, isPortrait, screenWidth, screenHeight, isTablet};
};

export const getDeviceType = (): 'small' | 'medium' | 'large' => {
  const {width} = Dimensions.get('window');
  if (width < 375) return 'small';
  if (width < 768) return 'medium';
  return 'large';
};

/**
 * Get responsive value based on device type and orientation
 * @param phonePortrait - Value for phone in portrait
 * @param phoneLandscape - Value for phone in landscape OR tablet value (if only 2 params)
 * @param tabletPortrait - Value for tablet in portrait (optional)
 * @param tabletLandscape - Value for tablet in landscape (optional)
 *
 * @example
 * // Simple: Device type only (2 params)
 * const fontSize = getResponsiveValue(14, 18);
 *
 * @example
 * // Full: Device + Orientation (4 params)
 * const fontSize = getResponsiveValue(14, 16, 18, 20);
 */
export const getResponsiveValue = <T,>(
  phonePortrait: T,
  phoneLandscape: T,
  tabletPortrait?: T,
  tabletLandscape?: T
): T => {
  const {width, height} = Dimensions.get('window');
  const tablet = Math.min(width, height) >= 600;
  const portrait = height >= width;

  // If only 2 parameters provided, use old behavior (device type only)
  if (tabletPortrait === undefined && tabletLandscape === undefined) {
    return tablet ? phoneLandscape : phonePortrait;
  }

  // Full 4-parameter behavior (device + orientation)
  if (tablet) {
    return portrait
      ? (tabletPortrait ?? phoneLandscape)
      : (tabletLandscape ?? phoneLandscape);
  } else {
    return portrait ? phonePortrait : phoneLandscape;
  }
};
