/**
 * 把 :::office 转成 <OfficePreview>。
 * 必须排在 Docusaurus 处理链接之后，这样旁边的 xlsx/docx/pptx
 * 会先被收进站点资源，预览用的才是发布后的地址。
 *
 * :::office[项目经验教训记录单]
 * [项目经验教训记录单-模版.xlsx](../assets/项目经验教训记录单-模版.xlsx)
 * :::
 */

// require("...file.xlsx").default 里，扩展名后面不是结尾，而是引号。
const OFFICE_EXT = /\.(?:docx|xlsx|pptx|doc|xls|ppt)(?=$|[?#"'`)\]])/i;

function nodeText(node) {
  if (!node) {
    return '';
  }
  if (node.type === 'text' || node.type === 'inlineCode') {
    return node.value || '';
  }
  if (!Array.isArray(node.children)) {
    return '';
  }
  return node.children.map(nodeText).join('');
}

function collectAnchors(node, acc) {
  if (!node || typeof node !== 'object' || node.data?.directiveLabel) {
    return;
  }
  if (node.type === 'link') {
    acc.push(node);
  }
  if (
    (node.type === 'mdxJsxTextElement' || node.type === 'mdxJsxFlowElement') &&
    node.name === 'a'
  ) {
    acc.push(node);
  }
  for (const child of node.children || []) {
    collectAnchors(child, acc);
  }
}

function officeProbe(anchor) {
  if (anchor.type === 'link') {
    return anchor.url || '';
  }
  const href = (anchor.attributes || []).find((attr) => attr.name === 'href');
  if (!href) {
    return '';
  }
  if (typeof href.value === 'string') {
    return href.value;
  }
  return href.value?.value || '';
}

function srcAttribute(anchor) {
  if (anchor.type === 'link') {
    return {type: 'mdxJsxAttribute', name: 'src', value: anchor.url};
  }
  const href = anchor.attributes.find((attr) => attr.name === 'href');
  return {type: 'mdxJsxAttribute', name: 'src', value: href.value};
}

function replaceOfficeDirective(node, file) {
  const anchors = [];
  for (const child of node.children || []) {
    collectAnchors(child, anchors);
  }
  const anchor = anchors.find((item) => OFFICE_EXT.test(officeProbe(item)));
  if (!anchor) {
    const line = node.position?.start?.line ?? '?';
    throw new Error(
      `:::office 需要一个指向 Word、Excel 或 PowerPoint 的链接（${file.path}:${line}）`,
    );
  }

  const label = node.children?.find((child) => child.data?.directiveLabel);
  const title =
    String(node.attributes?.title || nodeText(label) || nodeText(anchor)).trim() ||
    '文档预览';
  const attributes = [
    srcAttribute(anchor),
    {type: 'mdxJsxAttribute', name: 'title', value: title},
  ];
  if (node.attributes?.height) {
    attributes.push({
      type: 'mdxJsxAttribute',
      name: 'height',
      value: String(node.attributes.height),
    });
  }

  node.type = 'mdxJsxFlowElement';
  node.name = 'OfficePreview';
  node.attributes = attributes;
  node.children = [];
  delete node.data;
}

function walk(node, file) {
  if (!node || typeof node !== 'object') {
    return;
  }
  if (node.type === 'containerDirective' && node.name === 'office') {
    replaceOfficeDirective(node, file);
    return;
  }
  for (const child of node.children || []) {
    walk(child, file);
  }
}

export default function officePreviewRemark() {
  return (tree, file) => {
    walk(tree, file);
  };
}
