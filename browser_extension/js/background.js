/**
 * 虚拟提示词剔除器后台脚本
 */

// 简化的background.js，确保Service Worker能够正确注册
// 设置侧边栏默认显示规则
chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel.setPanelBehavior({
    openPanelOnActionClick: true
  }).catch(error => {
    console.error('设置侧边栏行为失败:', error);
  });
});