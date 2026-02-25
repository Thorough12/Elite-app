// components/WWAnimatedView.tsx
import React, { memo, useEffect } from 'react';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    withDelay,
    withSpring,
    withRepeat,
    Easing,
} from 'react-native-reanimated';
import { Dimensions, ViewStyle } from 'react-native';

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
}

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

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
    initial: AnimConfig;
    target: AnimConfig;
    duration: number;
    useSpring?: boolean;
    springConfig?: { stiffness: number; damping: number; mass?: number };
    loop?: boolean;
    yoyo?: boolean;
}

const ANIMATIONS: Record<WWAnimationType, AnimDef> = {
    fadeIn: { initial: { opacity: 0 }, target: { opacity: 1 }, duration: 300 },
    slideInLeft: { initial: { translateX: -SCREEN_W, opacity: 0 }, target: { translateX: 0, opacity: 1 }, duration: 400 },
    slideInRight: { initial: { translateX: SCREEN_W, opacity: 0 }, target: { translateX: 0, opacity: 1 }, duration: 400 },
    slideInUp: { initial: { translateY: SCREEN_H, opacity: 0 }, target: { translateY: 0, opacity: 1 }, duration: 400 },
    slideInDown: { initial: { translateY: -SCREEN_H, opacity: 0 }, target: { translateY: 0, opacity: 1 }, duration: 400 },
    scaleIn: { initial: { scale: 0, opacity: 0 }, target: { scale: 1, opacity: 1 }, duration: 350 },
    bounceIn: { initial: { scale: 0, opacity: 0 }, target: { scale: 1, opacity: 1 }, duration: 500, useSpring: true, springConfig: { stiffness: 100, damping: 8 } },
    rotateIn: { initial: { rotate: 180, opacity: 0, scale: 0.5 }, target: { rotate: 0, opacity: 1, scale: 1 }, duration: 500 },
    flipIn: { initial: { rotateY: 90, opacity: 0 }, target: { rotateY: 0, opacity: 1 }, duration: 400 },
    zoomIn: { initial: { scale: 0.3, opacity: 0 }, target: { scale: 1, opacity: 1 }, duration: 300 },
    slideScale: { initial: { translateY: 50, scale: 0.8, opacity: 0 }, target: { translateY: 0, scale: 1, opacity: 1 }, duration: 400, useSpring: true, springConfig: { stiffness: 150, damping: 15 } },
    elastic: { initial: { scale: 0, opacity: 0 }, target: { scale: 1, opacity: 1 }, duration: 500, useSpring: true, springConfig: { stiffness: 200, damping: 5 } },
    rubberBand: { initial: { scale: 1, opacity: 1 }, target: { scale: 1, opacity: 1 }, duration: 400, useSpring: true, springConfig: { stiffness: 200, damping: 3 } },

    fadeOut: { initial: { opacity: 1 }, target: { opacity: 0 }, duration: 300 },
    scaleOut: { initial: { scale: 1, opacity: 1 }, target: { scale: 0, opacity: 0 }, duration: 350 },
    slideOutLeft: { initial: { translateX: 0, opacity: 1 }, target: { translateX: -SCREEN_W, opacity: 0 }, duration: 400 },
    slideOutRight: { initial: { translateX: 0, opacity: 1 }, target: { translateX: SCREEN_W, opacity: 0 }, duration: 400 },
    slideOutUp: { initial: { translateY: 0, opacity: 1 }, target: { translateY: -SCREEN_H, opacity: 0 }, duration: 400 },
    slideOutDown: { initial: { translateY: 0, opacity: 1 }, target: { translateY: SCREEN_H, opacity: 0 }, duration: 400 },
    shrinkOut: { initial: { scale: 1, opacity: 1, translateY: 0 }, target: { scale: 0.3, opacity: 0, translateY: -50 }, duration: 350 },
    rotateOut: { initial: { rotate: 0, opacity: 1, scale: 1 }, target: { rotate: 180, opacity: 0, scale: 0.3 }, duration: 450 },
    flipOut: { initial: { rotateY: 0, opacity: 1 }, target: { rotateY: 90, opacity: 0 }, duration: 350 },
    zoomOut: { initial: { scale: 1, opacity: 1 }, target: { scale: 2, opacity: 0 }, duration: 300 },

    pulse: { initial: { scale: 1 }, target: { scale: 1.1 }, duration: 500, loop: true, yoyo: true },
    wobble: { initial: { rotate: 0 }, target: { rotate: 15 }, duration: 100, loop: true, yoyo: true },
    swing: { initial: { rotate: 0 }, target: { rotate: 20 }, duration: 600, loop: true, yoyo: true },
    tada: { initial: { scale: 1, rotate: 0 }, target: { scale: 1.2, rotate: 10 }, duration: 400 },
    heartBeat: { initial: { scale: 1 }, target: { scale: 1.3 }, duration: 300, loop: true, yoyo: true, useSpring: true, springConfig: { stiffness: 100, damping: 3 } },
    flash: { initial: { opacity: 1 }, target: { opacity: 0 }, duration: 200, loop: true, yoyo: true },
    bounce: { initial: { translateY: 0 }, target: { translateY: -20 }, duration: 400, loop: true, yoyo: true, useSpring: true, springConfig: { stiffness: 200, damping: 8 } },
    shake: { initial: { translateX: 0 }, target: { translateX: 10 }, duration: 50, loop: true, yoyo: true },
    jello: { initial: { skewX: 0, skewY: 0 }, target: { skewX: 12, skewY: 12 }, duration: 300, loop: true, yoyo: true },
    flip: { initial: { rotateX: 0 }, target: { rotateX: 180 }, duration: 600 },
    lightSpeedIn: { initial: { translateX: SCREEN_W, opacity: 0, skewX: -30 }, target: { translateX: 0, opacity: 1, skewX: 0 }, duration: 500 },
    lightSpeedOut: { initial: { translateX: 0, opacity: 1, skewX: 0 }, target: { translateX: SCREEN_W, opacity: 0, skewX: 30 }, duration: 500 },
};

const OPPOSITE: Partial<Record<WWAnimationType, WWAnimationType>> = {
    fadeIn: 'fadeOut', slideInLeft: 'slideOutLeft', slideInRight: 'slideOutRight',
    slideInUp: 'slideOutUp', slideInDown: 'slideOutDown', scaleIn: 'scaleOut',
    bounceIn: 'scaleOut', rotateIn: 'rotateOut', flipIn: 'flipOut', zoomIn: 'zoomOut',
    slideScale: 'shrinkOut', elastic: 'scaleOut', rubberBand: 'scaleOut', lightSpeedIn: 'lightSpeedOut',
};

function getOpposite(type: WWAnimationType): WWAnimationType {
    return OPPOSITE[type] || 'fadeOut';
}

function animateValue(
    sv: Animated.SharedValue<number>,
    to: number,
    def: AnimDef,
    totalDelay: number,
    shouldLoop: boolean,
) {
    'worklet';
    let anim: number;

    if (def.useSpring && def.springConfig) {
        anim = withSpring(to, {
            stiffness: def.springConfig.stiffness,
            damping: def.springConfig.damping,
            mass: def.springConfig.mass ?? 1,
        });
    } else {
        anim = withTiming(to, {
            duration: def.duration,
            easing: Easing.out(Easing.ease),
        });
    }

    if (shouldLoop) {
        anim = withRepeat(anim, -1, def.yoyo ?? false);
    }

    if (totalDelay > 0) {
        anim = withDelay(totalDelay, anim);
    }

    sv.value = anim;
}

/**
 * WWAnimatedView — powered by react-native-reanimated
 * Same API as before, drop-in replacement.
 */
const WWAnimatedView: React.FC<WWAnimatedViewProps> = memo(({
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

    const opacity = useSharedValue(def.initial.opacity ?? 1);
    const translateX = useSharedValue(def.initial.translateX ?? 0);
    const translateY = useSharedValue(def.initial.translateY ?? 0);
    const scale = useSharedValue(def.initial.scale ?? 1);
    const rotate = useSharedValue(def.initial.rotate ?? 0);
    const rotateX = useSharedValue(def.initial.rotateX ?? 0);
    const rotateY = useSharedValue(def.initial.rotateY ?? 0);
    const skewX = useSharedValue(def.initial.skewX ?? 0);
    const skewY = useSharedValue(def.initial.skewY ?? 0);

    const animatedStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
        transform: [
            { translateX: translateX.value },
            { translateY: translateY.value },
            { scale: scale.value },
            { rotate: `${rotate.value}deg` },
            { rotateX: `${rotateX.value}deg` },
            { rotateY: `${rotateY.value}deg` },
            { skewX: `${skewX.value}deg` },
            { skewY: `${skewY.value}deg` },
        ],
    }));

    const runAnimation = (animDef: AnimDef, animDelay: number, shouldLoop: boolean) => {
        const totalDelay = animDelay + stagger * index;
        const d = { ...animDef, duration: durationProp || animDef.duration };

        if (animDef.target.opacity !== undefined) animateValue(opacity, animDef.target.opacity, d, totalDelay, shouldLoop);
        if (animDef.target.translateX !== undefined) animateValue(translateX, animDef.target.translateX, d, totalDelay, shouldLoop);
        if (animDef.target.translateY !== undefined) animateValue(translateY, animDef.target.translateY, d, totalDelay, shouldLoop);
        if (animDef.target.scale !== undefined) animateValue(scale, animDef.target.scale, d, totalDelay, shouldLoop);
        if (animDef.target.rotate !== undefined) animateValue(rotate, animDef.target.rotate, d, totalDelay, shouldLoop);
        if (animDef.target.rotateX !== undefined) animateValue(rotateX, animDef.target.rotateX, d, totalDelay, shouldLoop);
        if (animDef.target.rotateY !== undefined) animateValue(rotateY, animDef.target.rotateY, d, totalDelay, shouldLoop);
        if (animDef.target.skewX !== undefined) animateValue(skewX, animDef.target.skewX, d, totalDelay, shouldLoop);
        if (animDef.target.skewY !== undefined) animateValue(skewY, animDef.target.skewY, d, totalDelay, shouldLoop);
    };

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

        // Set to exit initial values first
        if (exitDef.initial.opacity !== undefined) opacity.value = exitDef.initial.opacity;
        if (exitDef.initial.translateX !== undefined) translateX.value = exitDef.initial.translateX;
        if (exitDef.initial.translateY !== undefined) translateY.value = exitDef.initial.translateY;
        if (exitDef.initial.scale !== undefined) scale.value = exitDef.initial.scale;
        if (exitDef.initial.rotate !== undefined) rotate.value = exitDef.initial.rotate;
        if (exitDef.initial.rotateX !== undefined) rotateX.value = exitDef.initial.rotateX;
        if (exitDef.initial.rotateY !== undefined) rotateY.value = exitDef.initial.rotateY;
        if (exitDef.initial.skewX !== undefined) skewX.value = exitDef.initial.skewX;
        if (exitDef.initial.skewY !== undefined) skewY.value = exitDef.initial.skewY;

        onExitStart?.();
        runAnimation({ ...exitDef, duration: d }, exitDelay, false);
    }, [shouldExit]);

    return (
        <Animated.View style={[animatedStyle, style]}>
            {children}
        </Animated.View>
    );
});

WWAnimatedView.displayName = 'WWAnimatedView';

export default WWAnimatedView;