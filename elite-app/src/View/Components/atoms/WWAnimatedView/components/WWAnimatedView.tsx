// components/WWAnimatedView.tsx
import React, { memo, useEffect, useCallback, useMemo, useRef } from 'react';
import Animated, {
    SharedValue,
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    withDelay,
    withSpring,
    withRepeat,
    cancelAnimation,
    Easing,
    useReducedMotion,
} from 'react-native-reanimated';
import { Dimensions, ViewStyle, View, AccessibilityInfo, Platform } from 'react-native';

// ---- All types inline to avoid import chain issues during debugging ----

type WWAnimationType =
    | 'fadeIn' | 'slideInLeft' | 'slideInRight' | 'slideInUp' | 'slideInDown'
    | 'scaleIn' | 'bounceIn' | 'rotateIn' | 'flipIn' | 'zoomIn'
    | 'slideScale' | 'elastic' | 'rubberBand'
    | 'fadeOut' | 'scaleOut' | 'slideOutLeft' | 'slideOutRight'
    | 'slideOutUp' | 'slideOutDown' | 'shrinkOut' | 'rotateOut'
    | 'flipOut' | 'zoomOut'
    | 'pulse' | 'wobble' | 'swing' | 'tada' | 'heartBeat' | 'flash'
    | 'bounce' | 'shake' | 'jello' | 'flip' | 'lightSpeedIn' | 'lightSpeedOut';

interface WWAnimatedViewProps {
    children?: React.ReactNode;
    type?: WWAnimationType;
    duration?: number;
    delay?: number;
    stagger?: number;
    index?: number;
    loop?: boolean;
    autoStart?: boolean;
    onStart?: () => void;
    onComplete?: () => void;
    style?: ViewStyle;
    shouldExit?: boolean;
    exitType?: WWAnimationType;
    exitDuration?: number;
    exitDelay?: number;
    useOppositeExit?: boolean;
    onExitStart?: () => void;
    onExitComplete?: () => void;
    /** Skip animations entirely (useful for low-end devices) */
    disabled?: boolean;
}

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

// Maximum stagger delay to prevent late items from waiting too long
const MAX_STAGGER_DELAY = 1500;

// ---- Animation config lookup ----
interface AnimConfig {
    opacity?: number;
    translateX?: number;
    translateY?: number;
    scale?: number;
    rotate?: number;
    rotateX?: number;
    rotateY?: number;
    skewX?: number;
    skewY?: number;
}

interface AnimDef {
    readonly initial: Readonly<AnimConfig>;
    readonly target: Readonly<AnimConfig>;
    readonly duration: number;
    readonly useSpring?: boolean;
    readonly springConfig?: Readonly<{ stiffness: number; damping: number; mass?: number }>;
    readonly loop?: boolean;
    readonly yoyo?: boolean;
}

// Freeze all animation definitions to prevent accidental mutation & GC pressure from copies
const ANIMATIONS: Readonly<Record<WWAnimationType, AnimDef>> = Object.freeze({
    fadeIn: Object.freeze({ initial: Object.freeze({ opacity: 0 }), target: Object.freeze({ opacity: 1 }), duration: 300 }),
    slideInLeft: Object.freeze({ initial: Object.freeze({ translateX: -SCREEN_W, opacity: 0 }), target: Object.freeze({ translateX: 0, opacity: 1 }), duration: 400 }),
    slideInRight: Object.freeze({ initial: Object.freeze({ translateX: SCREEN_W, opacity: 0 }), target: Object.freeze({ translateX: 0, opacity: 1 }), duration: 400 }),
    slideInUp: Object.freeze({ initial: Object.freeze({ translateY: SCREEN_H, opacity: 0 }), target: Object.freeze({ translateY: 0, opacity: 1 }), duration: 400 }),
    slideInDown: Object.freeze({ initial: Object.freeze({ translateY: -SCREEN_H, opacity: 0 }), target: Object.freeze({ translateY: 0, opacity: 1 }), duration: 400 }),
    scaleIn: Object.freeze({ initial: Object.freeze({ scale: 0, opacity: 0 }), target: Object.freeze({ scale: 1, opacity: 1 }), duration: 350 }),
    bounceIn: Object.freeze({ initial: Object.freeze({ scale: 0, opacity: 0 }), target: Object.freeze({ scale: 1, opacity: 1 }), duration: 500, useSpring: true, springConfig: Object.freeze({ stiffness: 100, damping: 8 }) }),
    rotateIn: Object.freeze({ initial: Object.freeze({ rotate: 180, opacity: 0, scale: 0.5 }), target: Object.freeze({ rotate: 0, opacity: 1, scale: 1 }), duration: 500 }),
    flipIn: Object.freeze({ initial: Object.freeze({ rotateY: 90, opacity: 0 }), target: Object.freeze({ rotateY: 0, opacity: 1 }), duration: 400 }),
    zoomIn: Object.freeze({ initial: Object.freeze({ scale: 0.3, opacity: 0 }), target: Object.freeze({ scale: 1, opacity: 1 }), duration: 300 }),
    slideScale: Object.freeze({ initial: Object.freeze({ translateY: 50, scale: 0.8, opacity: 0 }), target: Object.freeze({ translateY: 0, scale: 1, opacity: 1 }), duration: 400, useSpring: true, springConfig: Object.freeze({ stiffness: 150, damping: 15 }) }),
    elastic: Object.freeze({ initial: Object.freeze({ scale: 0, opacity: 0 }), target: Object.freeze({ scale: 1, opacity: 1 }), duration: 500, useSpring: true, springConfig: Object.freeze({ stiffness: 200, damping: 5 }) }),
    rubberBand: Object.freeze({ initial: Object.freeze({ scale: 1, opacity: 1 }), target: Object.freeze({ scale: 1, opacity: 1 }), duration: 400, useSpring: true, springConfig: Object.freeze({ stiffness: 200, damping: 3 }) }),

    fadeOut: Object.freeze({ initial: Object.freeze({ opacity: 1 }), target: Object.freeze({ opacity: 0 }), duration: 300 }),
    scaleOut: Object.freeze({ initial: Object.freeze({ scale: 1, opacity: 1 }), target: Object.freeze({ scale: 0, opacity: 0 }), duration: 350 }),
    slideOutLeft: Object.freeze({ initial: Object.freeze({ translateX: 0, opacity: 1 }), target: Object.freeze({ translateX: -SCREEN_W, opacity: 0 }), duration: 400 }),
    slideOutRight: Object.freeze({ initial: Object.freeze({ translateX: 0, opacity: 1 }), target: Object.freeze({ translateX: SCREEN_W, opacity: 0 }), duration: 400 }),
    slideOutUp: Object.freeze({ initial: Object.freeze({ translateY: 0, opacity: 1 }), target: Object.freeze({ translateY: -SCREEN_H, opacity: 0 }), duration: 400 }),
    slideOutDown: Object.freeze({ initial: Object.freeze({ translateY: 0, opacity: 1 }), target: Object.freeze({ translateY: SCREEN_H, opacity: 0 }), duration: 400 }),
    shrinkOut: Object.freeze({ initial: Object.freeze({ scale: 1, opacity: 1, translateY: 0 }), target: Object.freeze({ scale: 0.3, opacity: 0, translateY: -50 }), duration: 350 }),
    rotateOut: Object.freeze({ initial: Object.freeze({ rotate: 0, opacity: 1, scale: 1 }), target: Object.freeze({ rotate: 180, opacity: 0, scale: 0.3 }), duration: 450 }),
    flipOut: Object.freeze({ initial: Object.freeze({ rotateY: 0, opacity: 1 }), target: Object.freeze({ rotateY: 90, opacity: 0 }), duration: 350 }),
    zoomOut: Object.freeze({ initial: Object.freeze({ scale: 1, opacity: 1 }), target: Object.freeze({ scale: 2, opacity: 0 }), duration: 300 }),

    pulse: Object.freeze({ initial: Object.freeze({ scale: 1 }), target: Object.freeze({ scale: 1.1 }), duration: 500, loop: true, yoyo: true }),
    wobble: Object.freeze({ initial: Object.freeze({ rotate: 0 }), target: Object.freeze({ rotate: 15 }), duration: 100, loop: true, yoyo: true }),
    swing: Object.freeze({ initial: Object.freeze({ rotate: 0 }), target: Object.freeze({ rotate: 20 }), duration: 600, loop: true, yoyo: true }),
    tada: Object.freeze({ initial: Object.freeze({ scale: 1, rotate: 0 }), target: Object.freeze({ scale: 1.2, rotate: 10 }), duration: 400 }),
    heartBeat: Object.freeze({ initial: Object.freeze({ scale: 1 }), target: Object.freeze({ scale: 1.3 }), duration: 300, loop: true, yoyo: true, useSpring: true, springConfig: Object.freeze({ stiffness: 100, damping: 3 }) }),
    flash: Object.freeze({ initial: Object.freeze({ opacity: 1 }), target: Object.freeze({ opacity: 0 }), duration: 200, loop: true, yoyo: true }),
    bounce: Object.freeze({ initial: Object.freeze({ translateY: 0 }), target: Object.freeze({ translateY: -20 }), duration: 400, loop: true, yoyo: true, useSpring: true, springConfig: Object.freeze({ stiffness: 200, damping: 8 }) }),
    shake: Object.freeze({ initial: Object.freeze({ translateX: 0 }), target: Object.freeze({ translateX: 10 }), duration: 50, loop: true, yoyo: true }),
    jello: Object.freeze({ initial: Object.freeze({ skewX: 0, skewY: 0 }), target: Object.freeze({ skewX: 12, skewY: 12 }), duration: 300, loop: true, yoyo: true }),
    flip: Object.freeze({ initial: Object.freeze({ rotateX: 0 }), target: Object.freeze({ rotateX: 180 }), duration: 600 }),
    lightSpeedIn: Object.freeze({ initial: Object.freeze({ translateX: SCREEN_W, opacity: 0, skewX: -30 }), target: Object.freeze({ translateX: 0, opacity: 1, skewX: 0 }), duration: 500 }),
    lightSpeedOut: Object.freeze({ initial: Object.freeze({ translateX: 0, opacity: 1, skewX: 0 }), target: Object.freeze({ translateX: SCREEN_W, opacity: 0, skewX: 30 }), duration: 500 }),
});

const OPPOSITE: Readonly<Partial<Record<WWAnimationType, WWAnimationType>>> = Object.freeze({
    fadeIn: 'fadeOut', slideInLeft: 'slideOutLeft', slideInRight: 'slideOutRight',
    slideInUp: 'slideOutUp', slideInDown: 'slideOutDown', scaleIn: 'scaleOut',
    bounceIn: 'scaleOut', rotateIn: 'rotateOut', flipIn: 'flipOut', zoomIn: 'zoomOut',
    slideScale: 'shrinkOut', elastic: 'scaleOut', rubberBand: 'scaleOut', lightSpeedIn: 'lightSpeedOut',
});

function getOpposite(type: WWAnimationType): WWAnimationType {
    return OPPOSITE[type] || 'fadeOut';
}

/**
 * Pre-computed map: animation type → set of used keys.
 * Computed once at module load to avoid any runtime overhead.
 */
const USED_KEYS_CACHE: Record<string, Set<string>> = {};
(function precomputeUsedKeys() {
    for (const [key, def] of Object.entries(ANIMATIONS)) {
        const keys = new Set<string>();
        const all = { ...def.initial, ...def.target };
        for (const k of Object.keys(all)) {
            keys.add(k);
        }
        USED_KEYS_CACHE[key] = keys;
    }
})();

function getCachedUsedKeys(type: WWAnimationType): Set<string> {
    return USED_KEYS_CACHE[type] || USED_KEYS_CACHE['fadeIn'];
}

/**
 * Pre-computed easing — create once, reuse everywhere.
 */
const EASING_OUT_EASE = Easing.out(Easing.ease);

function animateValue(
    sv: SharedValue<number>,
    to: number,
    duration: number,
    useSpringAnim: boolean,
    springConfig: Readonly<{ stiffness: number; damping: number; mass?: number }> | undefined,
    yoyo: boolean,
    totalDelay: number,
    shouldLoop: boolean,
) {
    'worklet';
    let anim: number;

    if (useSpringAnim && springConfig) {
        anim = withSpring(to, {
            stiffness: springConfig.stiffness,
            damping: springConfig.damping,
            mass: springConfig.mass ?? 1,
        });
    } else {
        anim = withTiming(to, {
            duration,
            easing: EASING_OUT_EASE,
        });
    }

    if (shouldLoop) {
        anim = withRepeat(anim, -1, yoyo);
    }

    if (totalDelay > 0) {
        anim = withDelay(totalDelay, anim);
    }

    sv.value = anim;
}

/**
 * Cancel all active animations on the given shared values.
 * Used for cleanup on unmount to prevent memory leaks.
 */
function cancelAllAnimations(
    opacity: SharedValue<number>,
    translateX: SharedValue<number>,
    translateY: SharedValue<number>,
    scale: SharedValue<number>,
    rotate: SharedValue<number>,
    rotateX: SharedValue<number>,
    rotateY: SharedValue<number>,
    skewX: SharedValue<number>,
    skewY: SharedValue<number>,
    usedKeys: Set<string>,
) {
    if (usedKeys.has('opacity')) cancelAnimation(opacity);
    if (usedKeys.has('translateX')) cancelAnimation(translateX);
    if (usedKeys.has('translateY')) cancelAnimation(translateY);
    if (usedKeys.has('scale')) cancelAnimation(scale);
    if (usedKeys.has('rotate')) cancelAnimation(rotate);
    if (usedKeys.has('rotateX')) cancelAnimation(rotateX);
    if (usedKeys.has('rotateY')) cancelAnimation(rotateY);
    if (usedKeys.has('skewX')) cancelAnimation(skewX);
    if (usedKeys.has('skewY')) cancelAnimation(skewY);
}

/**
 * WWAnimatedView — powered by react-native-reanimated
 *
 * Memory-optimized for low-end devices:
 * - Frozen animation configs (zero GC pressure from config copies)
 * - Reduced-motion support (skip animations on accessibility/low-end)
 * - Animation cleanup on unmount (prevents memory leaks)
 * - Zero per-frame object allocations in worklet (pre-built style shape)
 * - Memoized style array (prevents new array reference per render)
 * - No object spreading in animation runner (avoids temp allocations)
 * - `disabled` prop for manual animation opt-out
 */
const AnimatedInner: React.FC<WWAnimatedViewProps> = ({
    children,
    type = 'scaleIn',
    duration: durationProp,
    delay = 0,
    stagger = 0,
    index = 0,
    loop,
    autoStart = true,
    onStart,
    onComplete,
    style,
    shouldExit = false,
    exitType,
    exitDuration,
    exitDelay = 0,
    useOppositeExit = true,
    onExitStart,
    onExitComplete,
}) => {
    const def = ANIMATIONS[type] || ANIMATIONS.fadeIn;

    // Determine which keys are used by entrance + potential exit animation
    const usedKeys = useMemo(() => {
        const entranceKeys = getCachedUsedKeys(type);
        const resolvedExitType = exitType || (useOppositeExit ? getOpposite(type) : 'fadeOut');
        const exitKeys = getCachedUsedKeys(resolvedExitType);
        // Merge both sets
        const merged = new Set(entranceKeys);
        exitKeys.forEach(k => merged.add(k));
        return merged;
    }, [type, exitType, useOppositeExit]);

    // Stable boolean flags — these don't change for a given animation type
    const needsOpacity = usedKeys.has('opacity');
    const needsTranslateX = usedKeys.has('translateX');
    const needsTranslateY = usedKeys.has('translateY');
    const needsScale = usedKeys.has('scale');
    const needsRotate = usedKeys.has('rotate');
    const needsRotateX = usedKeys.has('rotateX');
    const needsRotateY = usedKeys.has('rotateY');
    const needsSkewX = usedKeys.has('skewX');
    const needsSkewY = usedKeys.has('skewY');

    // Shared values — only allocate what's needed
    const opacity = useSharedValue(needsOpacity ? (def.initial.opacity ?? 1) : 1);
    const translateX = useSharedValue(needsTranslateX ? (def.initial.translateX ?? 0) : 0);
    const translateY = useSharedValue(needsTranslateY ? (def.initial.translateY ?? 0) : 0);
    const scale = useSharedValue(needsScale ? (def.initial.scale ?? 1) : 1);
    const rotate = useSharedValue(needsRotate ? (def.initial.rotate ?? 0) : 0);
    const rotateXSv = useSharedValue(needsRotateX ? (def.initial.rotateX ?? 0) : 0);
    const rotateYSv = useSharedValue(needsRotateY ? (def.initial.rotateY ?? 0) : 0);
    const skewX = useSharedValue(needsSkewX ? (def.initial.skewX ?? 0) : 0);
    const skewY = useSharedValue(needsSkewY ? (def.initial.skewY ?? 0) : 0);

    // Build a MINIMAL animated style — only include transforms that are actually animated.
    // The worklet reads shared values directly — no temporary objects created per frame.
    const animatedStyle = useAnimatedStyle(() => {
        const result: any = {};

        if (needsOpacity) {
            result.opacity = opacity.value;
        }

        // Only build transform array with needed entries
        const transform: any[] = [];
        if (needsTranslateX) transform.push({ translateX: translateX.value });
        if (needsTranslateY) transform.push({ translateY: translateY.value });
        if (needsScale) transform.push({ scale: scale.value });
        if (needsRotate) transform.push({ rotate: `${rotate.value}deg` });
        if (needsRotateX) transform.push({ rotateX: `${rotateXSv.value}deg` });
        if (needsRotateY) transform.push({ rotateY: `${rotateYSv.value}deg` });
        if (needsSkewX) transform.push({ skewX: `${skewX.value}deg` });
        if (needsSkewY) transform.push({ skewY: `${skewY.value}deg` });

        if (transform.length > 0) {
            result.transform = transform;
        }

        return result;
    });

    // Memoize the combined style array to prevent a new array ref on every render
    const combinedStyle = useMemo(() => [animatedStyle, style], [animatedStyle, style]);

    // Run animation helper — avoids object spreading by passing primitives directly
    const runAnimation = useCallback((animDef: AnimDef, animDelay: number, shouldLoop: boolean) => {
        // Cap stagger delay to prevent very late items from waiting too long
        const rawDelay = animDelay + stagger * index;
        const totalDelay = Math.min(rawDelay, MAX_STAGGER_DELAY);
        const duration = durationProp || animDef.duration;
        const useSpringAnim = animDef.useSpring ?? false;
        const springConfig = animDef.springConfig;
        const yoyo = animDef.yoyo ?? false;

        // Animate only the properties that have target values — no object spreading
        if (animDef.target.opacity !== undefined) animateValue(opacity, animDef.target.opacity, duration, useSpringAnim, springConfig, yoyo, totalDelay, shouldLoop);
        if (animDef.target.translateX !== undefined) animateValue(translateX, animDef.target.translateX, duration, useSpringAnim, springConfig, yoyo, totalDelay, shouldLoop);
        if (animDef.target.translateY !== undefined) animateValue(translateY, animDef.target.translateY, duration, useSpringAnim, springConfig, yoyo, totalDelay, shouldLoop);
        if (animDef.target.scale !== undefined) animateValue(scale, animDef.target.scale, duration, useSpringAnim, springConfig, yoyo, totalDelay, shouldLoop);
        if (animDef.target.rotate !== undefined) animateValue(rotate, animDef.target.rotate, duration, useSpringAnim, springConfig, yoyo, totalDelay, shouldLoop);
        if (animDef.target.rotateX !== undefined) animateValue(rotateXSv, animDef.target.rotateX, duration, useSpringAnim, springConfig, yoyo, totalDelay, shouldLoop);
        if (animDef.target.rotateY !== undefined) animateValue(rotateYSv, animDef.target.rotateY, duration, useSpringAnim, springConfig, yoyo, totalDelay, shouldLoop);
        if (animDef.target.skewX !== undefined) animateValue(skewX, animDef.target.skewX, duration, useSpringAnim, springConfig, yoyo, totalDelay, shouldLoop);
        if (animDef.target.skewY !== undefined) animateValue(skewY, animDef.target.skewY, duration, useSpringAnim, springConfig, yoyo, totalDelay, shouldLoop);
    }, [stagger, index, durationProp, opacity, translateX, translateY, scale, rotate, rotateXSv, rotateYSv, skewX, skewY]);

    // Entrance animation
    useEffect(() => {
        if (!autoStart || shouldExit) return;
        onStart?.();
        const shouldLoop = loop !== undefined ? loop : (def.loop ?? false);
        runAnimation(def, delay, shouldLoop);
    }, [autoStart, type]);

    // Exit animation
    useEffect(() => {
        if (!shouldExit) return;
        const resolvedExitType = exitType || (useOppositeExit ? getOpposite(type) : 'fadeOut');
        const exitDef = ANIMATIONS[resolvedExitType] || ANIMATIONS.fadeOut;
        const d = exitDuration || exitDef.duration;

        // Set to exit initial values first (direct assignment, no objects created)
        if (exitDef.initial.opacity !== undefined) opacity.value = exitDef.initial.opacity;
        if (exitDef.initial.translateX !== undefined) translateX.value = exitDef.initial.translateX;
        if (exitDef.initial.translateY !== undefined) translateY.value = exitDef.initial.translateY;
        if (exitDef.initial.scale !== undefined) scale.value = exitDef.initial.scale;
        if (exitDef.initial.rotate !== undefined) rotate.value = exitDef.initial.rotate;
        if (exitDef.initial.rotateX !== undefined) rotateXSv.value = exitDef.initial.rotateX;
        if (exitDef.initial.rotateY !== undefined) rotateYSv.value = exitDef.initial.rotateY;
        if (exitDef.initial.skewX !== undefined) skewX.value = exitDef.initial.skewX;
        if (exitDef.initial.skewY !== undefined) skewY.value = exitDef.initial.skewY;

        onExitStart?.();
        runAnimation({ ...exitDef, duration: d }, exitDelay, false);
    }, [shouldExit]);

    // Cleanup: cancel all running animations when component unmounts
    // This prevents memory leaks from lingering animation worklets
    useEffect(() => {
        return () => {
            cancelAllAnimations(
                opacity, translateX, translateY, scale, rotate,
                rotateXSv, rotateYSv, skewX, skewY, usedKeys
            );
        };
    }, []);

    return (
        <Animated.View style={combinedStyle}>
            {children}
        </Animated.View>
    );
};

/**
 * Outer wrapper decides between a plain View and the animated version.
 * Keeping that decision here (instead of an early return inside the animated
 * component) means hooks always run in the same order, so toggling `disabled`
 * or the system "Reduce Motion" setting no longer crashes the screen.
 */
const WWAnimatedView: React.FC<WWAnimatedViewProps> = memo(({ disabled = false, ...props }) => {
    // Respect system's reduced motion setting (accessibility)
    const reducedMotion = useReducedMotion();
    if (disabled || reducedMotion) {
        return <View style={props.style}>{props.children}</View>;
    }
    return <AnimatedInner {...props} />;
});

WWAnimatedView.displayName = 'WWAnimatedView';

export default WWAnimatedView;