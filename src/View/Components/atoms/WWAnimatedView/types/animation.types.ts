// types/animation.types.ts
import { ViewStyle } from 'react-native';
import { SharedValue } from 'react-native-reanimated';

// All animation types in one unified type
export type WWAnimationType =
    // Entrance animations
    | 'fadeIn' | 'slideInLeft' | 'slideInRight' | 'slideInUp' | 'slideInDown'
    | 'scaleIn' | 'bounceIn' | 'rotateIn' | 'flipIn' | 'zoomIn'
    | 'slideScale' | 'elastic' | 'rubberBand'
    // Exit animations
    | 'fadeOut' | 'scaleOut' | 'slideOutLeft' | 'slideOutRight'
    | 'slideOutUp' | 'slideOutDown' | 'shrinkOut' | 'rotateOut'
    | 'flipOut' | 'zoomOut'
    // Special animations
    | 'pulse' | 'wobble' | 'swing' | 'tada' | 'heartBeat' | 'flash'
    | 'bounce' | 'shake' | 'jello' | 'flip' | 'lightSpeedIn' | 'lightSpeedOut';

export type EasingType = 'linear' | 'ease' | 'easeIn' | 'easeOut' | 'easeInOut' | 'bounce' | 'elastic' | 'back' | 'cubic';

export interface AnimationValues {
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

export interface WWAnimationConfig {
    initial: AnimationValues;
    animate: AnimationValues;
    duration?: number;
    easing?: EasingType;
    useSpring?: boolean;
    springConfig?: {
        tension?: number;
        friction?: number;
        bounciness?: number;
        speed?: number;
    };
    loop?: boolean;
    yoyo?: boolean;
}

export interface WWAnimatedViewProps {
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

    // Exit animation props
    shouldExit?: boolean;
    exitType?: WWAnimationType;
    exitDuration?: number;
    exitDelay?: number;
    useOppositeExit?: boolean;
    onExitStart?: () => void;
    onExitComplete?: () => void;
}

export interface AnimationRefs {
    opacity: SharedValue<number>;
    translateX: SharedValue<number>;
    translateY: SharedValue<number>;
    scale: SharedValue<number>;
    rotate: SharedValue<number>;
    rotateX: SharedValue<number>;
    rotateY: SharedValue<number>;
    skewX: SharedValue<number>;
    skewY: SharedValue<number>;
}