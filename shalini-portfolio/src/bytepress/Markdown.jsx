import Markdown from "react-markdown";
import Light from "react-syntax-highlighter/dist/esm/light.js";
import javascript from "react-syntax-highlighter/dist/esm/languages/hljs/javascript.js";
import bash from "react-syntax-highlighter/dist/esm/languages/hljs/bash.js";
import sql from "react-syntax-highlighter/dist/esm/languages/hljs/sql.js";
import cpp from "react-syntax-highlighter/dist/esm/languages/hljs/cpp.js";
import css from "react-syntax-highlighter/dist/esm/languages/hljs/css.js";
import json from "react-syntax-highlighter/dist/esm/languages/hljs/json.js";
import dockerfile from "react-syntax-highlighter/dist/esm/languages/hljs/dockerfile.js";
for (const [name, lang] of Object.entries({
  javascript,
  jsx: javascript,
  bash,
  sql,
  cpp,
  css,
  json,
  dockerfile,
}))
  Light.registerLanguage(name, lang);
export default function ArticleText({ text }) {
  return (
    <Markdown
      components={{
        h1: ({ children }) => <h2>{children}</h2>,
        pre: ({ children }) => {
          const code = children.props;
          return (
            <div className="snippet">
              <div>
                <span>
                  {code?.className?.replace("language-", "") || "code"}
                </span>
                <button type="button" className="copyCode" aria-live="polite">
                  Copy code
                </button>
              </div>
              <Light
                useInlineStyles={false}
                language={code?.className?.replace("language-", "") || "text"}
              >
                {String(code?.children || "")}
              </Light>
            </div>
          );
        },
      }}
    >
      {text.replace(/^# [^\n]*\n/, "")}
    </Markdown>
  );
}
