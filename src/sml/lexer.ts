import { SML_LIMITS } from '@/src/sml/ast';

export type SmlTokenType =
  | 'IDENT'
  | 'STRING'
  | 'NUMBER'
  | 'BOOLEAN'
  | 'NULL'
  | 'LPAREN'
  | 'RPAREN'
  | 'LBRACE'
  | 'RBRACE'
  | 'LBRACKET'
  | 'RBRACKET'
  | 'COMMA'
  | 'EQUALS'
  | 'COLON'
  | 'EOF';

export interface SmlToken {
  type: SmlTokenType;
  value: string;
  line: number;
  col: number;
  endLine: number;
  endCol: number;
}

export class SmlSyntaxError extends Error {
  line: number;
  col: number;
  code: string;

  constructor(message: string, line: number, col: number, code = 'SML_SYNTAX_ERROR') {
    super(message);
    this.name = 'SmlSyntaxError';
    this.line = line;
    this.col = col;
    this.code = code;
  }
}

export function tokenizeSml(source: string): SmlToken[] {
  if (typeof source !== 'string') {
    throw new SmlSyntaxError('SML source must be a string.', 1, 1, 'SML_INVALID_INPUT');
  }
  if (source.length > SML_LIMITS.MAX_SOURCE_LENGTH) {
    throw new SmlSyntaxError(
      `SML source exceeds maximum length (${source.length} / ${SML_LIMITS.MAX_SOURCE_LENGTH} characters).`,
      1,
      1,
      'SML_SOURCE_TOO_LARGE'
    );
  }

  const tokens: SmlToken[] = [];
  let idx = 0;
  let line = 1;
  let col = 1;
  const len = source.length;

  const advance = (): string => {
    const ch = source[idx++];
    if (ch === '\n') {
      line += 1;
      col = 1;
    } else {
      col += 1;
    }
    return ch;
  };

  while (idx < len) {
    const ch = source[idx];

    if (ch === ' ' || ch === '\t' || ch === '\r' || ch === '\n') {
      advance();
      continue;
    }

    // Line comment // ...
    if (ch === '/' && source[idx + 1] === '/') {
      while (idx < len && source[idx] !== '\n') {
        advance();
      }
      continue;
    }

    // Block comment /* ... */
    if (ch === '/' && source[idx + 1] === '*') {
      const startLine = line;
      const startCol = col;
      advance();
      advance();
      let closed = false;
      while (idx < len) {
        if (source[idx] === '*' && source[idx + 1] === '/') {
          advance();
          advance();
          closed = true;
          break;
        }
        advance();
      }
      if (!closed) {
        throw new SmlSyntaxError('Unterminated block comment.', startLine, startCol, 'SML_UNTERMINATED_COMMENT');
      }
      continue;
    }

    const startLine = line;
    const startCol = col;

    // Single-character punctuation
    if (ch === '(') { advance(); tokens.push({ type: 'LPAREN', value: '(', line: startLine, col: startCol, endLine: line, endCol: col }); continue; }
    if (ch === ')') { advance(); tokens.push({ type: 'RPAREN', value: ')', line: startLine, col: startCol, endLine: line, endCol: col }); continue; }
    if (ch === '{') { advance(); tokens.push({ type: 'LBRACE', value: '{', line: startLine, col: startCol, endLine: line, endCol: col }); continue; }
    if (ch === '}') { advance(); tokens.push({ type: 'RBRACE', value: '}', line: startLine, col: startCol, endLine: line, endCol: col }); continue; }
    if (ch === '[') { advance(); tokens.push({ type: 'LBRACKET', value: '[', line: startLine, col: startCol, endLine: line, endCol: col }); continue; }
    if (ch === ']') { advance(); tokens.push({ type: 'RBRACKET', value: ']', line: startLine, col: startCol, endLine: line, endCol: col }); continue; }
    if (ch === ',') { advance(); tokens.push({ type: 'COMMA', value: ',', line: startLine, col: startCol, endLine: line, endCol: col }); continue; }
    if (ch === '=') { advance(); tokens.push({ type: 'EQUALS', value: '=', line: startLine, col: startCol, endLine: line, endCol: col }); continue; }
    if (ch === ':') { advance(); tokens.push({ type: 'COLON', value: ':', line: startLine, col: startCol, endLine: line, endCol: col }); continue; }

    // String literals ("..." or '...')
    if (ch === '"' || ch === "'") {
      const quote = advance();
      let str = '';
      let terminated = false;
      while (idx < len) {
        const next = advance();
        if (next === quote) {
          terminated = true;
          break;
        }
        if (next === '\\') {
          if (idx >= len) {
            throw new SmlSyntaxError('Unterminated escape sequence in string.', startLine, startCol, 'SML_UNTERMINATED_STRING');
          }
          const esc = advance();
          if (esc === 'n') str += '\n';
          else if (esc === 't') str += '\t';
          else if (esc === 'r') str += '\r';
          else if (esc === '"' || esc === "'" || esc === '\\') str += esc;
          else str += esc;
        } else {
          str += next;
        }
        if (str.length > SML_LIMITS.MAX_STRING_LENGTH) {
          throw new SmlSyntaxError(
            `String literal exceeds ${SML_LIMITS.MAX_STRING_LENGTH} characters.`,
            startLine,
            startCol,
            'SML_STRING_TOO_LONG'
          );
        }
      }
      if (!terminated) {
        throw new SmlSyntaxError('Unterminated string literal.', startLine, startCol, 'SML_UNTERMINATED_STRING');
      }
      tokens.push({ type: 'STRING', value: str, line: startLine, col: startCol, endLine: line, endCol: col });
      continue;
    }

    // Numeric literals (including negative sign)
    if ((ch >= '0' && ch <= '9') || (ch === '-' && source[idx + 1] >= '0' && source[idx + 1] <= '9')) {
      let numStr = '';
      if (ch === '-') {
        numStr += advance();
      }
      let hasDot = false;
      while (idx < len) {
        const d = source[idx];
        if (d >= '0' && d <= '9') {
          numStr += advance();
        } else if (d === '.' && !hasDot && source[idx + 1] >= '0' && source[idx + 1] <= '9') {
          hasDot = true;
          numStr += advance();
        } else {
          break;
        }
      }
      tokens.push({ type: 'NUMBER', value: numStr, line: startLine, col: startCol, endLine: line, endCol: col });
      continue;
    }

    // Identifiers & keywords
    if ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || ch === '_') {
      let ident = '';
      while (idx < len) {
        const c = source[idx];
        if (
          (c >= 'a' && c <= 'z') ||
          (c >= 'A' && c <= 'Z') ||
          (c >= '0' && c <= '9') ||
          c === '_'
        ) {
          ident += advance();
        } else {
          break;
        }
      }
      if (ident === 'true' || ident === 'false') {
        tokens.push({ type: 'BOOLEAN', value: ident, line: startLine, col: startCol, endLine: line, endCol: col });
      } else if (ident === 'null') {
        tokens.push({ type: 'NULL', value: 'null', line: startLine, col: startCol, endLine: line, endCol: col });
      } else {
        tokens.push({ type: 'IDENT', value: ident, line: startLine, col: startCol, endLine: line, endCol: col });
      }
      continue;
    }

    throw new SmlSyntaxError(
      `Unexpected character "${ch}". SML allows declarative function calls, double-quoted strings, numbers, booleans, lists, and blocks.`,
      startLine,
      startCol,
      'SML_UNEXPECTED_CHAR'
    );
  }

  tokens.push({ type: 'EOF', value: '', line, col, endLine: line, endCol: col });
  return tokens;
}
