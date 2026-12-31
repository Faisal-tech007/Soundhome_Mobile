import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type PressableProps, type TextProps } from 'react-native';

import { colors, textStyles } from '@/theme';

import { Icon, type IconName } from './icon';

type TProps = TextProps & { kind?: keyof typeof textStyles; color?: string };

/** All text in the app, in one of the styles from the theme. */
export function T({ kind = 'body', color = colors.text, style, ...props }: TProps) {
  const heading = kind === 'title' || kind === 'heading';
  return <Text accessibilityRole={heading ? 'header' : undefined} {...props} style={[textStyles[kind], { color }, style]} />;
}

type ButtonProps = Omit<PressableProps, 'children' | 'style'> & { label: string; look?: 'accent' | 'light' | 'outline'; pill?: boolean };

export function Button({ label, look = 'accent', pill, ...props }: ButtonProps) {
  const [fill, ink] = {
    accent: [colors.accent, colors.onAccent],
    light: [colors.text, colors.background],
    outline: ['transparent', colors.text],
  }[look];
  return (
    <Pressable
      accessibilityRole="button"
      {...props}
      style={({ pressed }) => [
        styles.button,
        pill && styles.pill,
        { backgroundColor: fill, borderColor: look === 'outline' ? colors.edge : fill, opacity: pressed || props.disabled ? 0.6 : 1 },
      ]}>
      <T kind={pill ? 'label' : 'strong'} color={ink} numberOfLines={1}>
        {label}
      </T>
    </Pressable>
  );
}

type IconButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  icon: IconName;
  /** Read out by screen readers. */
  label: string;
  color?: string;
  fill?: string;
  size?: number;
  iconSize?: number;
  filled?: boolean;
};

export function IconButton({ icon, label, color = colors.text, fill, size = 44, iconSize = 24, filled, ...props }: IconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      {...props}
      style={({ pressed }) => [
        styles.center,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: fill, opacity: pressed ? 0.6 : 1 },
      ]}>
      <Icon name={icon} color={color} size={iconSize} filled={filled} />
    </Pressable>
  );
}

type LoadedProps<D> = {
  query: { data: D | undefined; isError: boolean; refetch: () => unknown };
  children: (data: D) => ReactNode;
};

/** Shows the loading and "could not load" states, so each screen only draws its data. */
export function Loaded<D>({ query, children }: LoadedProps<D>) {
  if (query.data !== undefined) return <>{children(query.data)}</>;
  if (!query.isError) return <ActivityIndicator color={colors.accent} style={styles.wait} accessibilityLabel="Loading" />;
  return (
    <View style={styles.failed}>
      <T>This did not load. Check your connection and try again.</T>
      <Button label="Try again" look="light" onPress={() => query.refetch()} />
    </View>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 50, paddingHorizontal: 20, borderRadius: 12, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  pill: { minHeight: 44, paddingHorizontal: 16, borderRadius: 22 },
  center: { alignItems: 'center', justifyContent: 'center' },
  wait: { paddingVertical: 48 },
  failed: { gap: 16, paddingVertical: 24 },
});
