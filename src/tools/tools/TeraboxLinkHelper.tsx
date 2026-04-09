import { useMemo, useState } from "react";
import { parseTeraboxLink } from "../lib/terabox";
import { CopyButton } from "../ui/Buttons";
import { FieldRow } from "../ui/FieldRow";
import "../ui/ui.css";

export function TeraboxLinkHelper() {
  const [input, setInput] = useState("");
  const [videoData, setVideoData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const parsed = useMemo(() => {
    if (!input.trim()) return {};
    return parseTeraboxLink(input);
  }, [input]);

  const normalizedUrl =
    "normalizedUrl" in parsed ? parsed.normalizedUrl : undefined;

  const shareId = "shareId" in parsed ? parsed.shareId : undefined;

  const error = "error" in parsed ? parsed.error : undefined;

  async function fetchVideoData() {
    if (!shareId) return;

    setLoading(true);

    try {
      const response = await fetch(
        `https://tera-core.vercel.app/api?url=https://terabox.com/s/${shareId}`,
      );

      const json = await response.json();

      if (json.status !== "success") {
        throw new Error("Failed to fetch Terabox data");
      }

      const file = json.files?.[0];

      if (!file) {
        throw new Error("No files found in response");
      }

      setVideoData({
        title: file.filename,
        thumbnail: file.thumbnails?.["360x270"],
        fastDownload: file.download_link,
        hdDownload: file.download_link,
        streamUrl: file.download_link,
      });
    } catch (err) {
      console.error(err);
    }

    setLoading(false);
  }

  const streamUrl = shareId
    ? `https://apis.forn.fun/tera/data.php?id=${shareId}`
    : undefined;

  return (
    <div className="tool">
      <textarea
        className="input input--mono"
        placeholder="Paste a Terabox share URL…"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        rows={3}
      />

      <FieldRow
        label="Share ID"
        value={shareId}
        mono
        actions={<CopyButton text={shareId} />}
      />

      <button
        onClick={fetchVideoData}
        disabled={loading}
        className={`fetch-btn ${loading ? "loading" : ""}`}
      >
        {loading ? (
          <>
            <span className="spinner" />
            Fetching video…
          </>
        ) : (
          "🎬 Fetch Video"
        )}
      </button>

      {videoData && (
        <>
          <h3>{videoData.title}</h3>

          <video controls width="100%" poster={videoData.thumbnail}>
            <source src={videoData.fastDownload} type="video/mp4" />
          </video>

          <div style={{ marginTop: 10 }}>
            <a href={videoData.fastDownload} target="_blank" rel="noreferrer">
              Fast Download
            </a>

            <br />

            <a href={videoData.hdDownload} target="_blank" rel="noreferrer">
              HD Video
            </a>
          </div>

          <img
            src={videoData.thumbnail}
            alt="thumbnail"
            style={{ marginTop: 12, maxWidth: "100%" }}
          />
        </>
      )}

      <div className="note">
        <strong>Note:</strong> Uses external Terabox parsing APIs. If those stop
        working, playback will stop too.
      </div>
    </div>
  );
}
