// hooks/useAnimatedStyles.ts
import { useAnimatedStyle } from 'react-native-reanimated';
import { AnimationRefs } from '../types/animation.types';

/**
 * Custom hook to generate animated styles from animation refs (reanimated).
 * Accepts optional usedKeys to build only the transforms that the animation needs.
 * Falls back to full transform array if usedKeys is not provided for backwards compatibility.
 */
export const useAnimatedStyles = (refs: AnimationRefs, usedKeys?: Set<string>) => {
    return useAnimatedStyle(() => {
        'worklet';

        // If usedKeys is provided, build minimal style
        if (usedKeys) {
            const result: any = {};

            if (usedKeys.has('opacity')) {
                result.opacity = refs.opacity.value;
            }

            const transform: any[] = [];
            if (usedKeys.has('translateX')) transform.push({ translateX: refs.translateX.value });
            if (usedKeys.has('translateY')) transform.push({ translateY: refs.translateY.value });
            if (usedKeys.has('scale')) transform.push({ scale: refs.scale.value });
            if (usedKeys.has('rotate')) transform.push({ rotate: `${refs.rotate.value}deg` });
            if (usedKeys.has('rotateX')) transform.push({ rotateX: `${refs.rotateX.value}deg` });
            if (usedKeys.has('rotateY')) transform.push({ rotateY: `${refs.rotateY.value}deg` });
            if (usedKeys.has('skewX')) transform.push({ skewX: `${refs.skewX.value}deg` });
            if (usedKeys.has('skewY')) transform.push({ skewY: `${refs.skewY.value}deg` });

            if (transform.length > 0) {
                result.transform = transform;
            }

            return result;
        }

        // Fallback: full transform array for backwards compatibility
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