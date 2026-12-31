import { useState } from 'react';
import { StyleSheet, View, type GestureResponderEvent } from 'react-native';

import { clock } from '@/lib/format';
import { player, usePlayer } from '@/player';
import { useColors } from '@/theme';

import { T } from './ui';

export function SeekBar() {
  const colors = useColors();
  const position = usePlayer((s) => s.position);
  const duration = usePlayer((s) => s.duration);
  const [width, setWidth] = useState(0);
  const [dragged, setDragged] = useState<number | null>(null);
  const shown = dragged ?? position;
  const percent = duration > 0 ? Math.min(100, (shown / duration) * 100) : 0;

  const at = (e: GestureResponderEvent) => Math.max(0, Math.min(1, e.nativeEvent.locationX / (width || 1))) * duration;
  return (
    <View>
      <View
        style={styles.touch}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="Position in song"
        accessibilityValue={{ text: `${clock(shown)} of ${clock(duration)}` }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => player.seek(position + (e.nativeEvent.actionName === 'increment' ? 10 : -10))}
        onStartShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={(e) => setDragged(at(e))}
        onResponderMove={(e) => setDragged(at(e))}
        onResponderRelease={(e) => {
          player.seek(at(e));
          setDragged(null);
        }}
        onResponderTerminate={() => setDragged(null)}>
        {/* The parts below ignore touches, so locationX is always measured from the start of the bar. */}
        <View style={[styles.track, { backgroundColor: colors.line }]} pointerEvents="none">
          <View style={[styles.done, { backgroundColor: colors.accent }, { width: `${percent}%` }]} />
        </View>
        <View style={[styles.thumb, { backgroundColor: colors.accent }, { left: `${percent}%` }]} pointerEvents="none" />
      </View>
      <View style={styles.times}>
        <T kind="small" color={colors.muted}>
          {clock(shown)}
        </T>
        <T kind="small" color={colors.muted}>
          {clock(duration)}
        </T>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  touch: { height: 36, justifyContent: 'center' },
  track: { height: 6, borderRadius: 3, overflow: 'hidden' },
  done: { height: 6 },
  thumb: { position: 'absolute', width: 18, height: 18, borderRadius: 9, marginLeft: -9 },
  times: { flexDirection: 'row', justifyContent: 'space-between' },
});
