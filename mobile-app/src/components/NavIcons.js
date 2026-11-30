import React from 'react';
import { View } from 'react-native';

// Precision geometric vector icons built with View primitives
export function TabIcon({ name, color }) {
  if (name === 'overview') {
    // Safety helmet dome + brim profile
    return (
      <View style={{ width: 22, height: 18, alignItems: 'center', justifyContent: 'flex-end' }}>
        <View
          style={{
            width: 15,
            height: 11,
            borderTopLeftRadius: 8,
            borderTopRightRadius: 8,
            borderWidth: 2,
            borderColor: color,
            borderBottomWidth: 0,
            alignItems: 'center',
          }}
        >
          <View style={{ width: 2.5, height: 5, backgroundColor: color, marginTop: 1 }} />
        </View>
        <View style={{ width: 20, height: 2.5, backgroundColor: color, borderRadius: 1 }} />
      </View>
    );
  }

  if (name === 'telemetry') {
    // Multi-channel telemetry waveform bars
    return (
      <View
        style={{
          width: 22,
          height: 18,
          flexDirection: 'row',
          alignItems: 'flex-end',
          justifyContent: 'center',
          gap: 2.5,
        }}
      >
        <View style={{ width: 3.5, height: 6, backgroundColor: color, borderRadius: 1 }} />
        <View style={{ width: 3.5, height: 14, backgroundColor: color, borderRadius: 1 }} />
        <View style={{ width: 3.5, height: 9, backgroundColor: color, borderRadius: 1 }} />
        <View style={{ width: 3.5, height: 16, backgroundColor: color, borderRadius: 1 }} />
      </View>
    );
  }

  if (name === 'alerts') {
    // Beacon shield/badge
    return (
      <View style={{ width: 22, height: 18, alignItems: 'center', justifyContent: 'center' }}>
        <View
          style={{
            width: 16,
            height: 16,
            borderRadius: 3,
            borderWidth: 2,
            borderColor: color,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <View style={{ width: 2.5, height: 6, backgroundColor: color, marginBottom: 1.5 }} />
          <View style={{ width: 2.5, height: 2.5, backgroundColor: color, borderRadius: 1.5 }} />
        </View>
      </View>
    );
  }

  // Control dials (Settings)
  return (
    <View style={{ width: 22, height: 18, justifyContent: 'space-around', paddingVertical: 1 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ flex: 1, height: 2, backgroundColor: color, borderRadius: 1 }} />
        <View style={{ width: 5, height: 5, borderRadius: 2.5, backgroundColor: color, marginHorizontal: 1 }} />
        <View style={{ width: 5, height: 2, backgroundColor: color, borderRadius: 1 }} />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ width: 5, height: 2, backgroundColor: color, borderRadius: 1 }} />
        <View style={{ width: 5, height: 5, borderRadius: 2.5, backgroundColor: color, marginHorizontal: 1 }} />
        <View style={{ flex: 1, height: 2, backgroundColor: color, borderRadius: 1 }} />
      </View>
    </View>
  );
}
