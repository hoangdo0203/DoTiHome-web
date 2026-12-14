/** Hiển thị văn bản thuần: đoạn cách nhau bằng dòng trống, dòng bắt đầu "## " là tiêu đề. */
export function RichText({ text, className = "prose-dt" }: { text: string | null | undefined; className?: string }) {
  if (!text) return null;
  const blocks = text.replace(/\r\n/g, "\n").split(/\n{2,}|\n(?=## )/);
  return (
    <div className={className}>
      {blocks.map((raw, i) => {
        const block = raw.trim();
        if (!block) return null;
        if (block.startsWith("## ")) {
          const [heading, ...rest] = block.split("\n");
          return (
            <div key={i}>
              <h2>{heading.slice(3)}</h2>
              {rest.length > 0 && <p>{rest.join(" ")}</p>}
            </div>
          );
        }
        return <p key={i}>{block.replace(/\n/g, " ")}</p>;
      })}
    </div>
  );
}
