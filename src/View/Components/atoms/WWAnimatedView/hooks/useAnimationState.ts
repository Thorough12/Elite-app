// hooks/useAnimationState.ts
import { useRef, useCallback } from 'react';

export interface AnimationState {
    isAnimating: boolean;
    currentType: 'entrance' | 'exit';
    isCompleted: boolean;
}

/**
 * Custom hook to manage animation state using refs instead of useState.
 * This avoids JS-thread re-renders during animation lifecycle,
 * keeping the UI thread free for smooth animations.
 */
export const useAnimationState = () => {
    const stateRef = useRef<AnimationState>({
        isAnimating: false,
        currentType: 'entrance',
        isCompleted: false,
    });

    const setAnimating = useCallback((isAnimating: boolean) => {
        stateRef.current.isAnimating = isAnimating;
    }, []);

    const setCurrentType = useCallback((currentType: 'entrance' | 'exit') => {
        stateRef.current.currentType = currentType;
    }, []);

    const setCompleted = useCallback((isCompleted: boolean) => {
        stateRef.current.isCompleted = isCompleted;
    }, []);

    const reset = useCallback(() => {
        stateRef.current = {
            isAnimating: false,
            currentType: 'entrance',
            isCompleted: false,
        };
    }, []);

    return {
        get isAnimating() { return stateRef.current.isAnimating; },
        get currentType() { return stateRef.current.currentType; },
        get isCompleted() { return stateRef.current.isCompleted; },
        setAnimating,
        setCurrentType,
        setCompleted,
        reset,
    };
};