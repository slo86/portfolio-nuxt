import MarkdownIt from 'markdown-it';
import type { Plugin } from 'vite';

// Only authored case files are compiled. The browser receives the final HTML.
export function caseMarkdown(): Plugin {
  const markdown = new MarkdownIt();
  for (const name of ['heading_open', 'paragraph_open', 'bullet_list_open']) {
    markdown.renderer.rules[name] = (
      tokens,
      index,
      options,
      _env,
      renderer,
    ) => {
      const token = tokens[index]!;
      token.attrSet('data-reveal', 'true');
      if (name !== 'heading_open') token.attrSet('data-reveal-delay', '1');
      return renderer.renderToken(tokens, index, options);
    };
  }
  return {
    name: 'portfolio-case-markdown',
    enforce: 'pre',
    transform(source, id) {
      if (!id.endsWith('.md') || !id.includes('/content/case-studies/')) return;
      return {
        code:
          'export default ' + JSON.stringify(markdown.render(source).trim()),
        map: null,
      };
    },
  };
}
