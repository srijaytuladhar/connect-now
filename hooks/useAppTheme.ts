import { useColorScheme } from 'react-native';
import { palette, type ThemeColors } from '@/constants/theme';
import { useThemeStore } from '@/store/themeStore';

export function useAppTheme(): { isDark: boolean; colors: ThemeColors } {
  const system = useColorScheme();
  const mode = useThemeStore((state) => state.mode);
  const isDark = (mode === 'system' ? system : mode) === 'dark';
  return { isDark, colors: isDark ? palette.dark : palette.light };
}
