import Svg, { Path } from 'react-native-svg';

type IconProps = {
  width: number;
  height: number;
  color: string;
};

export const HomeIcon = ({ width, height, color }: IconProps) => (
  <Svg width={width} height={height} viewBox="0 0 22 22" fill="none">
    <Path
      d="M3.66663 10.0834L11 3.66669L18.3333 10.0834"
      stroke={color}
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    <Path
      d="M5.5 9.16669V17.4167C5.5 17.923 5.91041 18.3334 6.41667 18.3334H15.5833C16.0896 18.3334 16.5 17.923 16.5 17.4167V9.16669"
      stroke={color}
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const TransactionsIcon = ({ width, height, color }: IconProps) => (
  <Svg width={width} height={height} viewBox="0 0 22 22" fill="none">
    <Path
      d="M15.5833 3.66669H6.41663C4.89784 3.66669 3.66663 4.8979 3.66663 6.41669V15.5834C3.66663 17.1021 4.89784 18.3334 6.41663 18.3334H15.5833C17.1021 18.3334 18.3333 17.1021 18.3333 15.5834V6.41669C18.3333 4.8979 17.1021 3.66669 15.5833 3.66669Z"
      stroke={color}
      strokeWidth="1.65"
    />

    <Path d="M7.33337 9.16669H14.6667" stroke={color} strokeWidth="1.65" strokeLinecap="round" />

    <Path d="M7.33337 12.8333H11.9167" stroke={color} strokeWidth="1.65" strokeLinecap="round" />
  </Svg>
);

export const AnalyticsIcon = ({ width, height, color }: IconProps) => (
  <Svg width={width} height={height} viewBox="0 0 22 22" fill="none">
    <Path d="M4.58337 17.4167V11.9167" stroke={color} strokeWidth="1.83333" strokeLinecap="round" />

    <Path d="M11 17.4166V4.58331" stroke={color} strokeWidth="1.83333" strokeLinecap="round" />

    <Path d="M17.4166 17.4167V9.16669" stroke={color} strokeWidth="1.83333" strokeLinecap="round" />
  </Svg>
);

export const ReportsIcon = ({ width, height, color }: IconProps) => (
  <Svg width={width} height={height} viewBox="0 0 22 22" fill="none">
    <Path
      d="M6.41667 3.20831H13.75L17.4167 6.87498V17.875C17.4167 18.3791 17.0042 18.7916 16.5 18.7916H6.41667C5.9125 18.7916 5.5 18.3791 5.5 17.875V4.12498C5.5 3.62081 5.9125 3.20831 6.41667 3.20831Z"
      stroke={color}
      strokeWidth="1.65"
      strokeLinejoin="round"
    />

    <Path d="M8.25 11H13.75" stroke={color} strokeWidth="1.46667" strokeLinecap="round" />

    <Path d="M8.25 14.2083H13.75" stroke={color} strokeWidth="1.46667" strokeLinecap="round" />
  </Svg>
);

export const ProfileIcon = ({ width, height, color }: IconProps) => (
  <Svg width={width} height={height} viewBox="0 0 22 22" fill="none">
    <Path
      d="M11 11C12.7719 11 14.2083 9.56356 14.2083 7.79165C14.2083 6.01973 12.7719 4.58331 11 4.58331C9.22805 4.58331 7.79163 6.01973 7.79163 7.79165C7.79163 9.56356 9.22805 11 11 11Z"
      stroke={color}
      strokeWidth="1.65"
    />

    <Path
      d="M4.125 18.3334C5.04167 14.6667 7.7 13.2917 11 13.2917C14.3 13.2917 16.9583 14.6667 17.875 18.3334"
      stroke={color}
      strokeWidth="1.65"
      strokeLinecap="round"
    />
  </Svg>
);
