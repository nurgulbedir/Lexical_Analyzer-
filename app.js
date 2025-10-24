// Ana Uygulama
let tokenizer;
let preprocessor;

// Sayfa yüklendiğinde
document.addEventListener('DOMContentLoaded', async () => {
    // Tokenizer ve Preprocessor'ı başlat
    tokenizer = new Tokenizer();
    preprocessor = new Preprocessor();

    // CSV'den anahtar kelimeleri yükle
    try {
        const response = await fetch('keywords.csv');
        const csvContent = await response.text();
        await tokenizer.loadKeywords(csvContent);
        console.log('Anahtar kelimeler yüklendi:', tokenizer.keywords.size);
    } catch (error) {
        console.error('Anahtar kelimeler yüklenemedi:', error);
    }

    // Textarea değişikliklerini dinle
    const sourceCodeTextarea = document.getElementById('sourceCode');
    sourceCodeTextarea.addEventListener('input', updateStats);

    // İlk istatistikleri güncelle
    updateStats();
});

// İstatistikleri güncelle
function updateStats() {
    const sourceCode = document.getElementById('sourceCode').value;
    const lines = sourceCode.split('\n').length;
    const chars = sourceCode.length;

    document.getElementById('inputStats').innerHTML = `
        <span>Satır: ${lines}</span>
        <span>Karakter: ${chars}</span>
    `;
}

// Kodu analiz et
function analyzeCode() {
    const sourceCode = document.getElementById('sourceCode').value;

    if (!sourceCode.trim()) {
        alert('Lütfen analiz edilecek kod girin!');
        return;
    }

    // Ön işlemci durumunu sıfırla
    preprocessor.clearMacros();
    preprocessor.clearIncludes();
    preprocessor.clearConditionalStack();

    // Ön işlem
    const processedCode = preprocessor.preprocess(sourceCode);
    document.getElementById('processedCode').textContent = processedCode;

    // Tokenize
    const result = tokenizer.tokenize(processedCode);

    // Sonuçları göster
    displayTokens(result.tokens);
    displayMacros();
    displayErrors(result.errors);
    displaySummary(result.tokens);

    // Token'lar tab'ını göster
    showTab('tokens');
}

// Token'ları göster
function displayTokens(tokens) {
    const tbody = document.getElementById('tokensBody');
    tbody.innerHTML = '';

    if (tokens.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-state">
                    <p>Token bulunamadı</p>
                </td>
            </tr>
        `;
        return;
    }

    tokens.forEach((token, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td><span class="token-type ${token.type}">${token.type}</span></td>
            <td><code>${escapeHtml(token.lexeme)}</code></td>
            <td>${token.line}</td>
            <td>${token.column}</td>
        `;
        tbody.appendChild(row);
    });
}

// Makroları göster
function displayMacros() {
    const macrosList = document.getElementById('macrosList');
    const includesList = document.getElementById('includesList');

    const macros = preprocessor.getMacros();
    const includes = preprocessor.getIncludes();

    if (macros.length === 0) {
        macrosList.innerHTML = '<p class="empty-state">Henüz makro tanımlanmamış</p>';
    } else {
        macrosList.innerHTML = '';
        macros.forEach(macro => {
            const div = document.createElement('div');
            div.className = 'macro-item';
            div.innerHTML = `
                <span class="macro-name">${escapeHtml(macro.name)}</span>
                <span class="macro-value">${escapeHtml(macro.value)}</span>
            `;
            macrosList.appendChild(div);
        });
    }

    if (includes.length === 0) {
        includesList.innerHTML = '<p class="empty-state">Henüz include dosyası yok</p>';
    } else {
        includesList.innerHTML = '';
        includes.forEach(include => {
            const div = document.createElement('div');
            div.className = 'include-item';
            div.innerHTML = `
                <span>📄 ${escapeHtml(include)}</span>
            `;
            includesList.appendChild(div);
        });
    }
}

// Hataları göster
function displayErrors(errors) {
    const errorsList = document.getElementById('errorsList');

    if (errors.length === 0) {
        errorsList.innerHTML = '<p class="empty-state">✅ Hata bulunamadı</p>';
        return;
    }

    errorsList.innerHTML = '';
    errors.forEach(error => {
        const div = document.createElement('div');
        div.className = 'error-item';
        div.innerHTML = `
            <div class="error-message">${escapeHtml(error.message)}</div>
            <div class="error-location">Satır: ${error.line}, Sütun: ${error.column}</div>
        `;
        errorsList.appendChild(div);
    });
}

// Özet göster
function displaySummary(tokens) {
    const uniqueTypes = new Set(tokens.map(t => t.type));
    
    document.getElementById('tokenSummary').innerHTML = `
        <div class="summary-item">
            <span class="label">Toplam Token:</span>
            <span class="value">${tokens.length}</span>
        </div>
        <div class="summary-item">
            <span class="label">Benzersiz Tip:</span>
            <span class="value">${uniqueTypes.size}</span>
        </div>
    `;
}

// Tab göster
function showTab(tabName) {
    // Tüm tab'ları gizle
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });

    // Tüm tab butonlarını pasif yap
    document.querySelectorAll('.tab').forEach(btn => {
        btn.classList.remove('active');
    });

    // Seçilen tab'ı göster
    document.getElementById(`${tabName}Tab`).classList.add('active');
    event.target.classList.add('active');
}

// Kodu temizle
function clearCode() {
    document.getElementById('sourceCode').value = '';
    document.getElementById('processedCode').textContent = '';
    document.getElementById('tokensBody').innerHTML = `
        <tr>
            <td colspan="5" class="empty-state">
                <p>👆 Yukarıdaki kodu analiz etmek için "Analiz Et" butonuna tıklayın</p>
            </td>
        </tr>
    `;
    document.getElementById('tokenSummary').innerHTML = `
        <div class="summary-item">
            <span class="label">Toplam Token:</span>
            <span class="value">0</span>
        </div>
        <div class="summary-item">
            <span class="label">Benzersiz Tip:</span>
            <span class="value">0</span>
        </div>
    `;
    updateStats();
}

// Örnek kod yükle
function loadExample() {
    const exampleCode = `#include <stdio.h>
#include <stdlib.h>
#define MAX_SIZE 100
#define PI 3.14159
#define DEBUG_MODE 1

// Bu bir tek satırlı yorum
int main() {
    /* Bu çok satırlı
       bir yorum */
    
    int x = 10;
    float y = 3.14;
    char name[] = "Merhaba Dünya";
    char ch = 'A';
    
    // Makro kullanımı
    int arr[MAX_SIZE];
    float area = PI * x * x;
    
    #ifdef DEBUG_MODE
    printf("Debug modu aktif\\n");
    #else
    printf("Debug modu kapalı\\n");
    #endif
    
    if (x > 5) {
        printf("%s\\n", name);
        printf("Karakter: %c\\n", ch);
    } else {
        printf("x değeri küçük\\n");
    }
    
    #ifndef RELEASE_MODE
    printf("Geliştirme modu\\n");
    #endif
    
    for (int i = 0; i < 10; i++) {
        printf("%d ", i);
    }
    
    return 0;
}`;

    document.getElementById('sourceCode').value = exampleCode;
    updateStats();
}

// İşlenmiş kodu kopyala
function copyProcessedCode() {
    const processedCode = document.getElementById('processedCode').textContent;
    
    navigator.clipboard.writeText(processedCode).then(() => {
        const btn = event.target.closest('.btn');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<span class="icon">✅</span> Kopyalandı!';
        btn.style.background = 'var(--success-color)';
        
        setTimeout(() => {
            btn.innerHTML = originalText;
            btn.style.background = '';
        }, 2000);
    }).catch(err => {
        alert('Kopyalama başarısız: ' + err);
    });
}

// HTML escape
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}



