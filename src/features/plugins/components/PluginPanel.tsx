/**
 * プラグイン管理パネル
 *
 * ZIP ドラッグ＆ドロップによるインストール、プラグイン一覧表示、
 * 有効化トグル、アンインストール機能を提供する。
 */

import { useState, useCallback, useRef } from "react";
import { usePluginStore } from "../store/pluginStore";
import { parsePluginZip } from "../utils/zipParser";
import type { StoredPlugin } from "../types";
import { Button } from "@/shared/ui/components/button";
import { ScrollArea } from "@/shared/ui/components/scroll-area";
import { Switch } from "@/shared/ui/switch";
import {
  Upload,
  Trash2,
  Package,
  Loader2,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

/** 1件のプラグインアイテム */
function PluginItem({
  plugin,
  onToggle,
  onUninstall,
}: {
  plugin: StoredPlugin;
  onToggle: (id: string) => void;
  onUninstall: (id: string) => void;
}) {
  const { manifest, enabled } = plugin;

  return (
    <div
      className={`
        flex items-center gap-3 rounded-lg border p-3 transition-colors
        ${enabled ? "border-zinc-700 bg-zinc-900/50" : "border-zinc-800 bg-zinc-900/20 opacity-60"}
      `}
    >
      <Package className="h-5 w-5 shrink-0 text-zinc-400" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-medium">{manifest.name}</span>
          <span className="shrink-0 text-xs text-zinc-500">v{manifest.version}</span>
        </div>
        <p className="truncate text-xs text-zinc-500">
          by {manifest.author}
        </p>
        <p className="truncate text-xs text-zinc-400">
          {manifest.description}
        </p>
      </div>
      <Switch
        checked={enabled}
        onCheckedChange={() => onToggle(plugin.id)}
      />
      <Button
        variant="destructive"
        size="icon-xs"
        onClick={() => onUninstall(plugin.id)}
        title="アンインストール"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}

/** ドラッグ＆ドロップ対応 ZIP アップロードエリア */
function DropZone({
  onFile,
  isParsing,
}: {
  onFile: (file: File) => void;
  isParsing: boolean;
}) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      const files = e.dataTransfer.files;
      if (files.length > 0 && files[0].name.endsWith(".zip")) {
        onFile(files[0]);
      }
    },
    [onFile]
  );

  const handleClick = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) {
        onFile(files[0]);
        // 同じファイルを再度選択できるようにリセット
        e.target.value = "";
      }
    },
    [onFile]
  );

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleClick}
      className={`
        flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-6
        cursor-pointer transition-colors
        ${isDragging ? "border-zinc-300 bg-zinc-800/50" : "border-zinc-700 hover:border-zinc-500 hover:bg-zinc-800/30"}
        ${isParsing ? "pointer-events-none opacity-60" : ""}
      `}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".zip"
        className="hidden"
        onChange={handleInputChange}
        disabled={isParsing}
      />
      {isParsing ? (
        <>
          <Loader2 className="h-8 w-8 animate-spin text-zinc-400" />
          <span className="text-sm text-zinc-400">解析中...</span>
        </>
      ) : (
        <>
          <Upload className="h-8 w-8 text-zinc-500" />
          <span className="text-sm text-zinc-400">
            ZIP ファイルをドロップ、またはクリックして選択
          </span>
        </>
      )}
    </div>
  );
}

/** プラグイン管理パネル */
export function PluginPanel() {
  const { plugins, isLoading, installPlugin, uninstallPlugin, togglePlugin } =
    usePluginStore();
  const [isParsing, setIsParsing] = useState(false);
  const [lastStatus, setLastStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const handleFile = useCallback(
    async (file: File) => {
      setIsParsing(true);
      setLastStatus(null);
      try {
        const result = await parsePluginZip(file);
        if (result.success) {
          await installPlugin(result.plugin);
          setLastStatus({
            type: "success",
            message: `インストールしました: ${result.plugin.manifest.name}`,
          });
        } else {
          setLastStatus({
            type: "error",
            message: result.errors.join("\n"),
          });
        }
      } catch (err) {
        setLastStatus({
          type: "error",
          message:
            err instanceof Error
              ? err.message
              : "不明なエラーが発生しました",
        });
      } finally {
        setIsParsing(false);
      }
    },
    [installPlugin]
  );

  const handleToggle = useCallback(
    (id: string) => {
      togglePlugin(id);
    },
    [togglePlugin]
  );

  const handleUninstall = useCallback(
    (id: string) => {
      uninstallPlugin(id);
    },
    [uninstallPlugin]
  );

  return (
    <div className="flex h-full flex-col gap-4 p-4">
      <h2 className="text-lg font-semibold">プラグイン管理</h2>

      {/* ZIP アップロードエリア */}
      <DropZone onFile={handleFile} isParsing={isParsing} />

      {/* ステータス表示 */}
      {lastStatus?.type === "success" && (
        <div className="flex items-center gap-2 rounded-lg border border-green-800 bg-green-900/30 p-3 text-sm text-green-300">
          <CheckCircle className="h-4 w-4 shrink-0" />
          <span>{lastStatus.message}</span>
        </div>
      )}
      {lastStatus?.type === "error" && (
        <div className="flex items-start gap-2 rounded-lg border border-red-800 bg-red-900/30 p-3 text-sm text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <pre className="whitespace-pre-wrap font-sans text-xs">
            {lastStatus.message}
          </pre>
        </div>
      )}

      {/* プラグイン一覧 */}
      <div className="flex-1 overflow-hidden">
        <h3 className="mb-2 text-sm font-medium text-zinc-400">
          インストール済みプラグイン ({plugins.length})
        </h3>
        {isLoading ? (
          <div className="flex items-center gap-2 py-4 text-sm text-zinc-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            読み込み中...
          </div>
        ) : plugins.length === 0 ? (
          <p className="py-4 text-center text-sm text-zinc-500">
            インストール済みプラグインはありません。ZIP ファイルをドロップしてください。
          </p>
        ) : (
          <ScrollArea className="h-full">
            <div className="flex flex-col gap-2 pr-2">
              {plugins.map((plugin) => (
                <PluginItem
                  key={plugin.id}
                  plugin={plugin}
                  onToggle={handleToggle}
                  onUninstall={handleUninstall}
                />
              ))}
            </div>
          </ScrollArea>
        )}
      </div>
    </div>
  );
}
