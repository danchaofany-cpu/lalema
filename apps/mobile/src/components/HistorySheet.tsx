import type { BowelRecord, BristolType } from "@lalema/shared";
import { ChevronLeft, ChevronRight, Clock3, Edit3, Glasses } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { Animated, Easing, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radii, spacing } from "../theme";
import { BottomSheetModal, BottomSheetScrollView } from "./BottomSheetModal";

type HistorySheetProps = {
  records: BowelRecord[];
  selectedRecordId: string | null;
  visible: boolean;
  onClose: () => void;
  onEditRecord?: (record: BowelRecord) => void;
  onSelectRecord: (recordId: string | null) => void;
};

const formatDateTime = (value: string) =>
  new Date(value).toLocaleString("zh-CN", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const formatTime = (value: string) => new Date(value).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });

const colorForRecord = (record: BowelRecord) => {
  if (record.color.includes("绿")) return "#879A6B";
  if (record.color.includes("黄")) return "#D9A05B";
  if (record.color.includes("红")) return "#C44D4D";
  if (record.color.includes("黑") || record.color.includes("深")) return "#4A4A4A";
  return "#A67C52";
};

const bristolStyle: Record<BristolType, { bg: string; color: string; label: string }> = {
  1: { bg: "#F9F7F3", color: "#C2A878", label: "偏干结" },
  2: { bg: "#F7F5F0", color: "#B8A175", label: "块状" },
  3: { bg: "#F2F7F0", color: "#98B58B", label: "正常" },
  4: { bg: "#EBF3EE", color: "#89B59A", label: "理想" },
  5: { bg: "#FCF8F2", color: "#E8C396", label: "略松散" },
  6: { bg: "#FDF5EF", color: "#DEAA7D", label: "糊状" },
  7: { bg: "#FBF1EA", color: "#D18E66", label: "水状" },
};

const formatAiTitle = (confidence: number) => (confidence <= 0 ? "AI 辅助未完成" : "AI 初步判断");
const formatAiMeta = (confidence: number) => (confidence <= 0 ? "已手动确认" : `置信度 ${Math.round(confidence * 100)}%`);

export function HistorySheet({ onClose, onEditRecord, onSelectRecord, records, selectedRecordId, visible }: HistorySheetProps) {
  const selectedRecord = records.find((record) => record.id === selectedRecordId) ?? null;
  const showDetail = Boolean(selectedRecord);
  const contentProgress = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!visible) {
      return;
    }

    contentProgress.setValue(0);
    Animated.timing(contentProgress, {
      duration: 220,
      easing: Easing.out(Easing.cubic),
      toValue: 1,
      useNativeDriver: true,
    }).start();
  }, [contentProgress, selectedRecordId, visible]);

  const contentTranslateY = contentProgress.interpolate({ inputRange: [0, 1], outputRange: [14, 0] });

  return (
    <BottomSheetModal dimOpacity={0.2} onClose={onClose} sheetStyle={styles.sheet} visible={visible}>
        <View style={styles.handle} />
        <Animated.View style={[styles.sheetContent, { opacity: contentProgress, transform: [{ translateY: contentTranslateY }] }]}>
          {showDetail && selectedRecord ? (
            <RecordDetail record={selectedRecord} onBack={() => onSelectRecord(null)} onClose={onClose} onEdit={onEditRecord} />
          ) : (
            <HistoryList records={records} onClose={onClose} onSelectRecord={onSelectRecord} />
          )}
        </Animated.View>
    </BottomSheetModal>
  );
}

function HistoryList({ onClose, onSelectRecord, records }: { records: BowelRecord[]; onClose: () => void; onSelectRecord: (recordId: string) => void }) {
  return (
    <>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>最近记录</Text>
          <Text style={styles.subtitle}>回看每一次顺手记录</Text>
        </View>
        <Pressable hitSlop={10} onPress={onClose} style={styles.closeButton}>
          <Text style={styles.closeText}>完成</Text>
        </Pressable>
      </View>

      <BottomSheetScrollView contentContainerStyle={records.length ? styles.listContent : styles.emptyContent} showsVerticalScrollIndicator={false}>
        {records.length ? (
          records.map((record, index) => (
            <Pressable
              key={record.id}
              onPress={() => onSelectRecord(record.id)}
              style={[styles.historyItem, index < records.length - 1 && styles.historyItemBorder]}
            >
              <View style={styles.historyInfo}>
                <View style={styles.historyMainRow}>
                  <View style={[styles.colorDot, { backgroundColor: colorForRecord(record) }]} />
                  <Text style={styles.historyMainText}>Bristol {record.bristolType}型 · {record.tendency}</Text>
                </View>
                <Text style={styles.historyTags} numberOfLines={1}>
                  {record.habits.length ? record.habits.join(" · ") : record.color}
                </Text>
              </View>
              <View style={styles.historyRight}>
                <Text style={styles.historyTime}>{formatDateTime(record.recordedAt)}</Text>
                <ChevronRight color={colors.subtle} size={18} strokeWidth={2.4} />
              </View>
            </Pressable>
          ))
        ) : (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Clock3 color={colors.primary} size={28} strokeWidth={2.5} />
            </View>
            <Text style={styles.emptyTitle}>还没有记录</Text>
            <Text style={styles.emptyText}>完成第一次记录后，会在这里按时间展示。</Text>
          </View>
        )}
      </BottomSheetScrollView>
    </>
  );
}

function RecordDetail({ onBack, onClose, onEdit, record }: { onBack: () => void; onClose: () => void; onEdit?: (record: BowelRecord) => void; record: BowelRecord }) {
  const typeStyle = bristolStyle[record.bristolType];
  const [photoRevealed, setPhotoRevealed] = useState(false);

  useEffect(() => {
    setPhotoRevealed(false);
  }, [record.id]);

  return (
    <>
      <View style={styles.detailHeader}>
        <Pressable hitSlop={10} onPress={onBack} style={styles.backButton}>
          <ChevronLeft color={colors.text} size={20} strokeWidth={2.5} />
          <Text style={styles.backText}>列表</Text>
        </Pressable>
        <Text style={styles.detailTitle}>记录详情</Text>
        <Pressable hitSlop={10} onPress={onClose} style={styles.doneButton}>
          <Text style={styles.closeText}>完成</Text>
        </Pressable>
      </View>

      <BottomSheetScrollView contentContainerStyle={styles.detailContent} showsVerticalScrollIndicator={false}>
        <View style={styles.detailHero}>
          <View style={[styles.detailTypeIcon, { backgroundColor: typeStyle.bg, borderColor: typeStyle.color }]}>
            <BristolShape bgColor={typeStyle.bg} color={typeStyle.color} type={record.bristolType} />
          </View>
          <Text style={styles.detailTypeText}>类型 {record.bristolType} · {record.shape}</Text>
          <Text style={styles.detailMeta}>{formatDateTime(record.recordedAt)} 记录</Text>
        </View>

        {record.inputType === "photo" && record.photoLocalUri ? (
          <View style={styles.photoCard}>
            <Pressable
              accessibilityLabel="长按查看真实图片"
              accessibilityRole="button"
              delayLongPress={180}
              onLongPress={() => setPhotoRevealed(true)}
              onPressOut={() => setPhotoRevealed(false)}
              style={styles.photoPreviewWrap}
            >
              <Image blurRadius={photoRevealed ? 0 : 18} source={{ uri: record.photoLocalUri }} style={styles.photoPreview} />
              {!photoRevealed ? (
                <View style={styles.photoPrivacyOverlay}>
                  <View style={styles.photoPrivacyIcon}>
                    <Glasses color={colors.surfacePure} size={28} strokeWidth={2.4} />
                  </View>
                  <Text style={styles.photoPrivacyText}>长按查看真实图片</Text>
                </View>
              ) : null}
            </Pressable>
            <Text style={styles.photoText}>{record.photoRetention === "keep_for_history" ? "已选择保留到历史。" : "此记录未选择长期保留原图。"}</Text>
          </View>
        ) : null}

        <View style={styles.detailInfoList}>
          <DetailRow label="记录时间" value={formatTime(record.recordedAt)} />
          <View style={styles.detailRow}>
            <Text style={styles.detailRowLabel}>颜色倾向</Text>
            <View style={styles.detailRowValueWrap}>
              <View style={[styles.detailColorDot, { backgroundColor: colorForRecord(record) }]} />
              <Text style={styles.detailRowValue}>{record.color}</Text>
            </View>
          </View>
          <DetailRow label="状态倾向" value={record.tendency} />
          <View style={[styles.detailRow, styles.detailRowTop]}>
            <Text style={styles.detailRowLabel}>饮食与习惯</Text>
            <View style={styles.detailTags}>
              {(record.habits.length ? record.habits : ["未记录"]).map((habit) => (
                <Text key={habit} style={styles.detailTag}>
                  {habit}
                </Text>
              ))}
            </View>
          </View>
        </View>

        {record.notes ? (
          <View style={styles.notesCard}>
            <Text style={styles.notesTitle}>补充说明</Text>
            <Text style={styles.notesText}>{record.notes}</Text>
          </View>
        ) : null}

        {record.aiExplanation ? (
          <View style={styles.aiCard}>
            <Text style={styles.notesTitle}>{formatAiTitle(record.confidence)}</Text>
            <Text style={styles.notesText}>{record.aiExplanation}</Text>
            <Text style={styles.aiMeta}>{formatAiMeta(record.confidence)}</Text>
          </View>
        ) : null}
      </BottomSheetScrollView>

      <View style={styles.detailActions}>
        <Pressable onPress={onBack} style={styles.secondaryButton}>
          <Text style={styles.secondaryButtonText}>返回列表</Text>
        </Pressable>
        {onEdit ? (
          <Pressable onPress={() => onEdit(record)} style={styles.primaryButton}>
            <Edit3 color={colors.surfacePure} size={18} strokeWidth={2.5} />
            <Text style={styles.primaryButtonText}>编辑记录</Text>
          </Pressable>
        ) : null}
      </View>
    </>
  );
}

function BristolShape({ bgColor, color, type }: { bgColor: string; color: string; type: BristolType }) {
  if (type === 1) {
    return (
      <View style={styles.bristolShapeLarge}>
        <View style={[styles.bristolPebbleLarge, styles.bristolPebbleLargeOne, { backgroundColor: color }]} />
        <View style={[styles.bristolPebbleLarge, styles.bristolPebbleLargeTwo, { backgroundColor: color }]} />
        <View style={[styles.bristolPebbleLarge, styles.bristolPebbleLargeThree, { backgroundColor: color }]} />
      </View>
    );
  }

  if (type === 2) {
    return (
      <View style={styles.bristolShapeLarge}>
        <View style={[styles.bristolLogLarge, { backgroundColor: color }]}>
          <View style={[styles.bristolSpotLarge, styles.bristolSpotLargeOne, { backgroundColor: bgColor }]} />
          <View style={[styles.bristolSpotLarge, styles.bristolSpotLargeTwo, { backgroundColor: bgColor }]} />
          <View style={[styles.bristolSpotLarge, styles.bristolSpotLargeThree, { backgroundColor: bgColor }]} />
        </View>
      </View>
    );
  }

  if (type === 3) {
    return (
      <View style={styles.bristolShapeLarge}>
        <View style={[styles.bristolSausageLarge, { backgroundColor: color }]}>
          <View style={[styles.bristolStripeLarge, { backgroundColor: bgColor, left: 12, top: 4 }]} />
          <View style={[styles.bristolStripeLarge, { backgroundColor: bgColor, left: 25, top: 4 }]} />
          <View style={[styles.bristolStripeLarge, { backgroundColor: bgColor, left: 19, top: 12 }]} />
        </View>
      </View>
    );
  }

  if (type === 4) {
    return (
      <View style={styles.bristolShapeLarge}>
        <View style={[styles.bristolSmoothLarge, { backgroundColor: color }]} />
      </View>
    );
  }

  if (type === 5) {
    return (
      <View style={styles.bristolShapeLarge}>
        <View style={[styles.bristolSoftBlobLarge, styles.bristolSoftBlobLargeOne, { backgroundColor: color }]} />
        <View style={[styles.bristolSoftBlobLarge, styles.bristolSoftBlobLargeTwo, { backgroundColor: color }]} />
      </View>
    );
  }

  if (type === 6) {
    return (
      <View style={styles.bristolShapeLarge}>
        <View style={[styles.bristolCloudLarge, styles.bristolCloudLargeBase, { backgroundColor: color }]} />
        <View style={[styles.bristolCloudLarge, styles.bristolCloudLargeOne, { backgroundColor: color }]} />
        <View style={[styles.bristolCloudLarge, styles.bristolCloudLargeTwo, { backgroundColor: color }]} />
        <View style={[styles.bristolCloudLarge, styles.bristolCloudLargeThree, { backgroundColor: color }]} />
      </View>
    );
  }

  return (
    <View style={styles.bristolShapeLarge}>
      <View style={[styles.bristolWateryLarge, { backgroundColor: color }]} />
      <View style={[styles.bristolRippleLarge, styles.bristolRippleLargeOne, { backgroundColor: color }]} />
      <View style={[styles.bristolRippleLarge, styles.bristolRippleLargeTwo, { backgroundColor: color }]} />
    </View>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailRowLabel}>{label}</Text>
      <Text style={styles.detailRowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    bottom: 0,
    left: 0,
    maxHeight: "88%",
    paddingHorizontal: spacing.xl,
    paddingTop: 18,
    position: "absolute",
    right: 0,
  },
  handle: {
    alignSelf: "center",
    backgroundColor: "#D1D1D6",
    borderRadius: 2,
    height: 4,
    marginBottom: spacing.lg,
    width: 40,
  },
  sheetContent: {
    flexShrink: 1,
  },
  headerRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  title: {
    color: colors.text,
    fontSize: 21,
    fontWeight: "900",
  },
  subtitle: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: spacing.xs,
  },
  closeButton: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  closeText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "800",
  },
  listContent: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: spacing.xl,
    overflow: "hidden",
    paddingHorizontal: spacing.lg,
  },
  historyItem: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 72,
    paddingVertical: spacing.md,
  },
  historyItemBorder: {
    borderBottomColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  historyInfo: {
    flex: 1,
    gap: 6,
    paddingRight: spacing.md,
  },
  historyMainRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.md,
  },
  colorDot: {
    borderRadius: 6,
    height: 12,
    width: 12,
  },
  historyMainText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "700",
  },
  historyTags: {
    color: colors.muted,
    fontSize: 11,
    paddingLeft: 24,
  },
  historyRight: {
    alignItems: "center",
    flexDirection: "row",
    gap: 2,
  },
  historyTime: {
    color: colors.muted,
    fontSize: 11,
  },
  emptyContent: {
    paddingBottom: spacing.xl,
  },
  emptyState: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.sm,
    padding: spacing.xl,
  },
  emptyIcon: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 28,
    height: 56,
    justifyContent: "center",
    width: 56,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
  },
  emptyText: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
  },
  detailHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  backButton: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: 16,
    flexDirection: "row",
    gap: 2,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
  },
  backText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "800",
  },
  detailTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
  },
  doneButton: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  detailContent: {
    gap: spacing.md,
    paddingBottom: spacing.md,
  },
  detailHero: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.xl,
  },
  detailTypeIcon: {
    alignItems: "center",
    borderRadius: 38,
    borderWidth: 1.5,
    height: 76,
    justifyContent: "center",
    marginBottom: spacing.md,
    width: 76,
  },
  bristolShapeLarge: {
    height: 56,
    position: "relative",
    width: 56,
  },
  bristolPebbleLarge: {
    position: "absolute",
  },
  bristolPebbleLargeOne: {
    borderRadius: 8,
    height: 13,
    left: 13,
    top: 20,
    width: 13,
  },
  bristolPebbleLargeTwo: {
    borderRadius: 10,
    height: 17,
    left: 29,
    top: 14,
    width: 17,
  },
  bristolPebbleLargeThree: {
    borderRadius: 9,
    height: 15,
    left: 24,
    top: 31,
    width: 15,
  },
  bristolLogLarge: {
    borderRadius: 14,
    height: 22,
    left: 9,
    overflow: "hidden",
    position: "absolute",
    top: 18,
    width: 38,
  },
  bristolSpotLarge: {
    borderRadius: 4,
    opacity: 0.82,
    position: "absolute",
  },
  bristolSpotLargeOne: {
    height: 6,
    left: 11,
    top: 5,
    width: 6,
  },
  bristolSpotLargeTwo: {
    height: 5,
    left: 20,
    top: 13,
    width: 5,
  },
  bristolSpotLargeThree: {
    height: 7,
    left: 28,
    top: 6,
    width: 7,
  },
  bristolSausageLarge: {
    borderRadius: 12,
    height: 20,
    left: 10,
    position: "absolute",
    top: 18,
    width: 36,
  },
  bristolStripeLarge: {
    borderRadius: 2,
    height: 8,
    opacity: 0.72,
    position: "absolute",
    width: 4,
  },
  bristolSmoothLarge: {
    borderRadius: 9,
    height: 16,
    left: 7,
    position: "absolute",
    top: 20,
    width: 42,
  },
  bristolSoftBlobLarge: {
    position: "absolute",
  },
  bristolSoftBlobLargeOne: {
    borderRadius: 12,
    height: 20,
    left: 13,
    top: 24,
    width: 20,
  },
  bristolSoftBlobLargeTwo: {
    borderRadius: 14,
    height: 24,
    left: 27,
    top: 18,
    width: 24,
  },
  bristolCloudLarge: {
    position: "absolute",
  },
  bristolCloudLargeBase: {
    borderRadius: 12,
    height: 18,
    left: 7,
    top: 26,
    width: 42,
  },
  bristolCloudLargeOne: {
    borderRadius: 13,
    height: 24,
    left: 11,
    top: 19,
    width: 24,
  },
  bristolCloudLargeTwo: {
    borderRadius: 15,
    height: 28,
    left: 24,
    top: 14,
    width: 28,
  },
  bristolCloudLargeThree: {
    borderRadius: 10,
    height: 18,
    left: 35,
    top: 25,
    width: 18,
  },
  bristolWateryLarge: {
    borderRadius: 18,
    height: 19,
    left: 6,
    position: "absolute",
    top: 27,
    width: 44,
  },
  bristolRippleLarge: {
    borderRadius: 3,
    height: 5,
    opacity: 0.45,
    position: "absolute",
  },
  bristolRippleLargeOne: {
    left: 15,
    top: 16,
    transform: [{ rotate: "-10deg" }],
    width: 14,
  },
  bristolRippleLargeTwo: {
    left: 29,
    top: 15,
    transform: [{ rotate: "10deg" }],
    width: 16,
  },
  detailTypeText: {
    color: colors.text,
    fontSize: 19,
    fontWeight: "900",
  },
  detailMeta: {
    color: colors.muted,
    fontSize: 12,
    marginTop: spacing.xs,
  },
  photoCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.md,
  },
  photoPreviewWrap: {
    aspectRatio: 1.6,
    backgroundColor: colors.border,
    borderRadius: 18,
    overflow: "hidden",
    position: "relative",
    width: "100%",
  },
  photoPreview: {
    height: "100%",
    width: "100%",
  },
  photoPrivacyOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
    gap: spacing.sm,
    justifyContent: "center",
  },
  photoPrivacyIcon: {
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.46)",
    borderRadius: 28,
    height: 56,
    justifyContent: "center",
    width: 56,
  },
  photoPrivacyText: {
    color: colors.surfacePure,
    fontSize: 12,
    fontWeight: "800",
  },
  photoText: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: spacing.sm,
  },
  detailInfoList: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.lg,
  },
  detailRow: {
    alignItems: "center",
    borderBottomColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 52,
    paddingVertical: spacing.sm,
  },
  detailRowTop: {
    alignItems: "flex-start",
  },
  detailRowLabel: {
    color: colors.muted,
    fontSize: 13,
  },
  detailRowValue: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "800",
  },
  detailRowValueWrap: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
  },
  detailColorDot: {
    borderRadius: 12,
    height: 24,
    width: 24,
  },
  detailTags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
    justifyContent: "flex-end",
    maxWidth: "62%",
  },
  detailTag: {
    backgroundColor: colors.primaryMuted,
    borderRadius: radii.pill,
    color: colors.primaryDark,
    fontSize: 11,
    fontWeight: "800",
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
  },
  notesCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.lg,
  },
  notesTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "900",
    marginBottom: spacing.sm,
  },
  notesText: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
  },
  aiCard: {
    backgroundColor: colors.primaryMuted,
    borderColor: "#D7EECF",
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.lg,
  },
  aiMeta: {
    color: colors.primaryDark,
    fontSize: 12,
    fontWeight: "900",
    marginTop: spacing.sm,
  },
  detailActions: {
    backgroundColor: colors.background,
    flexDirection: "row",
    gap: spacing.md,
    paddingBottom: spacing.xl,
    paddingTop: spacing.md,
  },
  secondaryButton: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.pill,
    borderWidth: StyleSheet.hairlineWidth,
    flex: 1,
    justifyContent: "center",
    paddingVertical: 13,
  },
  secondaryButtonText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "800",
  },
  primaryButton: {
    alignItems: "center",
    backgroundColor: colors.text,
    borderRadius: radii.pill,
    flex: 1,
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "center",
    paddingVertical: 13,
  },
  primaryButtonText: {
    color: colors.surfacePure,
    fontSize: 14,
    fontWeight: "900",
  },
});
