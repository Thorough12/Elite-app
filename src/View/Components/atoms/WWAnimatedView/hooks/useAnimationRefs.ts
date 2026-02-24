// hooks/useAnimationRefs.ts
import { useSharedValue } from 'react-native-reanimated';
import { AnimationRefs, WWAnimationConfig } from '../types/animation.types';

/**
 * Custom hook to manage animation references using reanimated shared values
 */
export const useAnimationRefs = (initialConfig: WWAnimationConfig): AnimationRefs => {
    const opacity = useSharedValue(initialConfig.initial.opacity ?? 1);
    const translateX = useSharedValue(initialConfig.initial.translateX ?? 0);
    const translateY = useSharedValue(initialConfig.initial.translateY ?? 0);
    const scale = useSharedValue(initialConfig.initial.scale ?? 1);
    const rotate = useSharedValue(initialConfig.initial.rotate ?? 0);
    const rotateX = useSharedValue(initialConfig.initial.rotateX ?? 0);
    const rotateY = useSharedValue(initialConfig.initial.rotateY ?? 0);
    const skewX = useSharedValue(initialConfig.initial.skewX ?? 0);
    const skewY = useSharedValue(initialConfig.initial.skewY ?? 0);

    return {
        opacity,
        translateX,
        translateY,
        scale,
        rotate,
        rotateX,
        rotateY,
        skewX,
        skewY,
    };
};