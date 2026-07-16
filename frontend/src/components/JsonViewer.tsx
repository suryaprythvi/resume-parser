import React, { useState } from "react";
import { Check, Copy, Download, ChevronDown, ChevronRight } from "lucide-react";

interface JsonViewerProps {
  data: any;
  fileName: string;
}

export const JsonViewer: React.FC<JsonViewerProps> = ({ data, fileName }) => {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadJson = () => {
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(data, null, 2)
    )}`;
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", jsonString);
    const safeName = fileName.replace(/\.[^/.]+$/, "");
    downloadAnchor.setAttribute("download", `${safeName}_parsed.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="flex flex-col h-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden shadow-xl">
      {/* Top Bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-400"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
          <div className="w-3 h-3 rounded-full bg-green-400"></div>
          <span className="ml-2 text-xs font-mono text-zinc-500 dark:text-zinc-400">
            {fileName.replace(/\.[^/.]+$/, "")}_parsed.json
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={copyToClipboard}
            className="p-1.5 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 transition-colors"
            title="Copy JSON"
          >
            {copied ? (
              <Check className="w-4 h-4 text-green-500 animate-pulse" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
          </button>
          <button
            onClick={downloadJson}
            className="p-1.5 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 transition-colors"
            title="Download JSON"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Code Area */}
      <div className="flex-1 p-4 font-mono text-sm overflow-y-auto bg-zinc-950 text-zinc-100">
        <JsonTree value={data} isLast={true} />
      </div>
    </div>
  );
};

// Recursive JSON Node Renderer
interface JsonTreeProps {
  value: any;
  label?: string;
  isLast?: boolean;
  depth?: number;
}

const JsonTree: React.FC<JsonTreeProps> = ({
  value,
  label,
  isLast = true,
  depth = 0,
}) => {
  const [collapsed, setCollapsed] = useState(false);

  const indent = "  ".repeat(depth);

  if (value === null) {
    return (
      <div>
        {indent}
        {label && <span className="text-purple-400">"{label}"</span>}
        {label && <span className="text-zinc-400">: </span>}
        <span className="text-gray-500 font-bold">null</span>
        {!isLast && <span className="text-zinc-400">,</span>}
      </div>
    );
  }

  if (Array.isArray(value)) {
    if (value.length === 0) {
      return (
        <div>
          {indent}
          {label && <span className="text-purple-400">"{label}"</span>}
          {label && <span className="text-zinc-400">: </span>}
          <span className="text-zinc-400">[]</span>
          {!isLast && <span className="text-zinc-400">,</span>}
        </div>
      );
    }

    return (
      <div>
        <div
          className="flex items-center cursor-pointer select-none group"
          onClick={() => setCollapsed(!collapsed)}
        >
          {indent}
          <span className="text-zinc-500 mr-0.5">
            {collapsed ? (
              <ChevronRight className="w-3.5 h-3.5 inline" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 inline" />
            )}
          </span>
          {label && <span className="text-purple-400">"{label}"</span>}
          {label && <span className="text-zinc-400">: </span>}
          <span className="text-zinc-400">[</span>
          {collapsed && (
            <span className="text-zinc-500 text-xs px-1 hover:underline">
              {value.length} items
            </span>
          )}
          {collapsed && <span className="text-zinc-400">]</span>}
          {collapsed && !isLast && <span className="text-zinc-400">,</span>}
        </div>

        {!collapsed && (
          <div>
            {value.map((item, index) => (
              <JsonTree
                key={index}
                value={item}
                depth={depth + 1}
                isLast={index === value.length - 1}
              />
            ))}
            <div>
              {indent}
              <span className="text-zinc-400">]</span>
              {!isLast && <span className="text-zinc-400">,</span>}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (typeof value === "object") {
    const keys = Object.keys(value);
    if (keys.length === 0) {
      return (
        <div>
          {indent}
          {label && <span className="text-purple-400">"{label}"</span>}
          {label && <span className="text-zinc-400">: </span>}
          <span className="text-zinc-400">{"{}"}</span>
          {!isLast && <span className="text-zinc-400">,</span>}
        </div>
      );
    }

    return (
      <div>
        <div
          className="flex items-center cursor-pointer select-none group"
          onClick={() => setCollapsed(!collapsed)}
        >
          {indent}
          <span className="text-zinc-500 mr-0.5">
            {collapsed ? (
              <ChevronRight className="w-3.5 h-3.5 inline" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 inline" />
            )}
          </span>
          {label && <span className="text-purple-400">"{label}"</span>}
          {label && <span className="text-zinc-400">: </span>}
          <span className="text-zinc-400">{"{"}</span>
          {collapsed && (
            <span className="text-zinc-500 text-xs px-1 hover:underline">
              ...
            </span>
          )}
          {collapsed && <span className="text-zinc-400">{"}"}</span>}
          {collapsed && !isLast && <span className="text-zinc-400">,</span>}
        </div>

        {!collapsed && (
          <div>
            {keys.map((key, index) => (
              <JsonTree
                key={key}
                label={key}
                value={value[key]}
                depth={depth + 1}
                isLast={index === keys.length - 1}
              />
            ))}
            <div>
              {indent}
              <span className="text-zinc-400">{"}"}</span>
              {!isLast && <span className="text-zinc-400">,</span>}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (typeof value === "string") {
    return (
      <div>
        {indent}
        {label && <span className="text-purple-400">"{label}"</span>}
        {label && <span className="text-zinc-400">: </span>}
        <span className="text-green-400 break-words">"{value}"</span>
        {!isLast && <span className="text-zinc-400">,</span>}
      </div>
    );
  }

  if (typeof value === "number") {
    return (
      <div>
        {indent}
        {label && <span className="text-purple-400">"{label}"</span>}
        {label && <span className="text-zinc-400">: </span>}
        <span className="text-amber-400">{value}</span>
        {!isLast && <span className="text-zinc-400">,</span>}
      </div>
    );
  }

  if (typeof value === "boolean") {
    return (
      <div>
        {indent}
        {label && <span className="text-purple-400">"{label}"</span>}
        {label && <span className="text-zinc-400">: </span>}
        <span className="text-sky-400">{value ? "true" : "false"}</span>
        {!isLast && <span className="text-zinc-400">,</span>}
      </div>
    );
  }

  return null;
};
