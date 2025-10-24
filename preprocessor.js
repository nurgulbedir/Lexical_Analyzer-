// Ön İşlemci ve Yorum Temizleme Modülü
class Preprocessor {
    constructor() {
        this.macros = new Map();
        this.includes = new Map();
        this.conditionalStack = []; // Koşullu derleme için stack
        this.includeContent = new Map(); // Include dosya içerikleri
    }

    // Kaynak kodu ön işle
    preprocess(sourceCode) {
        let processedCode = sourceCode;
        const lines = sourceCode.split('\n');
        let result = [];
        let inMultiComment = false;

        for (let i = 0; i < lines.length; i++) {
            let line = lines[i];

            // Çok satırlı yorum kontrolü
            if (inMultiComment) {
                const endIndex = line.indexOf('*/');
                if (endIndex !== -1) {
                    line = line.substring(endIndex + 2);
                    inMultiComment = false;
                } else {
                    continue; // Bu satırı atla
                }
            }

            // Tek satırlı yorumları temizle
            const singleCommentIndex = line.indexOf('//');
            if (singleCommentIndex !== -1) {
                line = line.substring(0, singleCommentIndex);
            }

            // Çok satırlı yorum başlangıcı
            const multiCommentStart = line.indexOf('/*');
            if (multiCommentStart !== -1) {
                const endIndex = line.indexOf('*/', multiCommentStart);
                if (endIndex !== -1) {
                    // Yorum aynı satırda bitiyor
                    line = line.substring(0, multiCommentStart) + line.substring(endIndex + 2);
                } else {
                    // Yorum devam ediyor
                    line = line.substring(0, multiCommentStart);
                    inMultiComment = true;
                }
            }

            // Ön işlemci komutlarını işle
            line = this.processDirectives(line);

            // Boş olmayan satırları ekle
            if (line.trim()) {
                result.push(line);
            }
        }

        return result.join('\n');
    }

    // Ön işlemci komutlarını işle
    processDirectives(line) {
        const trimmed = line.trim();

        // #define işle
        if (trimmed.startsWith('#define')) {
            const match = trimmed.match(/#define\s+(\w+)\s+(.+)/);
            if (match) {
                const macroName = match[1];
                const macroValue = match[2];
                this.macros.set(macroName, macroValue);
                return ''; // Bu satırı koddan çıkar
            }
        }

        // #include işle
        if (trimmed.startsWith('#include')) {
            const match = trimmed.match(/#include\s+[<"](.+?)[>"]/);
            if (match) {
                const fileName = match[1];
                this.includes.set(fileName, true);
                
                // Include dosyasının içeriğini ekle
                const includeContent = this.getIncludeContent(fileName);
                if (includeContent) {
                    return includeContent;
                }
                return ''; // Bu satırı koddan çıkar
            }
        }

        // #ifdef kontrolü
        if (trimmed.startsWith('#ifdef')) {
            const match = trimmed.match(/#ifdef\s+(\w+)/);
            if (match) {
                const macroName = match[1];
                const isDefined = this.macros.has(macroName);
                this.conditionalStack.push(isDefined);
                return ''; // Bu satırı koddan çıkar
            }
        }

        // #ifndef kontrolü
        if (trimmed.startsWith('#ifndef')) {
            const match = trimmed.match(/#ifndef\s+(\w+)/);
            if (match) {
                const macroName = match[1];
                const isNotDefined = !this.macros.has(macroName);
                this.conditionalStack.push(isNotDefined);
                return ''; // Bu satırı koddan çıkar
            }
        }

        // #else kontrolü
        if (trimmed.startsWith('#else')) {
            if (this.conditionalStack.length > 0) {
                const lastCondition = this.conditionalStack[this.conditionalStack.length - 1];
                this.conditionalStack[this.conditionalStack.length - 1] = !lastCondition;
            }
            return ''; // Bu satırı koddan çıkar
        }

        // #endif kontrolü
        if (trimmed.startsWith('#endif')) {
            if (this.conditionalStack.length > 0) {
                this.conditionalStack.pop();
            }
            return ''; // Bu satırı koddan çıkar
        }

        // Koşullu derleme kontrolü
        if (this.conditionalStack.length > 0) {
            const shouldInclude = this.conditionalStack.every(condition => condition);
            if (!shouldInclude) {
                return ''; // Bu satırı atla
            }
        }

        // Makroları değiştir
        for (const [macroName, macroValue] of this.macros) {
            const regex = new RegExp(`\\b${macroName}\\b`, 'g');
            line = line.replace(regex, macroValue);
        }

        return line;
    }

    // Makro tanımlarını al
    getMacros() {
        return Array.from(this.macros.entries()).map(([name, value]) => ({
            name,
            value
        }));
    }

    // Include dosyalarını al
    getIncludes() {
        return Array.from(this.includes.keys());
    }

    // Makro ekle
    addMacro(name, value) {
        this.macros.set(name, value);
    }

    // Makro sil
    removeMacro(name) {
        this.macros.delete(name);
    }

    // Include dosyasının içeriğini al
    getIncludeContent(fileName) {
        // Standart kütüphane dosyaları için örnek içerikler
        const standardIncludes = {
            'stdio.h': `// stdio.h içeriği
int printf(const char *format, ...);
int scanf(const char *format, ...);
FILE *fopen(const char *filename, const char *mode);
int fclose(FILE *stream);
int fgetc(FILE *stream);
int fputc(int c, FILE *stream);
char *fgets(char *str, int n, FILE *stream);
int fputs(const char *str, FILE *stream);
int fprintf(FILE *stream, const char *format, ...);
int fscanf(FILE *stream, const char *format, ...);
int getchar(void);
int putchar(int c);
char *gets(char *str);
int puts(const char *str);
int sprintf(char *str, const char *format, ...);
int sscanf(const char *str, const char *format, ...);
int remove(const char *filename);
int rename(const char *old, const char *new);
FILE *tmpfile(void);
char *tmpnam(char *str);
int fflush(FILE *stream);
int ferror(FILE *stream);
int feof(FILE *stream);
long ftell(FILE *stream);
int fseek(FILE *stream, long offset, int whence);
void rewind(FILE *stream);
int fgetpos(FILE *stream, fpos_t *pos);
int fsetpos(FILE *stream, const fpos_t *pos);
void clearerr(FILE *stream);
int ungetc(int c, FILE *stream);
size_t fread(void *ptr, size_t size, size_t nmemb, FILE *stream);
size_t fwrite(const void *ptr, size_t size, size_t nmemb, FILE *stream);
int fgetc(FILE *stream);
int fputc(int c, FILE *stream);
int getc(FILE *stream);
int putc(int c, FILE *stream);
int fgetc(FILE *stream);
int fputc(int c, FILE *stream);
int getc(FILE *stream);
int putc(int c, FILE *stream);`,
            'stdlib.h': `// stdlib.h içeriği
void *malloc(size_t size);
void *calloc(size_t nmemb, size_t size);
void *realloc(void *ptr, size_t size);
void free(void *ptr);
int atoi(const char *nptr);
long atol(const char *nptr);
double atof(const char *nptr);
long strtol(const char *nptr, char **endptr, int base);
unsigned long strtoul(const char *nptr, char **endptr, int base);
double strtod(const char *nptr, char **endptr);
int rand(void);
void srand(unsigned int seed);
void exit(int status);
void abort(void);
int system(const char *command);
char *getenv(const char *name);
int setenv(const char *name, const char *value, int overwrite);
int unsetenv(const char *name);
void *bsearch(const void *key, const void *base, size_t nmemb, size_t size, int (*compar)(const void *, const void *));
void qsort(void *base, size_t nmemb, size_t size, int (*compar)(const void *, const void *));
int abs(int j);
long labs(long j);
div_t div(int numer, int denom);
ldiv_t ldiv(long numer, long denom);`,
            'string.h': `// string.h içeriği
size_t strlen(const char *s);
char *strcpy(char *dest, const char *src);
char *strncpy(char *dest, const char *src, size_t n);
char *strcat(char *dest, const char *src);
char *strncat(char *dest, const char *src, size_t n);
int strcmp(const char *s1, const char *s2);
int strncmp(const char *s1, const char *s2, size_t n);
char *strchr(const char *s, int c);
char *strrchr(const char *s, int c);
char *strstr(const char *haystack, const char *needle);
char *strtok(char *str, const char *delim);
void *memcpy(void *dest, const void *src, size_t n);
void *memmove(void *dest, const void *src, size_t n);
void *memchr(const void *s, int c, size_t n);
int memcmp(const void *s1, const void *s2, size_t n);
void *memset(void *s, int c, size_t n);
char *strerror(int errnum);`,
            'math.h': `// math.h içeriği
double sin(double x);
double cos(double x);
double tan(double x);
double asin(double x);
double acos(double x);
double atan(double x);
double atan2(double y, double x);
double sinh(double x);
double cosh(double x);
double tanh(double x);
double exp(double x);
double log(double x);
double log10(double x);
double pow(double x, double y);
double sqrt(double x);
double ceil(double x);
double floor(double x);
double fabs(double x);
double fmod(double x, double y);
double ldexp(double x, int exp);
double frexp(double x, int *exp);
double modf(double x, double *iptr);`
        };

        // Önce standart kütüphaneleri kontrol et
        if (standardIncludes[fileName]) {
            return standardIncludes[fileName];
        }

        // Özel include dosyaları için
        if (this.includeContent.has(fileName)) {
            return this.includeContent.get(fileName);
        }

        return null;
    }

    // Include dosyası içeriği ekle
    addIncludeContent(fileName, content) {
        this.includeContent.set(fileName, content);
    }

    // Tüm makroları temizle
    clearMacros() {
        this.macros.clear();
    }

    // Tüm include dosyalarını temizle
    clearIncludes() {
        this.includes.clear();
        this.includeContent.clear();
    }

    // Koşullu derleme stack'ini temizle
    clearConditionalStack() {
        this.conditionalStack = [];
    }
}

// Export for Node.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Preprocessor;
}


