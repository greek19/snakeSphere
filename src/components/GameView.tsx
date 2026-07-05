import { useState } from "react";
import { LayoutChangeEvent, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, G, Line, Polygon, Polyline, Rect } from "react-native-svg";
import { useGameEngine } from "../game/useGameEngine";
import { pointAt } from "../game/geometry";
import { palette } from "../theme";
import { Hud } from "./Hud";

export function GameView() {
  const [size, setSize] = useState({ width: 1, height: 1 });
  const game = useGameEngine(size.width, size.height);

  function onLayout(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout;
    setSize((current) => {
      if (Math.round(current.width) === Math.round(width) && Math.round(current.height) === Math.round(height)) {
        return current;
      }

      return { width, height };
    });
  }

  const aimEnd = {
    x: game.cannon.x + Math.cos(game.aimAngle) * 500,
    y: game.cannon.y + Math.sin(game.aimAngle) * 500
  };

  return (
    <View style={styles.screen}>
      <Hud
        levelName={game.level.name}
        score={game.score}
        status={game.status}
        onReset={game.resetLevel}
        onNextLevel={game.nextLevel}
      />
      <View
        style={styles.board}
        onLayout={onLayout}
        onStartShouldSetResponder={() => true}
        onResponderGrant={(event) => {
          game.setAimFromPoint({
            x: event.nativeEvent.locationX,
            y: event.nativeEvent.locationY
          });
        }}
        onResponderMove={(event) => {
          game.setAimFromPoint({
            x: event.nativeEvent.locationX,
            y: event.nativeEvent.locationY
          });
        }}
        onResponderRelease={game.fire}
      >
        <Svg width="100%" height="100%" viewBox={`0 0 ${size.width} ${size.height}`}>
          <Rect x={0} y={0} width={size.width} height={size.height} fill={palette.background} />
          {Array.from({ length: 8 }, (_, index) => (
            <Line
              key={`engraving-${index}`}
              x1={size.width * (0.12 + index * 0.11)}
              y1={size.height * 0.08}
              x2={size.width * (0.02 + index * 0.1)}
              y2={size.height * 0.94}
              stroke="#2a302c"
              strokeWidth={2}
            />
          ))}
          <Polygon
            points={`${size.width * 0.5},${size.height * 0.12} ${size.width * 0.88},${size.height * 0.83} ${size.width * 0.12},${size.height * 0.83}`}
            fill="#272923"
            stroke="#5b594d"
            strokeWidth={3}
          />
          <Polyline points={game.path.svg} fill="none" stroke={palette.trackGlow} strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" opacity={0.26} />
          <Polyline points={game.path.svg} fill="none" stroke={palette.track} strokeWidth={25} strokeLinecap="round" strokeLinejoin="round" />
          <Line x1={game.cannon.x} y1={game.cannon.y} x2={aimEnd.x} y2={aimEnd.y} stroke={palette.aim} strokeWidth={3} opacity={0.45} />
          {game.marbles.map((marble) => {
            if (marble.distance < 0 || marble.distance > game.path.length) {
              return null;
            }
            const point = pointAt(game.path.points, marble.distance);
            return (
              <G key={marble.id}>
                <Circle cx={point.x + 2} cy={point.y + 3} r={game.marbleRadius} fill="#000" opacity={0.25} />
                <Circle cx={point.x} cy={point.y} r={game.marbleRadius} fill={marble.color} stroke="#f8f0d6" strokeWidth={1.2} />
                <Circle cx={point.x - 4} cy={point.y - 5} r={3.5} fill="#fff" opacity={0.5} />
              </G>
            );
          })}
          {game.projectile ? (
            <G>
              <Circle cx={game.projectile.x + 2} cy={game.projectile.y + 3} r={game.marbleRadius} fill="#000" opacity={0.25} />
              <Circle cx={game.projectile.x} cy={game.projectile.y} r={game.marbleRadius} fill={game.projectile.color} stroke="#f8f0d6" strokeWidth={1.2} />
            </G>
          ) : null}
          <G rotation={(game.aimAngle * 180) / Math.PI + 90} origin={`${game.cannon.x}, ${game.cannon.y}`}>
            <Rect x={game.cannon.x - 9} y={game.cannon.y - 52} width={18} height={58} rx={9} fill="#76684d" stroke={palette.cannon} strokeWidth={3} />
          </G>
          <Circle cx={game.cannon.x} cy={game.cannon.y} r={31} fill="#3d4037" stroke={palette.cannon} strokeWidth={4} />
          <Circle cx={game.cannon.x} cy={game.cannon.y} r={16} fill={game.currentColor} stroke="#f8f0d6" strokeWidth={2} />
          <Circle cx={game.cannon.x + 29} cy={game.cannon.y + 27} r={10} fill={game.nextColor} stroke={palette.cannon} strokeWidth={2} />
        </Svg>
        <View style={styles.debugPanel} pointerEvents="none">
          <Text style={styles.debugTitle}>Log colpi - R rosso, Gi giallo, Ve verde, B blu, Vi viola, * fuori campo</Text>
          {game.debugLogs.map((log) => (
            <Text key={log.id} style={styles.debugLine} numberOfLines={3}>
              {log.message}
            </Text>
          ))}
        </View>
        {game.status !== "playing" ? (
          <View style={styles.overlay} pointerEvents="none">
            <Text style={styles.overlayTitle}>{game.status === "won" ? "Livello superato" : "Catena arrivata"}</Text>
            <Text style={styles.overlayText}>{game.status === "won" ? "Tocca il pulsante avanti" : "Tocca ricomincia"}</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background
  },
  board: {
    flex: 1,
    overflow: "hidden",
    borderTopWidth: 1,
    borderColor: "#3f443f"
  },
  overlay: {
    position: "absolute",
    left: 24,
    right: 24,
    top: "38%",
    alignItems: "center",
    padding: 18,
    borderRadius: 8,
    backgroundColor: "rgba(21, 24, 25, 0.86)",
    borderWidth: 1,
    borderColor: "#555b52"
  },
  overlayTitle: {
    color: palette.ink,
    fontSize: 26,
    fontWeight: "900",
    textAlign: "center"
  },
  overlayText: {
    color: palette.muted,
    fontSize: 14,
    marginTop: 6,
    fontWeight: "700",
    textAlign: "center"
  },
  debugPanel: {
    position: "absolute",
    left: 10,
    right: 10,
    bottom: 10,
    maxHeight: 164,
    padding: 10,
    borderRadius: 8,
    backgroundColor: "rgba(21, 24, 25, 0.86)",
    borderWidth: 1,
    borderColor: "#4d544d"
  },
  debugTitle: {
    color: palette.cannon,
    fontSize: 11,
    fontWeight: "900",
    textTransform: "uppercase",
    marginBottom: 4
  },
  debugLine: {
    color: palette.ink,
    fontSize: 11,
    lineHeight: 15,
    fontFamily: "monospace",
    marginTop: 2
  }
});
