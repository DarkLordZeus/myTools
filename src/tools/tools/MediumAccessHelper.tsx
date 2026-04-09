import { useMemo, useState } from "react";
import { normalizeHttps, safeParseUrl } from "../lib/urls";
import { CopyButton, OpenButton } from "../ui/Buttons";
import { FieldRow } from "../ui/FieldRow";
import "../ui/ui.css";

function normalizeMediumUrl(raw: string): {
  normalized?: string;
  error?: string;
} {
  const parsed = safeParseUrl(raw);
  if (!parsed) return { error: "Enter a valid URL." };
  const url = normalizeHttps(parsed);
  const freediumHost = "https://freedium-mirror.cfd/";
  const host = url.hostname.toLowerCase();
  const isMedium =
    host === "medium.com" ||
    host.endsWith(".medium.com") ||
    host === "link.medium.com" ||
    host.endsWith(".medium.com.");
  if (!isMedium) return { error: "This tool is only for Medium links." };

  // Drop tracking-ish query params, keep content-relevant params if any.
  url.hash = "";
  const allowedParams = new Set<string>(["source"]);
  for (const key of Array.from(url.searchParams.keys())) {
    if (!allowedParams.has(key)) url.searchParams.delete(key);
  }

  return { normalized: freediumHost + url.toString() };
}

export function MediumAccessHelper() {
  const [input, setInput] = useState("");

  const result = useMemo(() => normalizeMediumUrl(input), [input]);
  const normalized = result.normalized;

  return (
    <div className="tool">
      <div className="row">
        <textarea
          className="input input--mono"
          placeholder="Paste a Medium article URL…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={3}
        />
      </div>

      <FieldRow
        label="Normalized URL"
        value={normalized}
        mono
        actions={
          <>
            <CopyButton text={normalized} />
            <OpenButton href={normalized} />
          </>
        }
        helperText={result.error}
      />

      <div className="note">
        <strong>Note:</strong> This app doesn’t bypass paywalls or redirect to
        mirror sites. If an article is members-only, legitimate options include:
        <ul style={{ margin: "8px 0 0", paddingLeft: 18 }}>
          <li>Author “gift” link (free access link shared by the author)</li>
          <li>Publication may have free posts or temporary free access</li>
          <li>Library / institutional access (if available)</li>
          <li>Ask the author for a copy or summary</li>
        </ul>
      </div>
    </div>
  );
}
