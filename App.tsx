import { SafeAreaView, StyleSheet } from "react-native";
import { StatusBar } from "expo-status-bar";
import { GameView } from "./src/components/GameView";
import { palette } from "./src/theme";

export default function App() {
  return (
    <SafeAreaView style={styles.app}>
      <StatusBar style="light" />
      <GameView />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  app: {
    flex: 1,
    backgroundColor: palette.background
  }
});
