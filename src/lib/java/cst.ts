import type { CstElement, CstNode, IToken } from "java-parser";
import type { SourceLocation } from "@/features/source-analysis/domain/source-analysis";

export function isNode(
  element: CstElement,
): element is Exclude<CstElement, IToken> {
  return "children" in element;
}

export function children(node: CstNode, name: string): CstNode[] {
  return (node.children[name] ?? []).filter(isNode);
}

export function child(node: CstNode, name: string): CstNode | undefined {
  return children(node, name)[0];
}

export function descendants(node: CstNode, name: string): CstNode[] {
  const matches: CstNode[] = [];
  walk(node, (current) => {
    if (current.name === name) matches.push(current);
  });
  return matches;
}

export function walk(node: CstNode, visit: (node: CstNode) => void) {
  visit(node);
  for (const elements of Object.values(node.children)) {
    for (const element of elements) if (isNode(element)) walk(element, visit);
  }
}

export function tokens(node: CstNode): IToken[] {
  const result: IToken[] = [];
  walk(node, (current) => {
    for (const elements of Object.values(current.children)) {
      for (const element of elements)
        if (!isNode(element)) result.push(element);
    }
  });
  return result.sort((left, right) => left.startOffset - right.startOffset);
}

export function sourceText(node: CstNode | undefined, source: string): string {
  return node
    ? source.slice(node.location.startOffset, node.location.endOffset + 1)
    : "";
}

export function location(node: CstNode): SourceLocation {
  return { line: node.location.startLine, column: node.location.startColumn };
}

export function hasModifier(
  node: CstNode,
  modifierRule: string,
  modifier: string,
): boolean {
  return children(node, modifierRule).some((item) =>
    tokens(item).some((token) => token.image === modifier),
  );
}
