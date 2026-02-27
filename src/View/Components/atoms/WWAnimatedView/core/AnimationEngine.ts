// core/AnimationEngine.ts
import {
    withTiming,
    withSpring,
    withDelay,
    withSequence,
    withRepeat,
    cancelAnimation,
    runOnJS,
    Easing,
} from 'react-native-reanimated';
import { WWAnimationConfig, AnimationRefs } from '../types/animation.types';
import { EASING_FUNCTIONS } from '../constants/animation.constants';

export interface AnimationEngineOptions {
    config: WWAnimationConfig;
    refs: AnimationRefs;
    duration?: number;
    delay?: number;
    onStart?: () => void;
    onComplete?: () => void;
    shouldLoop?: boolean;
}

export class AnimationEngine {
    private isRunning = false;

    /**
     * Start an animation with the given configuration
     */
    start(options: AnimationEngineOptions): void {
        if (this.isRunning) {
            this.stop(options.refs);
        }

        const {
            config,
            refs,
            duration: propDuration,
            delay = 0,
            onStart,
            onComplete,
            shouldLoop = false,
        } = options;

        const animDuration = propDuration || config.duration || 300;
        const easing = EASING_FUNCTIONS[config.easing || 'easeOut'];

        this.isRunning = true;
        onStart?.();

        const animateKeys = Object.entries(config.animate);
        const totalKeys = animateKeys.length;
        let completedCount = 0;

        animateKeys.forEach(([key, targetValue]) => {
            if (targetValue === undefined) return;

            const sharedValue = refs[key as keyof AnimationRefs];
            if (!sharedValue) return;

            // Build the base animation
            let animation: any;

            if (config.useSpring || config.springConfig) {
                const springConfig = config.springConfig || { tension: 100, friction: 8 };

                // Convert tension/friction to reanimated spring config
                const reanimatedSpringConfig: any = {};

                if ('bounciness' in springConfig && springConfig.bounciness !== undefined) {
                    // Map bounciness/speed to damping/stiffness
                    reanimatedSpringConfig.damping = Math.max(1, 20 - (springConfig.bounciness || 10));
                    reanimatedSpringConfig.stiffness = (springConfig.speed || 12) * 10;
                } else {
                    // Map tension/friction to stiffness/damping
                    reanimatedSpringConfig.stiffness = springConfig.tension || 100;
                    reanimatedSpringConfig.damping = springConfig.friction || 8;
                }
                reanimatedSpringConfig.mass = 1;

                animation = withSpring(targetValue, reanimatedSpringConfig, (finished) => {
                    'worklet';
                    completedCount++;
                    if (finished && completedCount >= totalKeys) {
                        if (onComplete) {
                            runOnJS(onComplete)();
                        }
                    }
                });
            } else {
                animation = withTiming(targetValue, {
                    duration: animDuration,
                    easing,
                }, (finished) => {
                    'worklet';
                    completedCount++;
                    if (finished && completedCount >= totalKeys) {
                        if (onComplete) {
                            runOnJS(onComplete)();
                        }
                    }
                });
            }

            // Wrap with loop if needed
            if (shouldLoop) {
                if (config.yoyo) {
                    animation = withRepeat(animation, -1, true);
                } else {
                    animation = withRepeat(animation, -1, false);
                }
            }

            // Wrap with delay if needed
            if (delay > 0) {
                animation = withDelay(delay, animation);
            }

            sharedValue.value = animation;
        });
    }

    /**
     * Stop the current animation
     */
    stop(refs?: AnimationRefs): void {
        if (refs) {
            const keys: (keyof AnimationRefs)[] = [
                'opacity', 'translateX', 'translateY', 'scale',
                'rotate', 'rotateX', 'rotateY', 'skewX', 'skewY',
            ];
            keys.forEach((key) => {
                cancelAnimation(refs[key]);
            });
        }
        this.isRunning = false;
    }

    /**
     * Check if animation is currently running
     */
    get isAnimating(): boolean {
        return this.isRunning;
    }

    /**
     * Fully clean up the engine — cancel all animations and release references.
     * Call this when the component unmounts to prevent memory leaks.
     */
    destroy(refs?: AnimationRefs): void {
        this.stop(refs);
        this.isRunning = false;
    }

    /**
     * Set animation values to specific state (immediate, no animation)
     */
    setValues(values: Record<string, number>, refs: AnimationRefs): void {
        Object.entries(values).forEach(([key, value]) => {
            const sharedValue = refs[key as keyof AnimationRefs];
            if (sharedValue && value !== undefined) {
                // Cancel any running animation first, then set
                cancelAnimation(sharedValue);
                sharedValue.value = value;
            }
        });
    }
}