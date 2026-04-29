<template>
  <div id="app">
    <header class="header">
      <div class="container">
        <h1>🐾 宠物日常护理打卡工具</h1>
        <nav class="nav">
          <RouterLink to="/">首页</RouterLink>
          <RouterLink to="/pets">宠物管理</RouterLink>
          <RouterLink to="/checkin">日常打卡</RouterLink>
          <RouterLink to="/history">历史记录</RouterLink>
        </nav>
      </div>
    </header>
    
    <main class="main">
      <div class="container">
        <RouterView />
      </div>
    </main>
    
    <footer class="footer">
      <div class="container">
        <p>&copy; 2026 宠物日常护理打卡工具 | 数据本地存储，安全可靠</p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { RouterView, RouterLink } from 'vue-router'
</script>

<style>
/* 全局样式已在 style.css 中定义 */
</style>
