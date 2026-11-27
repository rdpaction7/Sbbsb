import {
  SML_LIMITS,
  type SmlArg,
  type SmlCallNode,
  type SmlDiagnostic,
  type SmlParseResult,
  type SmlProgram,
  type SmlValue,
} from '@/src/sml/ast';
import { SmlSyntaxError, tokenizeSml, type SmlToken } from '@/src/sml/lexer';

class SmlParser {
  private tokens: SmlToken[];
  private pos = 0;
  private nodeCount = 0;
  private maxDepth = 0;

  constructor(tokens: SmlToken[]) {
    this.tokens = tokens;
  }

  private peek(offset = 0): SmlToken {
    return this.tokens[this.pos + offset] || this.tokens[this.tokens.length - 1];
  }

  private consume(): SmlToken {
    const tok = this.peek();
    if (tok.type !== 'EOF') {
      this.pos += 1;
    }
    return tok;
  }

  private expect(type: SmlToken['type'], expectedLabel: string): SmlToken {
    const tok = this.peek();
    if (tok.type !== type) {
      throw new SmlSyntaxError(
        `Expected ${expectedLabel}, found ${tok.type === 'EOF' ? 'end of input' : `"${tok.value}"`}.`,
        tok.line,
        tok.col,
        'SML_UNEXPECTED_TOKEN'
      );
    }
    return this.consume();
  }

  parseProgram(): SmlProgram {
    const body: SmlCallNode[] = [];
    while (this.peek().type !== 'EOF') {
      body.push(this.parseCall(1));
    }
    return {
      type: 'Program',
      body,
      nodeCount: this.nodeCount,
      maxDepth: this.maxDepth,
    };
  }

  private parseCall(depth: number): SmlCallNode {
    const tok = this.peek();
    if (depth > SML_LIMITS.MAX_AST_DEPTH) {
      throw new SmlSyntaxError(
        `Nesting depth (${depth}) exceeds maximum allowed SML depth of ${SML_LIMITS.MAX_AST_DEPTH}.`,
        tok.line,
        tok.col,
        'SML_MAX_DEPTH_EXCEEDED'
      );
    }

    this.nodeCount += 1;
    if (this.nodeCount > SML_LIMITS.MAX_NODES) {
      throw new SmlSyntaxError(
        `Component count exceeds maximum allowed SML limit of ${SML_LIMITS.MAX_NODES} nodes.`,
        tok.line,
        tok.col,
        'SML_MAX_NODES_EXCEEDED'
      );
    }
    if (depth > this.maxDepth) {
      this.maxDepth = depth;
    }

    const nameTok = this.expect('IDENT', 'component or function name');
    const args: SmlArg[] = [];

    if (this.peek().type === 'LPAREN') {
      this.consume();
      let expectingAnother = false;
      while (this.peek().type !== 'RPAREN') {
        if (this.peek().type === 'EOF') {
          throw new SmlSyntaxError(
            `Missing closing ")" for ${nameTok.value}().`,
            nameTok.line,
            nameTok.col,
            'SML_MISSING_RPAREN'
          );
        }
        if (args.length >= SML_LIMITS.MAX_ARGS_PER_CALL) {
          const cur = this.peek();
          throw new SmlSyntaxError(
            `${nameTok.value}() exceeds maximum of ${SML_LIMITS.MAX_ARGS_PER_CALL} arguments.`,
            cur.line,
            cur.col,
            'SML_TOO_MANY_ARGS'
          );
        }
        args.push(this.parseArg());
        if (this.peek().type === 'COMMA') {
          this.consume();
          expectingAnother = true;
          if (this.peek().type === 'RPAREN') {
            // allow trailing comma cleanly
            expectingAnother = false;
            break;
          }
        } else {
          expectingAnother = false;
          break;
        }
      }
      if (expectingAnother) {
        const cur = this.peek();
        throw new SmlSyntaxError('Expected argument after comma.', cur.line, cur.col, 'SML_TRAILING_COMMA');
      }
      this.expect('RPAREN', '")"');
    } else if (this.peek().type !== 'LBRACE') {
      throw new SmlSyntaxError(
        `Expected "(" or "{" after function name "${nameTok.value}".`,
        this.peek().line,
        this.peek().col,
        'SML_EXPECTED_CALL_PARENS'
      );
    }

    const children: SmlCallNode[] = [];
    let endLine = nameTok.endLine;
    let endCol = nameTok.endCol;

    if (this.peek().type === 'LBRACE') {
      const openBrace = this.consume();
      while (this.peek().type !== 'RBRACE') {
        if (this.peek().type === 'EOF') {
          throw new SmlSyntaxError(
            `Missing closing "}" for block in ${nameTok.value}.`,
            openBrace.line,
            openBrace.col,
            'SML_MISSING_RBRACE'
          );
        }
        children.push(this.parseCall(depth + 1));
      }
      const closeBrace = this.consume();
      endLine = closeBrace.endLine;
      endCol = closeBrace.endCol;
    } else {
      const prev = this.tokens[this.pos - 1];
      if (prev) {
        endLine = prev.endLine;
        endCol = prev.endCol;
      }
    }

    return {
      type: 'Call',
      name: nameTok.value,
      args,
      children,
      span: {
        startLine: nameTok.line,
        startCol: nameTok.col,
        endLine,
        endCol,
      },
    };
  }

  private parseArg(): SmlArg {
    const first = this.peek();
    if (first.type === 'IDENT' && this.peek(1).type === 'EQUALS') {
      const keyTok = this.consume();
      this.consume(); // =
      const val = this.parseValue();
      const prev = this.tokens[this.pos - 1] || keyTok;
      return {
        name: keyTok.value,
        value: val,
        span: {
          startLine: keyTok.line,
          startCol: keyTok.col,
          endLine: prev.endLine,
          endCol: prev.endCol,
        },
      };
    }

    const val = this.parseValue();
    const prev = this.tokens[this.pos - 1] || first;
    return {
      name: null,
      value: val,
      span: {
        startLine: first.line,
        startCol: first.col,
        endLine: prev.endLine,
        endCol: prev.endCol,
      },
    };
  }

  private parseValue(): SmlValue {
    const tok = this.peek();

    if (tok.type === 'STRING') {
      this.consume();
      return tok.value;
    }
    if (tok.type === 'NUMBER') {
      this.consume();
      const parsed = Number(tok.value);
      if (!Number.isFinite(parsed)) {
        throw new SmlSyntaxError(`Invalid numeric literal "${tok.value}".`, tok.line, tok.col, 'SML_INVALID_NUMBER');
      }
      return parsed;
    }
    if (tok.type === 'BOOLEAN') {
      this.consume();
      return tok.value === 'true';
    }
    if (tok.type === 'NULL') {
      this.consume();
      return null;
    }
    if (tok.type === 'LBRACKET') {
      const open = this.consume();
      const items: SmlValue[] = [];
      while (this.peek().type !== 'RBRACKET') {
        if (this.peek().type === 'EOF') {
          throw new SmlSyntaxError('Missing closing "]".', open.line, open.col, 'SML_MISSING_RBRACKET');
        }
        if (items.length >= SML_LIMITS.MAX_ARRAY_ITEMS) {
          const cur = this.peek();
          throw new SmlSyntaxError(
            `List exceeds maximum of ${SML_LIMITS.MAX_ARRAY_ITEMS} items.`,
            cur.line,
            cur.col,
            'SML_TOO_MANY_ARRAY_ITEMS'
          );
        }
        items.push(this.parseValue());
        if (this.peek().type === 'COMMA') {
          this.consume();
          if (this.peek().type === 'RBRACKET') break;
        } else {
          break;
        }
      }
      this.expect('RBRACKET', '"]"');
      return items;
    }
    if (tok.type === 'LBRACE') {
      const open = this.consume();
      const obj: Record<string, SmlValue> = {};
      let keysCount = 0;
      while (this.peek().type !== 'RBRACE') {
        if (this.peek().type === 'EOF') {
          throw new SmlSyntaxError('Missing closing "}" in object value.', open.line, open.col, 'SML_MISSING_RBRACE');
        }
        if (keysCount >= SML_LIMITS.MAX_ARGS_PER_CALL) {
          throw new SmlSyntaxError('Object literal has too many keys.', this.peek().line, this.peek().col, 'SML_OBJECT_TOO_LARGE');
        }
        const keyTok = this.peek();
        if (keyTok.type !== 'IDENT' && keyTok.type !== 'STRING') {
          throw new SmlSyntaxError('Expected property key in object literal.', keyTok.line, keyTok.col, 'SML_EXPECTED_KEY');
        }
        this.consume();
        const sep = this.peek();
        if (sep.type !== 'COLON' && sep.type !== 'EQUALS') {
          throw new SmlSyntaxError('Expected ":" or "=" after object key.', sep.line, sep.col, 'SML_EXPECTED_COLON');
        }
        this.consume();
        obj[keyTok.value] = this.parseValue();
        keysCount += 1;
        if (this.peek().type === 'COMMA') {
          this.consume();
          if (this.peek().type === 'RBRACE') break;
        } else {
          break;
        }
      }
      this.expect('RBRACE', '"}"');
      return obj;
    }

    throw new SmlSyntaxError(
      `Expected value (quoted string, number, boolean, null, list, or object), found "${tok.value || tok.type}".`,
      tok.line,
      tok.col,
      'SML_EXPECTED_VALUE'
    );
  }
}

export function parseSml(source: string): SmlParseResult {
  const diagnostics: SmlDiagnostic[] = [];
  try {
    const tokens = tokenizeSml(source);
    const parser = new SmlParser(tokens);
    const program = parser.parseProgram();
    return { program, diagnostics };
  } catch (err) {
    if (err instanceof SmlSyntaxError) {
      diagnostics.push({
        severity: 'error',
        code: err.code,
        message: err.message,
        line: err.line,
        col: err.col,
      });
    } else {
      diagnostics.push({
        severity: 'error',
        code: 'SML_PARSE_FAILURE',
        message: err instanceof Error ? err.message : 'Unable to parse SML source.',
        line: 1,
        col: 1,
      });
    }
    return { program: null, diagnostics };
  }
}
