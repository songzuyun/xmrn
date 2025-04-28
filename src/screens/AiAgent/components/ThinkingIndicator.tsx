import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';

interface ThinkingIndicatorProps {
  icon: any;
  text: string;
  subtitle?: string;
}

const ThinkingIndicator: React.FC<ThinkingIndicatorProps> = ({ icon, text, subtitle = '思考中...' }) => {
  return (
    <View style={styles.container}>
      <Image source={icon} style={styles.icon} resizeMode="contain" />
      <View style={styles.textContainer}>
        <Text style={styles.text}>{text}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 32,
    paddingVertical: 18,
    paddingHorizontal: 32,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
    width: 380
  },
  icon: {
    width: 56,
    height: 56,
    marginRight: 16,
  },
  textContainer: {
    flexDirection: 'column',
    justifyContent: 'center',
  },
  text: {
    fontSize: 20,
    color: '#222',
    fontWeight: '600',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 24,
    color: '#B0B0B0',
    fontWeight: '400',
  },
});

export default React.memo(ThinkingIndicator); 