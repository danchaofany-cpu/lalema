import { type Href, useRouter } from "expo-router";
import { Clock3 } from "lucide-react-native";
import { useMemo } from "react";
import { RecordSummary } from "../src/components/RecordSummary";
import { SecondaryCard, SecondaryLeadCard, SecondaryPage } from "../src/components/SecondaryPage";
import { useRecordsStore } from "../src/store/recordsStore";

export default function HistoryScreen() {
  const router = useRouter();
  const allRecords = useRecordsStore((state) => state.records);
  const records = useMemo(() => allRecords.filter((record) => record.deletedAt === null), [allRecords]);
  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/");
  };

  return (
    <SecondaryPage title="最近记录" subtitle="回看每一次顺手记录" onBack={goBack}>
      {records.length === 0 ? (
        <SecondaryLeadCard Icon={Clock3} title="还没有记录" body="完成第一次记录后，会在这里按时间展示。" />
      ) : (
        <>
          <SecondaryCard title="记录列表" body={`${records.length} 条记录，按时间从近到远排列。`} />
          {records.map((record) => (
            <RecordSummary
              key={record.id}
              record={record}
              onPress={() => router.push({ pathname: "/records/[id]", params: { id: record.id } } as unknown as Href)}
            />
          ))}
        </>
      )}
    </SecondaryPage>
  );
}
