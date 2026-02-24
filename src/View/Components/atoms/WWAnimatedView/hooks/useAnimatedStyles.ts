// hooks/useAnimatedStyles.ts
import { useAnimatedStyle } from 'react-native-reanimated';
import { AnimationRefs } from '../types/animation.types';

/**
 * Custom hook to generate animated styles from animation refs (reanimated)
 */
export const useAnimatedStyles = (refs: AnimationRefs) => {
    return useAnimatedStyle(() => {
        'worklet';
        return {
            opacity: refs.opacity.value,
            transform: [
                { translateX: refs.translateX.value },
                { translateY: refs.translateY.value },
                { scale: refs.scale.value },
                { rotate: `${refs.rotate.value}deg` },
                { rotateX: `${refs.rotateX.value}deg` },
                { rotateY: `${refs.rotateY.value}deg` },
                { skewX: `${refs.skewX.value}deg` },
                { skewY: `${refs.skewY.value}deg` },
            ],
        };
    });
};