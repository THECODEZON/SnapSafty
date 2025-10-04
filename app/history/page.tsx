import { HistoryList } from "@/components/history/list"

export default function HistoryPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-pretty text-3xl font-semibold">History</h1>
      <p className="mt-1 text-muted-foreground">Review past uploads with filters for labels and date ranges.</p>
      <div className="mt-6">
        <HistoryList />
      </div>
    </main>
  )
}
