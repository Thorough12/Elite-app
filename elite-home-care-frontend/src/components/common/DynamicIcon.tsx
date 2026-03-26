// DynamicIcon.tsx
import React from 'react';
import * as FaIcons from 'react-icons/fa';
import * as MdIcons from 'react-icons/md';
import * as AiIcons from 'react-icons/ai';
import * as CiIcons from 'react-icons/ci';
import * as FiIcons from 'react-icons/fi';
import * as Io5Icons from 'react-icons/io5'; // ✅ Fixed here

export type IconSet = 'fa' | 'md' | 'ai' | 'ci' | 'fi' | 'io5';
export type IconType =
    | keyof typeof FaIcons
    | keyof typeof MdIcons
    | keyof typeof AiIcons
    | keyof typeof CiIcons
    | keyof typeof FiIcons
    | keyof typeof Io5Icons;

interface DynamicIconProps {
    iconSet: IconSet;
    iconName: IconType;
    size?: number;
    color?: string;
}

const DynamicIcon: React.FC<DynamicIconProps> = ({
    iconSet,
    iconName,
    size = 24,
    color = 'black',
}) => {
    let IconComponent;

    switch (iconSet) {
        case 'fa':
            IconComponent = FaIcons[iconName as keyof typeof FaIcons];
            break;
        case 'md':
            IconComponent = MdIcons[iconName as keyof typeof MdIcons];
            break;
        case 'ai':
            IconComponent = AiIcons[iconName as keyof typeof AiIcons];
            break;
        case 'ci':
            IconComponent = CiIcons[iconName as keyof typeof CiIcons];
            break;
        case 'fi':
            IconComponent = FiIcons[iconName as keyof typeof FiIcons];
            break;
        case 'io5':
            IconComponent = Io5Icons[iconName as keyof typeof Io5Icons];
            break;
        default:
            return null;
    }

    return IconComponent ? <IconComponent size={size} color={color} /> : null;
};

export default DynamicIcon;
