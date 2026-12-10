import { ChatAttachment, ChatComposer, ChatComposerBar, ChatDisclaimer } from "@kit/ui";
import { TelescopeIcon } from "lucide-react";
import * as React from "react";
import { fileDetail, type SlashItem } from "../../shared/composer-demo";
import { AddMenu, Dictation, PermissionMenu, ProjectPicker, SlashMenu, slashMatches, ToolChip, VoiceMode, VoiceModeButton } from "./composer-tools";
import { ModelPicker } from "./model-picker";

export interface PromptBoxProps {
  /** stacked: the new-chat screen (tools inside the box, project / model / mode under it); inline: a thread. */
  layout: "stacked" | "inline";
  value: string;
  onValueChange: (value: string) => void;
  onSubmit: (value: string) => void;
  running?: boolean;
  onStop?: () => void;
  disabled?: boolean;
  onOpenArtifacts?: () => void;
  onOpenPlugins?: () => void;
  onNewProject?: () => void;
}

const noop = () => {};

/**
 * The reference prompt box with every tool working: + menu (upload with ⌘U, artifacts, design system, plugins,
 * devices, research, memory), dictation and its settings, voice mode, the "/" menu, attachments, and the project,
 * model and permission-mode pickers. The send button appears (brand-filled) once there is text.
 */
export function PromptBox({ layout, value, onValueChange, onSubmit, running = false, onStop, disabled = false, onOpenArtifacts = noop, onOpenPlugins = noop, onNewProject = noop }: PromptBoxProps) {
  const stacked = layout === "stacked";
  const [files, setFiles] = React.useState<{ name: string; detail: string }[]>([]);
  const [research, setResearch] = React.useState(false);
  const [memory, setMemory] = React.useState(true);
  const [voice, setVoice] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const [slashActive, setSlashActive] = React.useState(0);
  const [slashClosed, setSlashClosed] = React.useState(false);
  const fileInput = React.useRef<HTMLInputElement>(null);
  const upload = React.useCallback(() => fileInput.current?.click(), []);
  const valueRef = React.useRef(value);
  valueRef.current = value;
  const append = React.useCallback((text: string) => onValueChange(valueRef.current.trim() ? `${valueRef.current.trimEnd()} ${text}` : text), [onValueChange]);

  React.useEffect(() => {
    if (disabled) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLocaleLowerCase("en-US") === "u") {
        e.preventDefault();
        upload();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [upload, disabled]);

  const slash = slashClosed || disabled ? null : slashMatches(value);
  const pick = (item: SlashItem) => {
    if (item.id === "upload") {
      onValueChange("");
      upload();
    } else onValueChange(`/${item.label.toLocaleLowerCase("tr-TR")} `);
    setSlashActive(0);
  };

  const addMenu = (
    <AddMenu
      disabled={disabled}
      onUpload={upload}
      onOpenArtifacts={onOpenArtifacts}
      onOpenPlugins={onOpenPlugins}
      onInsert={onValueChange}
      research={research}
      onResearchChange={setResearch}
      memory={memory}
      onMemoryChange={setMemory}
    />
  );
  const researchChip = research ? <ToolChip label="Araştırma" icon={<TelescopeIcon />} onRemove={() => setResearch(false)} /> : null;
  const voiceButton = <VoiceModeButton disabled={disabled} onClick={() => setVoice(true)} />;
  const dictation = <Dictation disabled={disabled} onText={append} />;

  return (
    <div className="flex w-full flex-col">
      <div className="relative w-full">
        {slash ? <SlashMenu items={slash} active={Math.min(slashActive, slash.length - 1)} onHover={setSlashActive} onPick={pick} /> : null}
        <ChatComposer
          layout={layout}
          value={value}
          onValueChange={(v) => {
            onValueChange(v);
            setSlashClosed(false);
            setSlashActive(0);
          }}
          onSubmit={(v) => {
            onSubmit(v);
            setFiles([]);
          }}
          running={running}
          onStop={onStop}
          disabled={disabled}
          sendWhenEmpty={stacked ? "hidden" : "disabled"}
          // reference app: the hint about "/" appears once the text box has focus.
          placeholder={stacked ? (focused ? "Beceriler için / yazın" : "Size nasıl yardımcı olabilirim?") : "Yanıtla"}
          label={stacked ? "Mesajınızı yazın" : "Yanıtla"}
          sendLabel="Mesajı gönder"
          stopLabel="Durdur"
          onFocus={(e) => e.target instanceof HTMLTextAreaElement && setFocused(true)}
          onBlur={(e) => e.target instanceof HTMLTextAreaElement && setFocused(false)}
          onKeyDownCapture={(e) => {
            if (!slash) return;
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              const n = Math.max(1, slash.length);
              setSlashActive((a) => (a + (e.key === "ArrowDown" ? 1 : n - 1)) % n);
            } else if ((e.key === "Enter" || e.key === "Tab") && slash.length > 0) {
              e.preventDefault();
              e.stopPropagation();
              pick(slash[Math.min(slashActive, slash.length - 1)]!);
            } else if (e.key === "Escape") {
              e.preventDefault();
              setSlashClosed(true);
            }
          }}
          header={
            files.length > 0 ? (
              <div className="flex flex-wrap gap-2 px-1 pt-1">
                {files.map((f, i) => (
                  <ChatAttachment key={`${f.name}-${i}`} name={f.name} detail={f.detail} removeLabel="Kaldır" onRemove={() => setFiles((cur) => cur.filter((_, j) => j !== i))} />
                ))}
              </div>
            ) : undefined
          }
          leading={
            stacked ? (
              <>
                {addMenu}
                {researchChip}
              </>
            ) : undefined
          }
          trailing={
            stacked ? (
              // With text, voice mode moves left of the mic so the send button can sit at the end (reference app).
              value.trim() ? (
                <>
                  {voiceButton}
                  {dictation}
                </>
              ) : (
                <>
                  {dictation}
                  {voiceButton}
                </>
              )
            ) : undefined
          }
        />
      </div>
      {stacked ? (
        <ChatComposerBar>
          <ProjectPicker onNewProject={onNewProject} disabled={disabled} />
          <div className="ml-auto flex items-center">
            <ModelPicker size="sm" disabled={disabled} />
            <PermissionMenu disabled={disabled} />
          </div>
        </ChatComposerBar>
      ) : (
        <ChatComposerBar className="gap-0.5">
          {addMenu}
          {dictation}
          {researchChip}
          <ChatDisclaimer className="grow">Kit yapay zekâdır ve hata yapabilir.</ChatDisclaimer>
          <ModelPicker size="xs" disabled={disabled} />
          <PermissionMenu size="xs" disabled={disabled} />
        </ChatComposerBar>
      )}
      <input
        ref={fileInput}
        type="file"
        multiple
        hidden
        aria-label="Dosya yükle"
        onChange={(e) => {
          const list = [...(e.target.files ?? [])].map((f) => ({ name: f.name, detail: fileDetail(f.name, f.size) }));
          setFiles((cur) => [...cur, ...list]);
          e.target.value = "";
        }}
      />
      <VoiceMode open={voice} onOpenChange={setVoice} />
    </div>
  );
}
