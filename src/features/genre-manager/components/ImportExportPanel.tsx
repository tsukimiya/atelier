import { useState, useRef } from "react"
import { useTranslation } from "react-i18next"
import { importDataSchema } from "@/features/genre-manager/schemas"
import { useGenreManagerStore } from "@/features/genre-manager/store/genreManagerStore"
import { Button } from "@/shared/ui/components/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/ui/alert-dialog"

/** 管理ページのヘッダー用: JSONエクスポート / インポート / 全リセット */
export function ImportExportPanel() {
  const { t } = useTranslation()
  const {
    exportCustomData,
    importCustomData,
    resetAll,
    customGenres,
    customCommonTags,
  } = useGenreManagerStore()
  const [importError, setImportError] = useState<string | null>(null)
  const [importSuccess, setImportSuccess] = useState(false)
  const [resetDialogOpen, setResetDialogOpen] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  /** JSON エクスポート */
  const handleExport = () => {
    const json = exportCustomData()
    const hasData =
      Object.keys(customGenres).length > 0 ||
      Object.keys(customCommonTags).length > 0

    if (!hasData) {
      alert(t("mgmt.noExportData"))
      return
    }

    const blob = new Blob([json], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `atelier-custom-tags-${Date.now()}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  /** JSON インポート (事前バリデーション → store へ投入) */
  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()

    reader.onload = () => {
      try {
        // store の importCustomData は内部でエラーを捕捉してしまうため、
        // コンポーネント側で事前に JSON パース + Zod バリデーションを行う
        const parsed = JSON.parse(reader.result as string)
        const result = importDataSchema.safeParse(parsed)

        if (!result.success) {
          const message = result.error instanceof Error ? result.error.message : String(result.error)
          setImportError(message)
          setImportSuccess(false)
          return
        }

        importCustomData(reader.result as string)
        setImportSuccess(true)
        setImportError(null)
        setTimeout(() => setImportSuccess(false), 3000)
      } catch (err) {
        setImportError(err instanceof Error ? err.message : String(err))
        setImportSuccess(false)
      }
    }

    reader.onerror = () => {
      setImportError("File read error")
      setImportSuccess(false)
    }

    reader.readAsText(file)

    // 同じファイルの再選択を可能にするため input をリセット
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2 p-3 border-b border-zinc-800">
      {/* エクスポート */}
      <Button size="sm" variant="outline" onClick={handleExport}>
        📤 {t("mgmt.export")}
      </Button>

      {/* インポート (hidden input + button でクリック連動) */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleImport}
        className="hidden"
        aria-label={t("mgmt.import")}
      />
      <Button
        size="sm"
        variant="outline"
        onClick={() => fileInputRef.current?.click()}
      >
        📥 {t("mgmt.import")}
      </Button>

      {/* 全リセット */}
      <Button
        size="sm"
        variant="outline"
        className="text-red-400 hover:text-red-300 border-red-800 hover:border-red-700 hover:bg-red-950"
        onClick={() => setResetDialogOpen(true)}
      >
        🗑 {t("mgmt.resetAll")}
      </Button>

      {/* インポート結果メッセージ */}
      {importSuccess && (
        <span className="text-xs text-green-400 ml-2">
          {t("mgmt.importSuccess")}
        </span>
      )}
      {importError && (
        <span className="text-xs text-red-400 ml-2">
          {t("mgmt.importError")}: {importError}
        </span>
      )}

      {/* リセット確認ダイアログ */}
      <AlertDialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("mgmt.confirmResetAll")}</AlertDialogTitle>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setResetDialogOpen(false)}>
              {t("common.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                resetAll()
                setResetDialogOpen(false)
              }}
            >
              {t("mgmt.resetAll")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
