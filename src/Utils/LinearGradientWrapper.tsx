import React from 'react';
import LinearGradient from 'react-native-linear-gradient';
import { ViewStyle } from 'react-native';

interface LinearGradientWrapperProps {
    colors: string[];
    style?: ViewStyle;
    start?: { x: number; y: number };
    end?: { x: number; y: number };
    locations?: number[];
    children?: React.ReactNode;
    useAngle?: boolean;
    angleCenter?: { x: number; y: number };
    angle?: number;
}

const LinearGradientWrapper: React.FC<LinearGradientWrapperProps> = ({
    colors,
    style,
    start,
    end,
    locations,
    children,
    useAngle,
    angleCenter,
    angle,
}) => {
    return (
        <LinearGradient
            colors={colors}
            style={style}
            start={start}
            end={end}
            locations={locations}
            useAngle={useAngle}
            angleCenter={angleCenter}
            angle={angle}>
            {children}
        </LinearGradient>
    );
};

export default LinearGradientWrapper; 