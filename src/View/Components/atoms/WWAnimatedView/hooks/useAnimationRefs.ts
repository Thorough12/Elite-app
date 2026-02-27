// hooks/useAnimationRefs.ts
import { useSharedValue } from 'react-native-reanimated';
import { AnimationRefs, WWAnimationConfig } from '../types/animation.types';

/**
 * Custom hook to manage animation references using reanimated shared values.
 * When usedKeys is provided, only allocates shared values for the properties
 * that are actually used by the animation, defaulting others to identity values.
 */
export const useAnimationRefs = (initialConfig: WWAnimationConfig, usedKeys?: Set<string>): AnimationRefs => {
    const opacity = useSharedValue(
        usedKeys && !usedKeys.has('opacity') ? 1 : (initialConfig.initial.opacity ?? 1)
    );
    const translateX = useSharedValue(
        usedKeys && !usedKeys.has('translateX') ? 0 : (initialConfig.initial.translateX ?? 0)
    );
    const translateY = useSharedValue(
        usedKeys && !usedKeys.has('translateY') ? 0 : (initialConfig.initial.translateY ?? 0)
    );
    const scale = useSharedValue(
        usedKeys && !usedKeys.has('scale') ? 1 : (initialConfig.initial.scale ?? 1)
    );
    const rotate = useSharedValue(
        usedKeys && !usedKeys.has('rotate') ? 0 : (initialConfig.initial.rotate ?? 0)
    );
    const rotateX = useSharedValue(
        usedKeys && !usedKeys.has('rotateX') ? 0 : (initialConfig.initial.rotateX ?? 0)
    );
    const rotateY = useSharedValue(
        usedKeys && !usedKeys.has('rotateY') ? 0 : (initialConfig.initial.rotateY ?? 0)
    );
    const skewX = useSharedValue(
        usedKeys && !usedKeys.has('skewX') ? 0 : (initialConfig.initial.skewX ?? 0)
    );
    const skewY = useSharedValue(
        usedKeys && !usedKeys.has('skewY') ? 0 : (initialConfig.initial.skewY ?? 0)
    );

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