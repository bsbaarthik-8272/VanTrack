declare module 'react-native-vector-icons/MaterialIcons' {
  import type { ComponentType } from 'react';
  import type { TextProps } from 'react-native';

  export interface MaterialIconsProps extends TextProps {
    name: string;
    size?: number;
    color?: string;
  }

  const MaterialIcons: ComponentType<MaterialIconsProps>;

  export default MaterialIcons;
}
