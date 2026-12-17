import { useWindowDimensions } from 'react-native';

export const BREAKPOINTS = {
  tablet: 600,
  laptop: 1024,
  pc: 1360,
};

export function useResponsive() {
  const { width, height } = useWindowDimensions();

  const isPhone = width < BREAKPOINTS.tablet;
  const isTablet = width >= BREAKPOINTS.tablet && width < BREAKPOINTS.laptop;
  const isLaptop = width >= BREAKPOINTS.laptop && width < BREAKPOINTS.pc;
  const isPC = width >= BREAKPOINTS.pc;
  const isDesktop = isLaptop || isPC;

  const deviceLabel = isPC
    ? 'PC'
    : isLaptop
      ? 'Laptop'
      : isTablet
        ? 'Tablet'
        : 'Phone';

  const feedColumns = isPhone ? 1 : 2;
  const containerPadding = isPhone ? 12 : isTablet ? 18 : 22;

  return {
    width,
    height,
    isPhone,
    isTablet,
    isLaptop,
    isPC,
    isDesktop,
    deviceLabel,
    feedColumns,
    containerPadding,
  };
}
