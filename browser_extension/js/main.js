/**
 * 虚拟提示词剔除器核心功能
 */

// 前缀文本
const PREFIX_TEXT = '亚洲，真人';

// 默认关键词列表（从main.py获取）
const DEFAULT_KEYWORDS = [
    '渲染', 'oc渲染', '虚拟', '画笔', '风格', '3d', 'CG渲染', 
    'CG', '动漫', 'UE5渲染', '3D渲染', '插画', '手绘', '插图', 
    '插图', '二次元', '漫画风', '拟人', '仿真', '仿真人', '主义', 'C4D', 
    '引擎', 'bjd娃娃', 'bjd', '三维', '丙烯', '建模', '立绘', '绘制', 
    '水彩画', '动漫形象', '拟人化', '角色', '油画', '画风', '绘画', '笔触', 
    '数字', '数字艺术', '绘图', '软件', 
];

/**
 * 添加前缀到文本
 * @param {string} text - 输入文本
 * @param {string} prefix - 要添加的前缀
 * @returns {string} - 添加前缀后的文本
 */
function addPrefix(text, prefix) {
    if (!text.trim()) return prefix;
    return `${prefix} ${text}`;
}

/**
 * 转义正则表达式特殊字符
 * @param {string} string - 要转义的字符串
 * @returns {string} - 转义后的字符串
 */
function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * 处理文本（删除包含关键词的整段话并添加前缀）
 * @param {string} inputText - 输入文本
 * @param {Array<string>} keywords - 关键词列表（可选）
 * @param {string} prefix - 前缀文本
 * @returns {string} - 处理后的文本
 */
function processText(inputText, keywords, prefix = PREFIX_TEXT) {
    if (!inputText.trim()) return prefix;
    
    // 使用提供的关键词或默认关键词
    const keywordsToUse = keywords && keywords.length > 0 ? keywords : DEFAULT_KEYWORDS;
    
    // 将文本按句子分割（包括逗号、顿号、冒号、分号、句号、问号、感叹号、引号、括号等分隔符）
    // 保留标点符号
    const segments = inputText.split(/([,，、:：;；。？！.!?""""'()（）\[\]【】{}｛｝])/).filter(Boolean);
    
    // 存储不包含关键词的句子
    const filteredSentences = [];
    
    // 合并相邻的文本和标点符号为完整句子
    const sentences = [];
    for (let i = 0; i < segments.length; i += 2) {
        sentences.push(segments[i] + (segments[i + 1] || ''));
    }
    
    // 检查每个句子是否包含任何关键词
    for (const sentence of sentences) {
        const hasKeyword = keywordsToUse.some(keyword => {
            try {
                const pattern = new RegExp(escapeRegExp(keyword), 'gi');
                return pattern.test(sentence);
            } catch (err) {
                console.error(`处理关键词 '${keyword}' 时出错:`, err);
                return false;
            }
        });
        
        // 只保留不包含关键词的句子
        if (!hasKeyword) {
            filteredSentences.push(sentence);
        }
    }
    
    // 重新组合句子
    let processedContent = filteredSentences.join('');
    
    // 清理多余的空格和换行
    processedContent = processedContent.replace(/\s+/g, ' ').trim();
    
    // 如果处理后没有内容，只返回前缀
    if (!processedContent) return prefix;
    
    // 添加前缀
    return addPrefix(processedContent, prefix);
}

/**
 * 从剪贴板读取文本
 * @returns {Promise<string>} - 剪贴板中的文本
 */
async function readFromClipboard() {
    try {
        return await navigator.clipboard.readText();
    } catch (err) {
        console.error('读取剪贴板失败:', err);
        throw err;
    }
}

/**
 * 将文本写入剪贴板
 * @param {string} text - 要写入剪贴板的文本
 * @returns {Promise<void>}
 */
async function writeToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
    } catch (err) {
        console.error('写入剪贴板失败:', err);
        throw err;
    }
}

/**
 * 保存关键词到本地存储
 * @param {Array<string>} keywords - 关键词列表
 */
function saveKeywords(keywords) {
    try {
        localStorage.setItem('prompt_remover_keywords', JSON.stringify(keywords));
    } catch (err) {
        console.error('保存关键词失败:', err);
    }
}

/**
 * 从本地存储加载关键词
 * @returns {Array<string>} - 关键词列表
 */
function loadKeywords() {
    try {
        const saved = localStorage.getItem('prompt_remover_keywords');
        return saved ? JSON.parse(saved) : DEFAULT_KEYWORDS;
    } catch (err) {
        console.error('加载关键词失败:', err);
        return DEFAULT_KEYWORDS;
    }
}

/**
 * 保存前缀到本地存储
 * @param {string} prefix - 前缀文本
 */
function savePrefix(prefix) {
    try {
        localStorage.setItem('prompt_remover_prefix', prefix);
    } catch (err) {
        console.error('保存前缀失败:', err);
    }
}

/**
 * 从本地存储加载前缀
 * @returns {string} - 前缀文本
 */
function loadPrefix() {
    try {
        const saved = localStorage.getItem('prompt_remover_prefix');
        return saved || PREFIX_TEXT;
    } catch (err) {
        console.error('加载前缀失败:', err);
        return PREFIX_TEXT;
    }
}

// 导出函数供popup页面使用
window.PromptRemover = {
    processText,
    readFromClipboard,
    writeToClipboard,
    saveKeywords,
    loadKeywords,
    savePrefix,
    loadPrefix,
    PREFIX_TEXT,
    DEFAULT_KEYWORDS
};