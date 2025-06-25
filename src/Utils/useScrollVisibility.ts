import { useRef, useState } from 'react';
import { Animated } from 'react-native';

const TAB_BAR_HEIGHT = 50; // You can adjust this to match your tab bar's actual height (including space)

export const useScrollVisibility = () => {
  const scrollY = useRef(new Animated.Value(0)).current;
  const [isContentVisible, setIsContentVisible] = useState(true);
  const lastScrollY = useRef(0);
  const animatedHeight = useRef(new Animated.Value(TAB_BAR_HEIGHT)).current;
  const animatedOpacity = useRef(new Animated.Value(1)).current;

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    {
      useNativeDriver: false,
      listener: (event: any) => {
        const currentScrollY = event.nativeEvent.contentOffset.y;
        const isScrollingUp = currentScrollY < lastScrollY.current;
        const isScrollingDown = currentScrollY > lastScrollY.current;
        
        // Only trigger visibility change if scroll difference is significant
        if (Math.abs(currentScrollY - lastScrollY.current) > 10) {
          if (isScrollingUp && !isContentVisible) {
            setIsContentVisible(true);
            Animated.parallel([
              Animated.timing(animatedHeight, {
                toValue: TAB_BAR_HEIGHT,
                duration: 200,
                useNativeDriver: false,
              }),
              Animated.timing(animatedOpacity, {
                toValue: 1,
                duration: 200,
                useNativeDriver: false,
              }),
            ]).start();
          } else if (isScrollingDown && isContentVisible) {
            setIsContentVisible(false);
            Animated.parallel([
              Animated.timing(animatedHeight, {
                toValue: 0,
                duration: 200,
                useNativeDriver: false,
              }),
              Animated.timing(animatedOpacity, {
                toValue: 0,
                duration: 200,
                useNativeDriver: false,
              }),
            ]).start();
          }
        }
        
        lastScrollY.current = currentScrollY;
      },
    }
  );

  const getAnimatedStyle = () => ({
    opacity: animatedOpacity,
    height: animatedHeight,
    overflow: 'hidden' as 'hidden',
  });

  return {
    handleScroll,
    getAnimatedStyle,
    isContentVisible,
  };
}; 