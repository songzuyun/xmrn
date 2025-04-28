import React, { useEffect, useRef } from 'react';
import { View, Text, Image, StyleSheet, Animated } from 'react-native';

interface ListeningIndicatorProps {
    icon: any;
    text?: string;
}

const BAR_COUNT = 3;
const BAR_ANIMATION_DURATION = 500;

const ListeningIndicator: React.FC<ListeningIndicatorProps> = ({ icon, text = '聆听中...' }) => {
    // 创建3个动画值
    const animations = Array.from({ length: BAR_COUNT }, () => useRef(new Animated.Value(1)).current);

    useEffect(() => {
        let isMounted = true;
        // 循环动画
        const animate = (index: number) => {
            if (!isMounted) return;
            Animated.sequence([
                Animated.timing(animations[index], {
                    toValue: 1.8,
                    duration: BAR_ANIMATION_DURATION,
                    useNativeDriver: true,
                }),
                Animated.timing(animations[index], {
                    toValue: 1,
                    duration: BAR_ANIMATION_DURATION,
                    useNativeDriver: true,
                }),
            ]).start(() => animate(index));
        };
        animations.forEach((_, i) => {
            setTimeout(() => animate(i), i * 150); // 错开动画
        });
        return () => {
            isMounted = false;
            animations.forEach(anim => anim.stopAnimation());
        };
    }, [animations]);

    return (
        <View style={styles.container}>
            <View style={styles.iconWaveContainer}>
                <Image source={icon} style={styles.icon} resizeMode="contain" />
                <View style={styles.waveBars}>
                    {animations.map((anim, idx) => (
                        <Animated.View
                            key={idx}
                            style={[
                                styles.bar,
                                { transform: [{ scaleY: anim }] },
                            ]}
                        />
                    ))}
                </View>
            </View>
            <Text style={styles.text}>{text}</Text>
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
        width: 360
    },
    iconWaveContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 16,
    },
    icon: {
        width: 56,
        height: 56,
        marginRight: 8,
    },
    waveBars: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        height: 24,
        width: 22,
        justifyContent: 'space-between',
    },
    bar: {
        width: 4,
        height: 16,
        borderRadius: 2,
        backgroundColor: '#FF4D4F',
        marginHorizontal: 1,
    },
    text: {
        fontSize: 24,
        color: '#222',
        fontWeight: '500',
        marginLeft: 2,
    },
});

// 聆听中
export default React.memo(ListeningIndicator); 