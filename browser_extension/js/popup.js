/**
 * 浏览器扩展popup页面交互逻辑
 */

// DOM元素
const inputText = document.getElementById('input-text');
const outputText = document.getElementById('output-text');
const processBtn = document.getElementById('process-btn');
const clearBtn = document.getElementById('clear-btn');
const message = document.getElementById('message');
const prefixInput = document.getElementById('prefix-input');
const saveConfigBtn = document.getElementById('save-config-btn');
const resetConfigBtn = document.getElementById('reset-config-btn');
const keywordsTextarea = document.getElementById('keywords-textarea');
const saveKeywordsBtn = document.getElementById('save-keywords-btn');
const resetKeywordsBtn = document.getElementById('reset-keywords-btn');

/**
 * 显示消息提示
 * @param {string} text - 消息文本
 * @param {string} type - 消息类型 ('success' 或 'error')
 */
function showMessage(text, type = 'success') {
    message.textContent = text;
    message.className = `message ${type}`;
    
    // 3秒后自动隐藏消息
    setTimeout(() => {
        message.className = 'message';
    }, 3000);
}

/**
 * 处理文本并自动复制到剪贴板
 */
async function processInputText() {
    const text = inputText.value.trim();
    
    if (!text) {
        showMessage('请输入需要处理的文本', 'error');
        return;
    }
    
    try {
        // 获取当前配置
        const prefix = prefixInput.value.trim() || window.PromptRemover.loadPrefix();
        const keywords = window.PromptRemover.loadKeywords();
        
        // 处理文本
        const result = window.PromptRemover.processText(text, keywords, prefix);
        
        // 显示结果
        outputText.value = result;
        
        // 自动复制到剪贴板
        await window.PromptRemover.writeToClipboard(result);
        showMessage('文本处理成功并已复制到剪贴板');
    } catch (err) {
        console.error('处理文本时出错:', err);
        showMessage('处理文本时出错', 'error');
    }
}

// 移除了粘贴和复制功能，现在处理文本后会自动复制

/**
 * 清空输入和输出
 */
function clearAll() {
    inputText.value = '';
    outputText.value = '';
    message.className = 'message';
}

function saveConfig() {
    try {
        // 保存前缀配置
        const prefix = prefixInput.value.trim();
        window.PromptRemover.savePrefix(prefix);
        showMessage('前缀已保存');
    } catch (err) {
        console.error('保存前缀时出错:', err);
        showMessage('保存前缀时出错', 'error');
    }
}

/**
 * 保存自定义关键词
 */
function saveKeywords() {
    try {
        // 获取文本域中的关键词（按行分割）
        const keywordsText = keywordsTextarea.value.trim();
        const keywords = keywordsText ? 
            keywordsText.split('\n')
                .map(keyword => keyword.trim())
                .filter(keyword => keyword) : 
            [];
        
        // 保存关键词
        window.PromptRemover.saveKeywords(keywords.length > 0 ? keywords : window.PromptRemover.DEFAULT_KEYWORDS);
        showMessage('关键词已保存');
    } catch (err) {
        console.error('保存关键词时出错:', err);
        showMessage('保存关键词时出错', 'error');
    }
}

function resetToDefaultConfig() {
    prefixInput.value = window.PromptRemover.PREFIX_TEXT;
    showMessage('前缀已重置为默认值');
}

/**
 * 重置关键词为默认值
 */
function resetToDefaultKeywords() {
    // 重置关键词文本域为默认关键词（每行一个）
    keywordsTextarea.value = window.PromptRemover.DEFAULT_KEYWORDS.join('\n');
    // 保存默认关键词到存储
    window.PromptRemover.saveKeywords(window.PromptRemover.DEFAULT_KEYWORDS);
    showMessage('关键词已重置为默认值');
}

function loadSavedConfig() {
    try {
        // 加载保存的前缀
        const savedPrefix = window.PromptRemover.loadPrefix();
        prefixInput.value = savedPrefix;
        
        // 加载保存的关键词并显示在文本域中（每行一个）
        const savedKeywords = window.PromptRemover.loadKeywords();
        keywordsTextarea.value = savedKeywords.join('\n');
    } catch (err) {
        console.error('加载配置时出错:', err);
    }
}

function initEventListeners() {
    // 绑定按钮事件
    processBtn.addEventListener('click', processInputText);
    clearBtn.addEventListener('click', clearAll);
    saveConfigBtn.addEventListener('click', saveConfig);
    resetConfigBtn.addEventListener('click', resetToDefaultConfig);
    saveKeywordsBtn.addEventListener('click', saveKeywords);
    resetKeywordsBtn.addEventListener('click', resetToDefaultKeywords);
    
    // 绑定回车键处理
    inputText.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            processInputText();
        }
    });
    
    // 支持Tab键缩进
    inputText.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
            e.preventDefault();
            const start = inputText.selectionStart;
            const end = inputText.selectionEnd;
            inputText.value = inputText.value.substring(0, start) + '    ' + inputText.value.substring(end);
            inputText.selectionStart = inputText.selectionEnd = start + 4;
        }
    });
    
    // 为关键词文本域添加Tab键支持
    keywordsTextarea.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
            e.preventDefault();
            const start = keywordsTextarea.selectionStart;
            const end = keywordsTextarea.selectionEnd;
            keywordsTextarea.value = keywordsTextarea.value.substring(0, start) + '    ' + keywordsTextarea.value.substring(end);
            keywordsTextarea.selectionStart = keywordsTextarea.selectionEnd = start + 4;
        }
    });
}

/**
 * 初始化popup页面
 */
function initPopup() {
    // 加载保存的配置
    loadSavedConfig();
    
    // 初始化事件监听
    initEventListeners();
    
    // 自动聚焦到输入框
    inputText.focus();
}

// 当页面加载完成后初始化
document.addEventListener('DOMContentLoaded', initPopup);