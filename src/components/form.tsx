import * as DocumentPicker from 'expo-document-picker';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { errorText } from '@/api/hooks';
import type { PickedFile } from '@/api/types';
import { fonts, useColors } from '@/theme';

import { Icon } from './icon';
import { T } from './ui';

type InputProps = TextInputProps & { label: string; hideLabel?: boolean };

export function Field({ label, hideLabel, style, ...props }: InputProps) {
  const colors = useColors();
  return (
    <View style={styles.field}>
      {!hideLabel && <T kind="label">{label}</T>}
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.muted}
        {...props}
        style={[
          styles.input,
          { borderColor: colors.edge, color: colors.text },
          props.multiline && styles.tall,
          style,
        ]}
      />
    </View>
  );
}

export function Check({ label, value, onChange }: { label: string; value: boolean; onChange: (value: boolean) => void }) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}
      onPress={() => onChange(!value)}
      style={styles.check}>
      <View style={[styles.box, { borderColor: value ? colors.accent : colors.edge }, value && { backgroundColor: colors.accent }]}>
        {value && <Icon name="check" size={18} color={colors.onAccent} />}
      </View>
      <T style={styles.fill}>{label}</T>
    </Pressable>
  );
}

type ChoiceProps<V> = { label: string; options: { value: V; label: string }[]; value: V; onChange: (value: V) => void };

/** Pick one of a few, as round buttons. */
export function Choice<V extends string | undefined>({ label, options, value, onChange }: ChoiceProps<V>) {
  const colors = useColors();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.choices}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.label}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => onChange(o.value)}
            style={[styles.choice, { borderColor: on ? colors.text : colors.edge }, on && { backgroundColor: colors.text }]}>
            <T kind="label" color={on ? colors.background : colors.text}>
              {o.label}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}

type FileFieldProps = { label: string; type: 'audio/*' | 'image/*'; file: PickedFile | null; onPick: (file: PickedFile) => void };

export function FileField({ label, type, file, onPick }: FileFieldProps) {
  const colors = useColors();
  const pick = async () => {
    const result = await DocumentPicker.getDocumentAsync({ type });
    if (result.canceled) return;
    const { uri, name, mimeType, file: webFile } = result.assets[0];
    onPick({ uri, name, mimeType: mimeType ?? 'application/octet-stream', file: webFile });
  };
  return (
    <Pressable accessibilityRole="button" onPress={pick} style={[styles.file, { borderColor: colors.edge, backgroundColor: colors.card }]}>
      <Icon name={file ? 'check' : 'plus'} color={colors.accent} />
      <T kind="strong" style={styles.fill} numberOfLines={1}>
        {file ? file.name : label}
      </T>
    </Pressable>
  );
}

/** The reason an action failed, shown next to its button. */
export function Problem({ error }: { error: unknown }) {
  const colors = useColors();
  if (!error) return null;
  return (
    <T color={colors.accent} accessibilityLiveRegion="polite">
      {errorText(error)}
    </T>
  );
}

/** A list row that opens something. */
export function LinkRow({ title, note, onPress, left }: { title: string; note?: string; onPress: () => void; left?: ReactNode }) {
  const colors = useColors();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[styles.link, { borderColor: colors.line }]}>
      {left}
      <T kind="strong" style={styles.fill} numberOfLines={1}>
        {title}
      </T>
      {note && (
        <T kind="small" color={colors.muted}>
          {note}
        </T>
      )}
      <Icon name="forward" size={20} color={colors.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  field: { gap: 6, flexGrow: 1, flexShrink: 1 },
  input: { minHeight: 50, minWidth: 0, paddingHorizontal: 14, borderWidth: 1.5, borderRadius: 12, fontFamily: fonts.body, fontSize: 16 },
  tall: { minHeight: 96, paddingVertical: 12, textAlignVertical: 'top' },
  check: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 },
  box: { width: 26, height: 26, borderRadius: 7, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choice: { minHeight: 44, paddingHorizontal: 16, borderRadius: 22, borderWidth: 1.5, justifyContent: 'center' },
  file: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, paddingHorizontal: 16, borderRadius: 12, borderWidth: 1.5, borderStyle: 'dashed' },
  link: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, borderTopWidth: 1, borderBottomWidth: 1, marginTop: -1 },
});
