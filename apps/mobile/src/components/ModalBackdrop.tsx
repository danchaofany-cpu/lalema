import { BlurView } from "expo-blur";
import { Pressable, StyleSheet, View } from "react-native";

type ModalBackdropProps = {
  dimOpacity?: number;
  intensity?: number;
  onPress?: () => void;
};

export function ModalBackdrop({ dimOpacity = 0.22, intensity = 18, onPress }: ModalBackdropProps) {
  return (
    <Pressable onPress={onPress} style={styles.backdrop}>
      <BlurView intensity={intensity} style={styles.blur} tint="dark">
        <View style={[styles.dim, { backgroundColor: `rgba(18,20,22,${dimOpacity})` }]} />
      </BlurView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  blur: {
    ...StyleSheet.absoluteFillObject,
  },
  dim: {
    ...StyleSheet.absoluteFillObject,
  },
});
