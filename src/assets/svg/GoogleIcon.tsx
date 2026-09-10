import React from 'react';
import Svg, { Rect } from 'react-native-svg';

interface GoogleIconProps {
  width?: number;
  height?: number;
  colors: {
    red: string;
    yellow: string;
    green: string;
    blue: string;
  };
}

const GoogleIcon: React.FC<GoogleIconProps> = ({ width = 20, height = 20, colors }) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 20 20" fill="none">
      <Rect x="2" y="2" width="8" height="8" rx="4" fill={colors.red} />
      <Rect x="10" y="2" width="8" height="8" rx="4" fill={colors.yellow} />
      <Rect x="2" y="10" width="8" height="8" rx="4" fill={colors.green} />
      <Rect x="10" y="10" width="8" height="8" rx="4" fill={colors.blue} />
    </Svg>
  );
};

export default GoogleIcon;
