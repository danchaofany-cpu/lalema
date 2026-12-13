---
version: alpha
name: 拉了吗
description: 轻量排便记录与趋势观察 App 的移动端设计系统。
colors:
  background: "#F5F6F3"
  surface: "#FFFFFF"
  surface-pure: "#FFFFFF"
  surface-soft: "#F9F9F8"
  text: "#333333"
  muted: "#8E8E93"
  subtle: "#C7C7CC"
  nav-inactive: "#8E8E93"
  border: "#F0F0F2"
  primary: "#89B59A"
  primary-dark: "#5E9674"
  primary-muted: "#E3EFE8"
  manual: "#F6EBD5"
  ai: "#E3EFE8"
  timer-zen: "#2A3B32"
  timer-zen-text: "#FDFDFD"
  timer-zen-accent: "#E8C396"
  blue: "#4C91E8"
  blue-muted: "#EAF3FF"
  yellow: "#F4C34D"
  yellow-muted: "#FFF6DE"
  brown: "#9A6A38"
  brown-muted: "#F7EFE5"
  warning: "#D9822B"
  danger: "#D95D4F"
  shadow: "#D7D0C4"
typography:
  display:
    fontFamily: System
    fontSize: 32px
    fontWeight: 900
    lineHeight: 1.15
    letterSpacing: 0px
  title:
    fontFamily: System
    fontSize: 20px
    fontWeight: 900
    lineHeight: 1.25
    letterSpacing: 0px
  section:
    fontFamily: System
    fontSize: 16px
    fontWeight: 800
    lineHeight: 1.35
    letterSpacing: 0px
  body:
    fontFamily: System
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0px
  body-small:
    fontFamily: System
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: 0px
  caption:
    fontFamily: System
    fontSize: 11px
    fontWeight: 700
    lineHeight: 1.35
    letterSpacing: 0px
rounded:
  sm: 12px
  md: 20px
  card: 24px
  sheet: 28px
  pill: 999px
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  xxl: 32px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.text}"
    typography: "{typography.section}"
    rounded: "{rounded.pill}"
    padding: 16px
  card-default:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.card}"
    padding: 24px
  sheet-bottom:
    backgroundColor: "{colors.background}"
    textColor: "{colors.text}"
    rounded: "{rounded.sheet}"
    padding: 24px
  chip-selected:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.text}"
    typography: "{typography.caption}"
    rounded: "{rounded.pill}"
    padding: 12px
  chip-idle:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.text}"
    typography: "{typography.caption}"
    rounded: "{rounded.pill}"
    padding: 12px
---

# 拉了吗 Design System

## Overview

拉了吗是一个低压力的身体信号记录工具，不是医疗诊断产品。界面要像一个温和、可信、懂分寸的日常陪伴者：轻松但不低俗，亲近但不冒犯，清楚但不吓人。

设计优先服务手机上的快速记录：打开、选择、保存、回看趋势都要轻，不要让用户在尴尬场景里读长说明或处理复杂选择。AI、拍照和趋势分析都只能作为辅助，必须保留用户手动确认和修改的权利。

## Colors

整体底色使用柔和的浅灰绿 `background`，让页面比纯白更松弛。卡片用 `surface` 承载主要内容，靠层次、留白和轻边界建立结构，不依赖重阴影。

`primary` 是自然绿色，用于主行动、选中态和积极趋势，不要把整页染成绿色。`manual` 用于手动记录入口，表达稳定、可控；`ai` 用于拍照辅助和 AI 相关入口，强调辅助而不是替代判断。`danger` 只用于删除、清空数据和明确错误。

避免大面积深色、紫蓝渐变、医疗感蓝白、过度棕黄或花哨装饰。颜色应该安静、干净、可长期使用。

## Typography

使用系统字体，保持移动端原生感。标题可以较重，但只在页面主标题、关键数据和重要卡片上使用 800-900 字重。正文保持 13-15px，说明文案优先短句，不让小屏幕出现一整段挤满的提示。

不要使用负 letter spacing。按钮、芯片、底部导航和卡片内文字都必须在 428px 宽度下完整可读，不允许文字覆盖、挤压或依赖缩放才能看清。

文案语气要自然、有温度。优先使用“陪你看看最近的小信号”“保存前可以自己调整”这类陪伴式表达。避免“异常”“风险”“肠道问题”“立即处理”等制造焦虑的措辞，除非是用户主动查看严肃说明页。

## Layout

移动端优先。主要视窗以 428px 宽度作为常规校验目标，页面底部导航悬浮，不被内容滚动影响。一级页面可以横向滑动切换，但每个页面必须保持独立纵向滚动，避免底部导航和内容互相挤压。

布局使用 4px/8px 基础节奏：微间距 4px，普通间距 8px/12px，卡片内距 16px/24px。重复内容保持密而不乱，工具型页面不要做营销式大 hero。

## Elevation & Depth

深度主要来自色块层级、边界和稳定留白。卡片默认白底，必要时用浅色背景分组。阴影只允许非常轻，用于底部导航、浮层或需要明确悬浮的元素。

弹窗和底部 Sheet 要稳定、可预期。Web 上避免复杂原生动画不一致；真机上不要让相机、Sheet 和页面切换动画抢占同一段交互。

## Shapes

整体形状偏圆润，但不能幼稚。卡片常用 24px，底部 Sheet 常用 28px，普通控件 12px/20px，选择芯片和主按钮使用 pill。不要在同一个区域混用尖角和大圆角。

## Components

主行动按钮必须清楚，颜色使用 `primary` 或语义色。二级行动使用白底或浅底，不能抢主行动层级。危险行动必须显式、可撤销或需要确认。

记录卡片要支持快速扫描：类型、状态、颜色、时间优先出现；补充信息作为小号 muted 文案。滑动删除时整条卡片向左移动，露出删除按钮，不要只移动按钮层。

趋势页用分段控件切换近 7/14/30 天。切换后图表和数据必须立刻响应，AI 建议可以先显示本地兜底文案，再在请求返回后替换。不要让用户看着旧范围文案等待。

拍照辅助入口必须明确“辅助填写，保存前可修改”。相机和相册说明要短，避免长段解释。真机默认优先稳定系统相机，自定义相机只能在确认环境稳定时开启。

底部导航只放今日、趋势、我的三个一级入口。点击反馈可以有 1.15 的轻弹 scale，但不要重新引入整页 Tab 切换的复杂动画，除非同时验证 Web 和真机。

## Do's and Don'ts

- Do keep copy short, warm, and specific.
- Do treat AI as a helper, never as a diagnosis.
- Do test UI at 428px width before calling a text or layout change done.
- Do keep bottom sheets, record cards, trend cards, and profile cards visually consistent.
- Do use `colors`, `spacing`, `radii`, and `motion` from `apps/mobile/src/theme.ts` before inventing new values.
- Don't write long explanatory paragraphs inside compact cards or bottom sheets.
- Don't use fear-based health language, medical conclusions, or treatment advice.
- Don't use decorative gradients, bokeh, or unrelated illustration as layout filler.
- Don't let text overlap icons, buttons, chart labels, or subsequent content.
- Don't make AI, camera, or trend loading states block manual recording.
