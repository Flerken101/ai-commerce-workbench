import { Bot, FileText, Paperclip, SendHorizontal, SlidersHorizontal, X } from "lucide-react";
import { useRef, useState } from "react";
import type { Agent, ChatMessage, FileAttachment, UserSettings } from "../types";

const maxFiles = 50;
const maxFileSize = 100 * 1024 * 1024;
const allowedExtensions = new Set([
  "pdf",
  "doc",
  "docx",
  "xls",
  "xlsx",
  "ppt",
  "pptx",
  "txt",
  "jpg",
  "jpeg",
  "png",
  "gif",
  "webp",
  "csv",
  "md",
  "rtf",
  "odt",
  "ods",
  "odp",
  "bmp",
  "svg",
  "tif",
  "tiff",
]);

const acceptTypes = Array.from(allowedExtensions)
  .map((extension) => `.${extension}`)
  .join(",");

type ChatPanelProps = {
  agent: Agent;
  messages: ChatMessage[];
  input: string;
  loading: boolean;
  error: string;
  settings: UserSettings;
  attachments: FileAttachment[];
  onInputChange: (value: string) => void;
  onAttachmentsChange: (files: FileAttachment[]) => void;
  onSubmit: () => void;
  onSettingsChange: (settings: UserSettings) => void;
};

export function ChatPanel({
  agent,
  messages,
  input,
  loading,
  error,
  settings,
  attachments,
  onInputChange,
  onAttachmentsChange,
  onSubmit,
  onSettingsChange,
}: ChatPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileError, setFileError] = useState("");

  function getExtension(fileName: string) {
    return fileName.includes(".") ? fileName.split(".").pop()?.toLowerCase() || "" : "";
  }

  function formatFileSize(size: number) {
    if (size >= 1024 * 1024) return `${(size / 1024 / 1024).toFixed(1)} MB`;
    return `${Math.max(1, Math.round(size / 1024))} KB`;
  }

  function handleFileChange(files: FileList | null) {
    if (!files) return;

    const incoming = Array.from(files);
    const accepted: FileAttachment[] = [];
    const rejected: string[] = [];

    for (const file of incoming) {
      const extension = getExtension(file.name);

      if (!allowedExtensions.has(extension)) {
        rejected.push(`${file.name} 类型不支持`);
        continue;
      }

      if (file.size > maxFileSize) {
        rejected.push(`${file.name} 超过 100MB`);
        continue;
      }

      accepted.push({
        id: `${file.name}-${file.lastModified}-${file.size}`,
        name: file.name,
        size: file.size,
        type: file.type || "application/octet-stream",
        extension,
      });
    }

    const deduped = [...attachments, ...accepted].filter(
      (file, index, files) => files.findIndex((item) => item.id === file.id) === index,
    );

    if (deduped.length > maxFiles) {
      onAttachmentsChange(deduped.slice(0, maxFiles));
      rejected.push(`最多只能选择 ${maxFiles} 个文件`);
    } else {
      onAttachmentsChange(deduped);
    }

    setFileError(rejected.slice(0, 3).join("；"));
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function removeAttachment(fileId: string) {
    onAttachmentsChange(attachments.filter((file) => file.id !== fileId));
    setFileError("");
  }

  return (
    <section className="chat-panel">
      <div className="chat-header">
        <div>
          <span>任务执行区</span>
          <strong>{agent.name}</strong>
        </div>
        <div className="model-settings">
          <SlidersHorizontal size={16} />
          <input
            aria-label="模型"
            value={settings.model}
            onChange={(event) => onSettingsChange({ ...settings, model: event.target.value })}
          />
          <label>
            温度
            <input
              aria-label="温度"
              max="1"
              min="0"
              step="0.1"
              type="number"
              value={settings.temperature}
              onChange={(event) => onSettingsChange({ ...settings, temperature: Number(event.target.value) })}
            />
          </label>
        </div>
      </div>
      <div className="message-list">
        {messages.length === 0 ? (
          <div className="empty-state">
            <Bot size={34} />
            <strong>输入商品、类目或运营问题，生成可执行方案</strong>
            <span>{agent.recommendedInput}</span>
          </div>
        ) : (
          messages.map((message) => (
            <div className={`message ${message.role}`} key={message.id}>
              <span>{message.role === "user" ? "你" : agent.name}</span>
              <p>{message.content}</p>
              {message.attachments?.length ? (
                <div className="message-attachments">
                  {message.attachments.map((file) => (
                    <em key={file.id}>
                      <FileText size={14} />
                      {file.name}
                    </em>
                  ))}
                </div>
              ) : null}
            </div>
          ))
        )}
      </div>
      {error ? <div className="error-banner">{error}</div> : null}
      <div className="composer">
        <div className="composer-main">
          <textarea
            maxLength={4000}
            placeholder="请输入内容，例如：帮我为 1688 上的厨房收纳新品设计 7 天冷启动计划..."
            value={input}
            onChange={(event) => onInputChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
                onSubmit();
              }
            }}
          />
          {attachments.length ? (
            <div className="attachment-list">
              {attachments.map((file) => (
                <span key={file.id}>
                  <FileText size={14} />
                  <b>{file.name}</b>
                  <small>{formatFileSize(file.size)}</small>
                  <button type="button" aria-label={`移除 ${file.name}`} onClick={() => removeAttachment(file.id)}>
                    <X size={13} />
                  </button>
                </span>
              ))}
            </div>
          ) : null}
          {fileError ? <div className="file-error">{fileError}</div> : null}
        </div>
        <div className="composer-actions">
          <input
            ref={fileInputRef}
            className="file-input"
            type="file"
            multiple
            accept={acceptTypes}
            onChange={(event) => handleFileChange(event.target.files)}
          />
          <button
            className="upload-button"
            type="button"
            title="上传文件，最多 50 个，单文件 100MB"
            aria-label="上传文件"
            onClick={() => fileInputRef.current?.click()}
          >
            <Paperclip size={18} />
          </button>
          <button
            className="send-button"
            disabled={loading || (!input.trim() && attachments.length === 0)}
            type="button"
            onClick={onSubmit}
          >
            <SendHorizontal size={18} />
            {loading ? "生成中" : "发送"}
          </button>
        </div>
      </div>
    </section>
  );
}
