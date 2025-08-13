declare module 'react-native-htmlview' {
  import * as React from 'react';
  import { ViewStyle, TextStyle } from 'react-native';

  export interface HTMLViewProps {
    value: string;
    stylesheet?: { [key: string]: TextStyle | ViewStyle };
    rootComponentProps?: any;
    textComponentProps?: any;
    onLinkPress?: (url: string) => void;
    addLineBreaks?: boolean;
    NodeComponent?: React.ComponentType<any>;
    RootComponent?: React.ComponentType<any>;
    TextComponent?: React.ComponentType<any>;
    renderNode?: (node: any, index: number, parent: any, defaultRenderer: (node: any, parent: any, styles: any) => any) => React.ReactNode;
  }

  export default class HTMLView extends React.Component<HTMLViewProps> {}
} 