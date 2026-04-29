// 消息提示类型
export const MessageType = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info'
}

// 消息提示队列
const messageQueue = []
let isMessageVisible = false

// 创建消息提示元素
function createMessageElement(type, text) {
  const messageContainer = document.getElementById('message-container') || createMessageContainer()
  
  const messageEl = document.createElement('div')
  messageEl.className = `message message-${type}`
  messageEl.innerHTML = `
    <div class="message-content">
      <span class="message-icon">${getIcon(type)}</span>
      <span class="message-text">${text}</span>
    </div>
    <button class="message-close">&times;</button>
  `
  
  messageContainer.appendChild(messageEl)
  
  // 添加关闭按钮事件
  const closeBtn = messageEl.querySelector('.message-close')
  closeBtn.addEventListener('click', () => {
    removeMessage(messageEl)
  })
  
  // 自动关闭
  const duration = type === MessageType.ERROR ? 5000 : 3000
  const timer = setTimeout(() => {
    removeMessage(messageEl)
  }, duration)
  
  messageEl.dataset.timer = timer
  
  // 添加进入动画
  setTimeout(() => {
    messageEl.classList.add('message-show')
  }, 10)
  
  return messageEl
}

// 创建消息容器
function createMessageContainer() {
  const container = document.createElement('div')
  container.id = 'message-container'
  container.className = 'message-container'
  document.body.appendChild(container)
  return container
}

// 移除消息
function removeMessage(messageEl) {
  if (!messageEl || !messageEl.parentNode) return
  
  clearTimeout(messageEl.dataset.timer)
  
  messageEl.classList.remove('message-show')
  messageEl.classList.add('message-hide')
  
  setTimeout(() => {
    if (messageEl.parentNode) {
      messageEl.parentNode.removeChild(messageEl)
    }
  }, 300)
}

// 获取图标
function getIcon(type) {
  const icons = {
    [MessageType.SUCCESS]: '✓',
    [MessageType.ERROR]: '✕',
    [MessageType.WARNING]: '⚠',
    [MessageType.INFO]: 'ℹ'
  }
  return icons[type] || icons[MessageType.INFO]
}

// 显示消息
export function showMessage(type, text) {
  if (!text) return
  
  const validTypes = Object.values(MessageType)
  const messageType = validTypes.includes(type) ? type : MessageType.INFO
  
  createMessageElement(messageType, text)
}

// 快捷方法
export function showSuccess(text) {
  showMessage(MessageType.SUCCESS, text)
}

export function showError(text) {
  showMessage(MessageType.ERROR, text)
}

export function showWarning(text) {
  showMessage(MessageType.WARNING, text)
}

export function showInfo(text) {
  showMessage(MessageType.INFO, text)
}

// 添加消息提示样式
function addMessageStyles() {
  if (document.getElementById('message-styles')) return
  
  const styleEl = document.createElement('style')
  styleEl.id = 'message-styles'
  styleEl.textContent = `
    .message-container {
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      gap: 10px;
      pointer-events: none;
    }
    
    .message {
      display: flex;
      align-items: center;
      justify-content: space-between;
      min-width: 300px;
      max-width: 400px;
      padding: 15px 20px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      pointer-events: auto;
      opacity: 0;
      transform: translateX(100%);
      transition: all 0.3s ease;
    }
    
    .message-show {
      opacity: 1;
      transform: translateX(0);
    }
    
    .message-hide {
      opacity: 0;
      transform: translateX(100%);
    }
    
    .message-success {
      background-color: #d4edda;
      color: #155724;
      border-left: 4px solid #28a745;
    }
    
    .message-error {
      background-color: #f8d7da;
      color: #721c24;
      border-left: 4px solid #dc3545;
    }
    
    .message-warning {
      background-color: #fff3cd;
      color: #856404;
      border-left: 4px solid #ffc107;
    }
    
    .message-info {
      background-color: #d1ecf1;
      color: #0c5460;
      border-left: 4px solid #17a2b8;
    }
    
    .message-content {
      display: flex;
      align-items: center;
      gap: 10px;
      flex: 1;
    }
    
    .message-icon {
      font-size: 18px;
      font-weight: bold;
    }
    
    .message-text {
      font-size: 14px;
      line-height: 1.5;
    }
    
    .message-close {
      background: none;
      border: none;
      font-size: 20px;
      font-weight: bold;
      color: inherit;
      opacity: 0.6;
      cursor: pointer;
      padding: 0 0 0 15px;
      line-height: 1;
      transition: opacity 0.2s;
    }
    
    .message-close:hover {
      opacity: 1;
    }
    
    @media (max-width: 480px) {
      .message {
        min-width: auto;
        max-width: calc(100vw - 40px);
      }
    }
  `
  document.head.appendChild(styleEl)
}

// 初始化样式
addMessageStyles()

export default {
  MessageType,
  showMessage,
  showSuccess,
  showError,
  showWarning,
  showInfo
}
