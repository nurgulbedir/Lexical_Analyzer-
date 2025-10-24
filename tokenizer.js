// DFA Tabanlı Lexical Analyzer
class Tokenizer {
    constructor() {
        this.keywords = new Map();
        this.sourceCode = '';
        this.position = 0;
        this.line = 1;
        this.column = 1;
        this.tokens = [];
        this.errors = [];
    }

    // CSV'den anahtar kelimeleri yükle
    async loadKeywords(csvContent) {
        const lines = csvContent.split('\n');
        for (let i = 1; i < lines.length; i++) {
            const line = lines[i].trim();
            if (line) {
                const [keyword, type] = line.split(',');
                this.keywords.set(keyword, type);
            }
        }
    }

    // DFA durumları
    getNextState(currentState, char) {
        const state = currentState.toUpperCase();
        
        // Durum 0: Başlangıç durumu
        if (state === 'START') {
            if (this.isWhitespace(char)) return 'WHITESPACE';
            if (this.isLetter(char)) return 'IDENTIFIER';
            if (this.isDigit(char)) return 'NUMBER';
            if (char === '"') return 'STRING';
            if (char === "'") return 'CHAR';
            if (char === '/') return 'DIVIDE';
            if (char === '#') return 'PREPROCESSOR';
            if (this.isOperator(char)) return 'OPERATOR';
            if (char === '(' || char === ')') return 'PARENTHESIS';
            if (char === '{' || char === '}') return 'BRACE';
            if (char === '[' || char === ']') return 'BRACKET';
            if (char === ';') return 'SEMICOLON';
            if (char === ',') return 'COMMA';
            if (char === '.') return 'DOT';
            return 'ERROR';
        }
        
        // Durum 1: WHITESPACE
        if (state === 'WHITESPACE') {
            if (this.isWhitespace(char)) return 'WHITESPACE';
            return 'END';
        }
        
        // Durum 2: IDENTIFIER
        if (state === 'IDENTIFIER') {
            if (this.isLetter(char) || this.isDigit(char) || char === '_') return 'IDENTIFIER';
            return 'END';
        }
        
        // Durum 3: NUMBER
        if (state === 'NUMBER') {
            if (this.isDigit(char)) return 'NUMBER';
            if (char === '.') return 'FLOAT';
            if (char === 'e' || char === 'E') return 'EXPONENT';
            return 'END';
        }
        
        // Durum 4: FLOAT
        if (state === 'FLOAT') {
            if (this.isDigit(char)) return 'FLOAT';
            if (char === 'e' || char === 'E') return 'EXPONENT';
            return 'END';
        }
        
        // Durum 5: EXPONENT
        if (state === 'EXPONENT') {
            if (this.isDigit(char)) return 'EXPONENT';
            if (char === '+' || char === '-') return 'EXPONENT_SIGN';
            return 'END';
        }
        
        // Durum 6: EXPONENT_SIGN
        if (state === 'EXPONENT_SIGN') {
            if (this.isDigit(char)) return 'EXPONENT';
            return 'END';
        }
        
        // Durum 7: STRING
        if (state === 'STRING') {
            if (char === '"') return 'STRING_END';
            if (char === '\\') return 'ESCAPE';
            return 'STRING';
        }
        
        // Durum 8: ESCAPE
        if (state === 'ESCAPE') {
            return 'STRING';
        }
        
        // Durum 9: CHAR
        if (state === 'CHAR') {
            if (char === "'") return 'CHAR_END';
            if (char === '\\') return 'CHAR_ESCAPE';
            return 'CHAR';
        }
        
        // Durum 10: CHAR_ESCAPE
        if (state === 'CHAR_ESCAPE') {
            return 'CHAR';
        }
        
        // Durum 11: DIVIDE
        if (state === 'DIVIDE') {
            if (char === '/') return 'SINGLE_COMMENT';
            if (char === '*') return 'MULTI_COMMENT';
            return 'END';
        }
        
        // Durum 12: SINGLE_COMMENT
        if (state === 'SINGLE_COMMENT') {
            if (char === '\n') return 'END';
            return 'SINGLE_COMMENT';
        }
        
        // Durum 13: MULTI_COMMENT
        if (state === 'MULTI_COMMENT') {
            if (char === '*') return 'MULTI_COMMENT_END';
            return 'MULTI_COMMENT';
        }
        
        // Durum 14: MULTI_COMMENT_END
        if (state === 'MULTI_COMMENT_END') {
            if (char === '/') return 'END';
            return 'MULTI_COMMENT';
        }
        
        // Durum 15: PREPROCESSOR
        if (state === 'PREPROCESSOR') {
            if (this.isLetter(char) || char === '_') return 'PREPROCESSOR';
            return 'END';
        }
        
        // Durum 16: OPERATOR
        if (state === 'OPERATOR') {
            if (this.isOperator(char)) return 'OPERATOR';
            return 'END';
        }
        
        return 'ERROR';
    }

    // Yardımcı fonksiyonlar
    isWhitespace(char) {
        return char === ' ' || char === '\t' || char === '\n' || char === '\r';
    }

    isLetter(char) {
        return (char >= 'a' && char <= 'z') || (char >= 'A' && char <= 'Z');
    }

    isDigit(char) {
        return char >= '0' && char <= '9';
    }

    isOperator(char) {
        return ['+', '-', '*', '/', '%', '=', '<', '>', '!', '&', '|', '^', '~', '?', ':'].includes(char);
    }

    // Tokenize işlemi
    tokenize(sourceCode) {
        this.sourceCode = sourceCode;
        this.position = 0;
        this.line = 1;
        this.column = 1;
        this.tokens = [];
        this.errors = [];

        while (this.position < this.sourceCode.length) {
            const token = this.getNextToken();
            if (token) {
                this.tokens.push(token);
            }
        }

        return {
            tokens: this.tokens,
            errors: this.errors
        };
    }

    // Sonraki token'ı al
    getNextToken() {
        let currentState = 'START';
        let lexeme = '';
        const startLine = this.line;
        const startColumn = this.column;

        while (this.position < this.sourceCode.length) {
            const char = this.sourceCode[this.position];
            const nextState = this.getNextState(currentState, char);

            if (nextState === 'END') {
                break;
            }

            if (nextState === 'ERROR') {
                this.errors.push({
                    line: this.line,
                    column: this.column,
                    message: `Beklenmeyen karakter: ${char}`,
                    lexeme: char
                });
                this.advance();
                return null;
            }

            lexeme += char;
            currentState = nextState;
            this.advance();
        }

        if (lexeme.length > 0) {
            const token = this.createToken(lexeme, currentState, startLine, startColumn);
            return token;
        }

        return null;
    }

    // Pozisyonu ilerlet
    advance() {
        if (this.sourceCode[this.position] === '\n') {
            this.line++;
            this.column = 1;
        } else {
            this.column++;
        }
        this.position++;
    }

    // Token oluştur
    createToken(lexeme, state, line, column) {
        const stateUpper = state.toUpperCase();

        // Boşluk karakterleri
        if (stateUpper === 'WHITESPACE') {
            return null;
        }

        // Yorumlar
        if (stateUpper === 'SINGLE_COMMENT' || stateUpper === 'MULTI_COMMENT') {
            return {
                type: 'COMMENT',
                lexeme: lexeme,
                line: line,
                column: column
            };
        }

        // Ön işlemci komutları
        if (stateUpper === 'PREPROCESSOR') {
            return {
                type: 'PREPROCESSOR',
                lexeme: lexeme,
                line: line,
                column: column
            };
        }

        // Anahtar kelimeler ve tanımlayıcılar
        if (stateUpper === 'IDENTIFIER') {
            if (this.keywords.has(lexeme)) {
                return {
                    type: this.keywords.get(lexeme),
                    lexeme: lexeme,
                    line: line,
                    column: column
                };
            }
            return {
                type: 'IDENTIFIER',
                lexeme: lexeme,
                line: line,
                column: column
            };
        }

        // Sayılar
        if (stateUpper === 'NUMBER' || stateUpper === 'FLOAT' || stateUpper === 'EXPONENT' || stateUpper === 'EXPONENT_SIGN') {
            return {
                type: 'NUMBER',
                lexeme: lexeme,
                line: line,
                column: column
            };
        }

        // String literal
        if (stateUpper === 'STRING_END') {
            return {
                type: 'STRING',
                lexeme: lexeme,
                line: line,
                column: column
            };
        }

        // Char literal
        if (stateUpper === 'CHAR_END') {
            return {
                type: 'CHAR',
                lexeme: lexeme,
                line: line,
                column: column
            };
        }

        // Operatörler
        if (stateUpper === 'OPERATOR') {
            return {
                type: 'OPERATOR',
                lexeme: lexeme,
                line: line,
                column: column
            };
        }

        // Parantezler
        if (stateUpper === 'PARENTHESIS') {
            return {
                type: lexeme === '(' ? 'LPAREN' : 'RPAREN',
                lexeme: lexeme,
                line: line,
                column: column
            };
        }

        // Süslü parantezler
        if (stateUpper === 'BRACE') {
            return {
                type: lexeme === '{' ? 'LBRACE' : 'RBRACE',
                lexeme: lexeme,
                line: line,
                column: column
            };
        }

        // Köşeli parantezler
        if (stateUpper === 'BRACKET') {
            return {
                type: lexeme === '[' ? 'LBRACKET' : 'RBRACKET',
                lexeme: lexeme,
                line: line,
                column: column
            };
        }

        // Noktalı virgül
        if (stateUpper === 'SEMICOLON') {
            return {
                type: 'SEMICOLON',
                lexeme: lexeme,
                line: line,
                column: column
            };
        }

        // Virgül
        if (stateUpper === 'COMMA') {
            return {
                type: 'COMMA',
                lexeme: lexeme,
                line: line,
                column: column
            };
        }

        // Nokta
        if (stateUpper === 'DOT') {
            return {
                type: 'DOT',
                lexeme: lexeme,
                line: line,
                column: column
            };
        }

        // Bölme operatörü
        if (stateUpper === 'DIVIDE') {
            return {
                type: 'OPERATOR',
                lexeme: lexeme,
                line: line,
                column: column
            };
        }

        return {
            type: 'UNKNOWN',
            lexeme: lexeme,
            line: line,
            column: column
        };
    }
}

// Export for Node.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Tokenizer;
}

