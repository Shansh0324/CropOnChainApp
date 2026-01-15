import React from "react";
import {
    GestureResponderEvent,
    Pressable,
    PressableProps,
    StyleSheet,
    Text,
    ViewStyle,
} from "react-native";

type BlackButtonProps = PressableProps & {
    label: string;
    onPress?: (event: GestureResponderEvent) => void;
    style?: ViewStyle;
    disabled?: boolean;
};

export const BlackButton: React.FC<BlackButtonProps> = ({
    label,
    onPress,
    style,
    disabled,
    ...rest
}) => {
    return (
        <Pressable
            style={[styles.button, style]}
            onPress={onPress}
            disabled={disabled}
            {...rest}
        >
            <Text style={styles.buttonText}>{label}</Text>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    button: {
        position: "absolute",
        bottom: 50,
        alignSelf: "center",
        width: "80%",
        height: 55,
        backgroundColor: "#131312ff",
        borderRadius: 12,
        justifyContent: "center",
        alignItems: "center",
        zIndex: 3, // Above everything
    },
    buttonText: {
        fontSize: 18,
        fontWeight: "600",
        color: "#FFFFFF",
        letterSpacing: 0.5,
        fontFamily: "MonaSans-SemiBold",
    },
});
