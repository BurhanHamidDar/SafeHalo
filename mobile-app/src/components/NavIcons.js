import React from 'react';
import { View } from 'react-native';

// Minimal geometric vector-style icons built from Views (zero font loading issues)
export function TabIcon({ name, color }) {
  if (name === 'overview') {
    // Helmet dome + brim silhouette
    return (
      <View style={{ width: 20, height: 18, alignItems: 'center', justifyContent: 'flex-end' }}>
        <View
          style={{
            width: 14,
            height: 10,
            borderTopLeftRadius: 8,
            borderTopRightRadius: 8,
            borderWidth: 2,
            borderColor: color,
            borderBottomWidth: 0,
          }}
        />
        <View style={{ width: 18, height: 3, backgroundColor: color, borderRadius: 1.5 }} />
      </View>
    );
  }

  if (name === 'telemetry') {
    // 3-bar sensor level icon
    return (
      <View
        style={{
          width: 20,
          height: 18,
          flexDirection: 'row',
          alignItems: 'flex-end',
          justifyContent: 'center',
          gap: 3,
        }}
      >
        <View style={{ width: 4, height: 7, backgroundColor: color, borderRadius: 1 }} />
        <View style={{ width: 4, height: 15, backgroundColor: color, borderRadius: 1 }} />
        <View style={{ width: 4, height: 11, backgroundColor: color, borderRadius: 1 }} />
      </View>
    );
  }

  if (name === 'alerts') {
    // Alert triangle/diamond frame
    return (
      <View style={{ width: 20, height: 18, alignItems: 'center', justifyContent: 'center' }}>
        <View
          style={{
            width: 15,
            height: 15,
            borderRadius: 4,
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

  // Settings sliders
  return (
    <View style={{ width: 20, height: 18, justifyContent: 'space-around', paddingVertical: 1 }}>
      <View style={{ height: 2, backgroundColor: color, borderRadius: 1 }} />
      <View style={{ height: 2, backgroundColor: color, borderRadius: 1, width: 14, alignSelf: 'flex-end' }} />
      <View style={{ height: 2, backgroundColor: color, borderRadius: 1 }} />
    </View>
  );
}
