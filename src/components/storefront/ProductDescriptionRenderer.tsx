import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";

interface ProductDescriptionRendererProps {
  contentId: string | null;
  fallbackText: string;
  noDescriptionText: string;
  errorText: string;
}

async function fetchMarkdownContent(
  contentId: string
): Promise<string | null> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  if (!cloudName) return null;

  const url = `https://res.cloudinary.com/${cloudName}/raw/upload/products/descriptions/${contentId}.md`;

  try {
    const res = await fetch(url, { next: { revalidate: 3600 } });
    if (!res.ok) return null;
    return res.text();
  } catch {
    return null;
  }
}

export async function ProductDescriptionRenderer({
  contentId,
  fallbackText,
  noDescriptionText,
  errorText,
}: ProductDescriptionRendererProps) {
  if (!contentId) {
    return (
      <div className="prose prose-sm md:prose-base max-w-none text-gray-700">
        <p>{fallbackText}</p>
        <p className="mt-4 italic text-gray-500">{noDescriptionText}</p>
      </div>
    );
  }

  const markdown = await fetchMarkdownContent(contentId);

  if (!markdown) {
    return (
      <div className="prose prose-sm md:prose-base max-w-none text-gray-700">
        <p>{fallbackText}</p>
        <p className="mt-4 italic text-red-400">{errorText}</p>
      </div>
    );
  }

  return (
    <div className="prose prose-sm md:prose-base max-w-none text-gray-700 prose-headings:text-gray-900 prose-a:text-[#186BA3] prose-strong:text-gray-900 prose-img:rounded-xl prose-table:border-collapse prose-th:bg-gray-50 prose-th:p-3 prose-th:text-left prose-th:font-semibold prose-th:text-gray-900 prose-td:p-3 prose-td:border-t prose-td:border-gray-200">
      <Markdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
        {markdown}
      </Markdown>
    </div>
  );
}
