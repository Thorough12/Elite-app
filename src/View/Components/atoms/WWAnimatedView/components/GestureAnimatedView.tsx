// components/GestureAnimatedView.tsx
import React, { memo, useMemo } from 'react';
import { View, PanResponder, Dimensions, StyleSheet, ViewStyle } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    withSpring,
    runOnJS,
} from 'react-native-reanimated';
import { WWAnimationType } from '../types/animation.types';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface GestureAnimatedViewProps {
    children: React.ReactNode;
    onSwipeLeft?: () => void;
    onSwipeRight?: () => void;
    onSwipeUp?: () => void;
    onSwipeDown?: () => void;
    swipeThreshold?: number;
    enablePan?: boolean;
    enablePinch?: boolean;
    onPinch?: (scale: number) => void;
    onPan?: (x: number, y: number) => void;
    style?: ViewStyle;
    animateOnGesture?: WWAnimationType;
    swipeAnimationType?: WWAnimationType;
}

/**
 * Enhanced animated view with gesture support (reanimated)
 */
const GestureAnimatedView: React.FC<GestureAnimatedViewProps> = memo(({
    children,
    onSwipeLeft,
    onSwipeRight,
    onSwipeUp,
    onSwipeDown,
    swipeThreshold = 50,
    enablePan = false,
    enablePinch = false,
    onPinch,
    onPan,
    style = {},
    animateOnGesture,
    swipeAnimationType,
}) => {
    const translateX = useSharedValue(0);
    const translateY = useSharedValue(0);
    const scale = useSharedValue(1);
    const opacity = useSharedValue(1);

    const resetValues = () => {
        translateX.value = 0;
        translateY.value = 0;
        opacity.value = 1;
    };

    const performSwipeAnimation = (direction: 'left' | 'right' | 'up' | 'down') => {
        switch (direction) {
            case 'left':
                translateX.value = withTiming(-screenWidth, { duration: 300 });
                break;
            case 'right':
                translateX.value = withTiming(screenWidth, { duration: 300 });
                break;
            case 'up':
                translateY.value = withTiming(-screenHeight, { duration: 300 });
                break;
            case 'down':
                translateY.value = withTiming(screenHeight, { duration: 300 });
                break;
        }

        opacity.value = withTiming(0, { duration: 300 }, () => {
            'worklet';
            runOnJS(resetValues)();
        });
    };

    const returnToOriginal = () => {
        translateX.value = withSpring(0, { stiffness: 100, damping: 8 });
        translateY.value = withSpring(0, { stiffness: 100, damping: 8 });
        opacity.value = withTiming(1, { duration: 200 });
    };

    // Pan responder for gesture handling
    const panResponder = useMemo(() => {
        return PanResponder.create({
            onMoveShouldSetPanResponder: () => true,
            onPanResponderGrant: () => {
                // Start gesture
                if (animateOnGesture) {
                    // Could trigger entrance animation
                }
            },
            onPanResponderMove: (evt, gestureState) => {
                if (enablePan) {
                    translateX.value = gestureState.dx;
                    translateY.value = gestureState.dy;
                    onPan?.(gestureState.dx, gestureState.dy);
                }

                // Calculate opacity based on distance (for swipe preview)
                const distance = Math.sqrt(
                    gestureState.dx * gestureState.dx + gestureState.dy * gestureState.dy
                );
                const maxDistance = screenWidth / 2;
                const newOpacity = Math.max(0.3, 1 - (distance / maxDistance));
                opacity.value = newOpacity;
            },
            onPanResponderRelease: (evt, gestureState) => {
                const { dx, dy } = gestureState;

                // Check for swipe gestures
                if (Math.abs(dx) > swipeThreshold || Math.abs(dy) > swipeThreshold) {
                    if (Math.abs(dx) > Math.abs(dy)) {
                        // Horizontal swipe
                        if (dx > 0) {
                            onSwipeRight?.();
                            performSwipeAnimation('right');
                        } else {
                            onSwipeLeft?.();
                            performSwipeAnimation('left');
                        }
                    } else {
                        // Vertical swipe
                        if (dy > 0) {
                            onSwipeDown?.();
                            performSwipeAnimation('down');
                        } else {
                            onSwipeUp?.();
                            performSwipeAnimation('up');
                        }
                    }
                } else {
                    // Return to original position
                    returnToOriginal();
                }
            },
        });
    }, [
        enablePan,
        swipeThreshold,
        onSwipeLeft,
        onSwipeRight,
        onSwipeUp,
        onSwipeDown,
        onPan,
        animateOnGesture,
    ]);

    const animatedStyle = useAnimatedStyle(() => {
        'worklet';
        return {
            opacity: opacity.value,
            transform: [
                { translateX: translateX.value },
                { translateY: translateY.value },
                { scale: scale.value },
            ],
        };
    });

    return (
        <View style={styles.container}>
            <Animated.View
                style={[animatedStyle, style]}
                {...panResponder.panHandlers}
            >
                {children}
            </Animated.View>
        </View>
    );
});

GestureAnimatedView.displayName = 'GestureAnimatedView';

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});

export default GestureAnimatedView;