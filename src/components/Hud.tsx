import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { palette } from "../theme";

type HudProps = {
  levelName: string;
  score: number;
  status: "ready" | "playing" | "won" | "lost";
  onReset: () => void;
  onNextLevel: () => void;
};

export function Hud({ levelName, score, status, onReset, onNextLevel }: HudProps) {
  return (
    <View style={styles.wrap}>
      <View>
        <Text style={styles.label}>Livello</Text>
        <Text style={styles.title}>{levelName}</Text>
      </View>
      <View style={styles.scorePill}>
        <Text style={styles.score}>{score}</Text>
      </View>
      <TouchableOpacity
        accessibilityLabel={status === "won" ? "Livello successivo" : "Ricomincia"}
        onPress={status === "won" ? onNextLevel : onReset}
        style={styles.iconButton}
      >
        <Ionicons name={status === "won" ? "play-forward" : "refresh"} color={palette.ink} size={22} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    minHeight: 64,
    paddingHorizontal: 18,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    backgroundColor: palette.panel
  },
  label: {
    color: palette.muted,
    fontSize: 11,
    textTransform: "uppercase",
    fontWeight: "700"
  },
  title: {
    color: palette.ink,
    fontSize: 18,
    fontWeight: "800"
  },
  scorePill: {
    minWidth: 84,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: palette.panelLight
  },
  score: {
    color: palette.ink,
    fontSize: 18,
    fontWeight: "900"
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: palette.panelLight
  }
});
