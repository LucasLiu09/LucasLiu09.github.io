# Home Assistant 用途、生态与 3D 智能家居界面调研：对话整理

> 本文按本次对话中用户提问的先后顺序，整理四轮问答的全部关键信息，包括项目清单、选型结论、操作步骤、配置示例与注意事项。  
> 整理日期：2026-12-25。项目星标、版本和维护状态会变化；文中 GitHub 数字均为该日查询结果，实际使用前请以仓库最新页面为准。

## 目录

1. [Home Assistant Core 是什么、怎么用](#一home-assistant-core-是什么怎么用)
2. [有哪些项目可以和 Home Assistant 集成使用](#二有哪些项目可以和-home-assistant-集成使用)
3. [可搭配 Home Assistant 的 3D 智能设备管理界面](#三可搭配-home-assistant-的-3d-智能设备管理界面)
4. [如何建立自己家的 3D 模型并导入](#四如何建立自己家的-3d-模型并导入)
5. [附录：快速选型与检查清单](#五附录快速选型与检查清单)

---

## 一、Home Assistant Core 是什么、怎么用

### 用户提问

> 查看一下这个 GitHub 仓库的用途，然后看一下这个仓库要怎么使用。  
> <https://github.com/home-assistant/core>

### 回复

[home-assistant/core](https://github.com/home-assistant/core) 是开源智能家居平台 **Home Assistant 的核心后端**，用 Python 编写。它解决的问题是：不同品牌的设备原本要分别用各自的 App 控制；有了 Home Assistant，只要存在对应的[设备集成](https://www.home-assistant.io/integrations/)，就能把设备接入同一个系统统一查看状态、控制和设置自动化。

**如果你只是想让家里的设备联动，不需要克隆仓库或写 Python；只有当你想开发设备集成、修改核心逻辑时，才需要从源码运行。**

#### 它能做什么

例如：家里有一个人体传感器和一盏不同品牌的灯。两者都接入 Home Assistant 后，可以在网页中设置一条规则：**日落后，走廊检测到有人，就打开走廊灯。** 不需要分别打开两个品牌的 App。

分工大致如下：

- **集成（Integration）**：负责与具体设备或服务通信，例如灯、传感器、摄像头、云服务。
- **Core**：跟踪设备状态、执行自动化、提供后端服务。
- **仪表盘**：让你查看状态、手动控制和展示数据。

项目强调**本地控制和隐私优先**。但这不等于每款设备都能断网使用；这取决于对应集成是直接连接设备，还是依赖厂商云服务。

### 用法一：在家里实际使用

1. **选一台能一直开机的设备。**
   - 想开箱即用：可以选预装的 Home Assistant Green。
   - 有闲置树莓派或迷你主机：可以[安装 Home Assistant OS](https://www.home-assistant.io/installation/dedicated/)。
   - 已有运行其他服务的电脑或服务器：可以[使用虚拟机或容器](https://www.home-assistant.io/installation/shared/)。
   - 第一次使用且不打算自己维护 Docker：优先选 Home Assistant OS。
2. **打开管理界面。** 安装并启动后，在同一局域网的浏览器访问 `http://homeassistant.local:8123`。如果这个名称打不开，改用 `http://设备的局域网IP:8123`，再按[首次设置向导](https://www.home-assistant.io/getting-started/onboarding/)创建账户。
3. **先接入一个设备。** 进入 **设置 → 设备与服务**，查看自动发现的设备，或点 **添加集成** 并搜索品牌。建议先确认能在仪表盘上手动开关一盏灯，再设置联动，便于判断问题出在哪一步。
4. **创建第一条自动化。** 进入 **设置 → 自动化与场景 → 创建自动化**：把“检测到有人”设为触发条件，“日落后”设为条件，“打开走廊灯”设为动作。这个例子用图形界面即可完成，不需要写 YAML。参考[官方自动化入门](https://www.home-assistant.io/getting-started/automation/)。

### 用法二：从 GitHub 源码运行

如果目标是研究代码或开发集成，官方推荐使用 **VS Code + Docker + Dev Containers 扩展**，由开发容器准备正确的 Python 版本和依赖。

```bash
git clone https://github.com/home-assistant/core.git
cd core
code .
```

在 VS Code 中选择 **Dev Containers: Reopen in Container**。等容器构建完成后，打开命令面板，选择 **Tasks: Run Task → Run Home Assistant Core**，然后访问 `http://localhost:8123`。

如果只是想研究某个品牌如何接入，可以直接从仓库的 [homeassistant/components](https://github.com/home-assistant/core/tree/dev/homeassistant/components) 目录找到对应集成查看，通常比从核心启动流程读起更直接。详见[官方开发环境指南](https://contributors.home-assistant.io/core/development/environment/)。

---

## 二、有哪些项目可以和 Home Assistant 集成使用

### 用户提问

> 查找一下有什么项目是可以跟 Home Assistant 项目集成使用的？

### 回复

和 Home Assistant 搭配的开源项目很多，可以按“你想解决什么问题”选择。下面这些是社区里比较常用、仍在活跃维护的项目，并标注了它们和 Home Assistant（HA）的关系。

### 2.1 接入设备：让家更有“感知”

| 项目 | 用途 | 与 HA 的关系 |
|---|---|---|
| [ESPHome](https://github.com/esphome/esphome) | 用 YAML 配置 ESP32/ESP8266，把开发板变成传感器、灯、开关、语音设备 | HA 官方集成，设备可自动发现；适合 DIY 硬件 |
| [Zigbee2MQTT](https://github.com/Koenkk/zigbee2mqtt) | 使用 USB Zigbee 协调器统一管理多品牌 Zigbee 设备，摆脱厂商网关锁定 | 通过 MQTT 把设备发布给 HA；也可使用 HA 自带的 ZHA 替代 |
| [Z-Wave JS](https://github.com/zwave-js/node-zwave-js) | 开源 Z-Wave 协议栈，管理 Z-Wave 设备 | HA 官方通过 zwave-js-ui / Z-Wave JS 集成接入 |
| [Mosquitto](https://github.com/eclipse-mosquitto/mosquitto) | MQTT 消息 broker，很多设备和服务依靠 MQTT 与 HA 通信 | HA 提供官方 Mosquitto add-on；Zigbee2MQTT、Frigate 等都会依赖它 |
| Home Assistant 内置品牌集成 | 直接接入各品牌设备 | 官方 Core 已内置大量品牌集成；没有内置的可以寻找 Marketplace/HACS 的社区集成 |

**怎么选**：想自己动手做硬件，从 ESPHome 开始；家里 Zigbee 设备多、希望更强调试能力，选 Zigbee2MQTT。

### 2.2 自动化和脚本：把规则写得更复杂

| 项目 | 用途 | 与 HA 的关系 |
|---|---|---|
| [Node-RED](https://github.com/node-red/node-red) + [node-red-contrib-home-assistant-websocket](https://github.com/zachowj/node-red-contrib-home-assistant-websocket) | 拖拉式流程图编排自动化，调用 HA 实体和服务，实现复杂分支、外部 API 联动 | HA 作为节点连接 Node-RED；属于协作关系，不是内置集成 |
| [AppDaemon](https://github.com/AppDaemon/appdaemon) | 用 Python 写自动化 App，适合复杂逻辑和复用场景 | 通过 HA add-on 安装，使用 hass API 操作实体 |
| [PyScript](https://github.com/custom-components/pyscript) | 在 HA 中直接运行 Python 脚本 | 通过 HACS/Marketplace 安装的自定义集成 |

**怎么选**：简单的“传感器触发灯”用 HA 原生自动化即可；要连接天气、通知、数据库等外部服务，Node-RED 更合适。

### 2.3 摄像头和安全

| 项目 | 用途 | 与 HA 的关系 |
|---|---|---|
| [Frigate](https://github.com/blakeblackshear/frigate) | 本地 AI 摄像头录像与目标检测，可识别人、车、宠物等 | 有 HA 集成和 add-on，通过 MQTT 发布检测结果，可触发自动化 |
| [go2rtc](https://github.com/AlexxIT/go2rtc) | 把摄像头 RTSP 转成 WebRTC/RTSP 等协议，降低直播延迟 | 通常与 Frigate、HA 配合使用 |
| [Scrypted](https://github.com/koush/scrypted) | 把摄像头接入 HomeKit、Google Home 等平台 | 社区集成 [ha_scrypted](https://github.com/koush/ha_scrypted) 可在 HA 中管理 |
| Home Assistant Companion | 官方移动客户端，提供位置、传感器、通知和设备控制 | [总览](https://companion.home-assistant.io/)、[Android](https://github.com/home-assistant/android)、[iOS](https://github.com/home-assistant/iOS) |

### 2.4 语音和 AI 助手

| 项目 | 用途 | 与 HA 的关系 |
|---|---|---|
| [Wyoming](https://github.com/rhasspy/wyoming) | 语音服务的统一协议，用于连接语音识别、语音合成等组件 | HA 通过 Wyoming 集成接入 |
| [Faster Whisper](https://github.com/rhasspy/wyoming-faster-whisper) | 本地语音转文字 | 作为 Wyoming 服务，被 HA Assist 调用 |
| [Piper](https://github.com/rhasspy/wyoming-piper) | 本地文字转语音，生成自然语音 | 同上 |
| [Ollama](https://github.com/ollama/ollama) | 本地运行大语言模型，充当对话助手 | HA 有对应集成，可作为 Assist 的对话代理后端 |

### 2.5 影音娱乐

| 项目 | 用途 | 与 HA 的关系 |
|---|---|---|
| [Music Assistant](https://github.com/music-assistant/server) | 聚合多个音乐源和播放设备，做全屋音乐控制 | HA 有官方集成，播放器会出现在 HA 中 |
| [Jellyfin](https://github.com/jellyfin/jellyfin) | 自建媒体服务器 | HA 有官方集成，可查看播放状态和控制 |
| [Plex](https://github.com/plexinc/plex-media-server) | 媒体库与播放 | HA 有官方集成 |

### 2.6 仪表盘和界面

| 项目 | 用途 |
|---|---|
| [Mushroom](https://github.com/piitaya/lovelace-mushroom) | 简洁现代的卡片，快速搭出好用的仪表盘 |
| [Bubble Card](https://github.com/Clooos/Bubble-Card) | 卡片内弹窗、分区控制，适合手机界面 |
| [ApexCharts](https://github.com/RomRider/apexcharts-card) | 历史数据图表 |
| [Mini Graph Card](https://github.com/kalkih/mini-graph-card) | 轻量趋势图 |

这些都是 Lovelace 前端自定义卡片，通过 HACS/Marketplace 安装。注意：从 Home Assistant 2026.11 起，[HACS 已内置为 Marketplace](https://github.com/hacs/documentation/blob/main/source/docs/marketplace.md)，旧版本仍按 HACS 的方式安装。

### 2.7 远程访问、备份和通知

| 项目 | 用途 |
|---|---|
| [Tailscale add-on](https://github.com/hassio-addons/addon-tailscale) | 不用公网端口，远程安全访问 HA |
| [Samba add-on](https://github.com/hassio-addons/addon-samba) | 像共享文件夹一样访问 HA 配置目录 |
| [AdGuard Home / Pi-hole](https://github.com/home-assistant/addons) | 局域网 DNS 广告过滤；很多 add-on 可直接安装 |
| [ntfy](https://github.com/binwiederhier/ntfy) | 自建推送通知，HA 可通过 REST/MQTT 发送 |
| Telegram / Discord / [Apprise](https://github.com/caronc/apprise) | 多种通知渠道，HA 内置或通过社区集成接入 |

### 2.8 实际怎么安装

1. **设备类**：进入 **设置 → 设备与服务 → 添加集成**，搜索品牌名或协议名；官方没有时去 **设置 → Marketplace**（旧版是 HACS）寻找社区集成。
2. **服务类**（Zigbee2MQTT、Mosquitto、Frigate、Node-RED 等）：在 **设置 → 加载项（Add-on Store）** 中安装，或作为 Docker 容器单独部署。
3. **改代码的类**（ESPHome 设备配置、AppDaemon、PyScript）：分别使用各自的 YAML/Python 工具链，通过官方集成或 API 与 HA 联动。

### 2.9 建议的起步组合

- **入门智能家居**：HA Core + Mosquitto + Zigbee2MQTT + Mushroom 卡片。
- **想接自己的 DIY 硬件**：加 ESPHome。
- **有摄像头做安防**：加 Frigate + go2rtc，并用 MQTT 联动。
- **自动化逻辑复杂**：加 Node-RED；想写代码就用 AppDaemon/PyScript。
- **要语音助手**：Wyoming + Whisper + Piper，可再加 Ollama。

---

## 三、可搭配 Home Assistant 的 3D 智能设备管理界面

### 用户提问

> 我想要找搭配 Home Assistant 能够实现 3D 维度的智能设备管理界面，查询下这类开源项目。

### 回复

这类项目目前基本都是**社区开发的 Home Assistant Lovelace 卡片或集成**：在仪表盘里放一个可旋转、缩放的 3D 房屋模型，点击模型里的灯、窗帘、空调等，就能控制真实的 HA 实体。**官方 Core 没有内置专门的三维界面。**

以下是截至 **2026-12-25** 较活跃、相关的开源项目。

### 3.1 内置编辑器的完整方案

最接近“3D 智能设备管理界面”的一类：在 HA 中直接创建户型和家具，再绑定实体，不需要先在 Blender 中制作整屋模型。

| 项目 | 特点 | 星标、许可证与维护状态 |
|---|---|---|
| **[NextFloor](https://github.com/therealMRBK/NextFloor)** | 在 HA 里直接绘制房间、墙体、门窗、家具，再绑定灯光、窗帘、空调、摄像头、能耗等实体；支持手机/平板、3D 户型编辑、家电状态和插件；无需先学 Blender | **214★，MIT**；2026-10 创建，最近提交 2026-12-14；官方 HACS 商店可装 |
| **[NeonPlan 3D](https://github.com/Mastershort/neonplan3d)** | 同类项目中功能最完整的之一：内置编辑器，灯光、窗帘、温控、媒体、摄像头，多套平面、单房间卡片、壁挂平板模式；NextFloor 即由它分叉而来 | **约 1,490★，MIT**；最近提交 2026-12-20；核心功能免费，部分扩展和家具包是[可选付费](https://github.com/Mastershort/neonplan3d#-optional-extras) |
| **[DT3D](https://github.com/tentone/dt3d-ha)** | 集成与前端卡片分离，带 3D 编辑器；支持导入 glTF/OBJ/STL 等模型，支持多个场景；还可以启用 MCP 服务，让 AI 客户端读取或编辑户型 | **40★，MIT**；最近提交 2026-11-16 |

**怎么选：**

- 想省事、想用免费且完整的功能：优先看 **NextFloor**。
- 想要更成熟、更多样式和更多社区验证：选 **NeonPlan 3D**。
- 两者都很年轻，建议先备份 HA 配置再试。
- **DT3D** 架构更偏开发者，需要 HA OS/Supervised、固定主机名、独立端口与证书配置，上手成本更高。

### 3.2 已有 3D 模型、只需展示和控制的卡片

| 项目 | 特点 | 注意事项 |
|---|---|---|
| **[Floor3DX Card](https://github.com/FortranFour/floor3dx-card)** | 用 glTF/GLB/OBJ 模型作为户型；灯光跟随实体颜色和亮度，窗帘、门窗有动画，支持风扇转速、空调、媒体画面；有可视化编辑器，支持模型压缩 | **11★，MIT**；最近提交 2026-12-20；fork 自 Floor3D Pro / floor3d-card，兼容旧配置；项目较新但迭代快 |
| **[Floor3D Pro](https://github.com/levonisyas/floor3dpro-card)** | 原 floor3d-card 的重构改进版，重点是渲染性能、缓存和移动端优化 | **31★**；最近提交 2026-03-30 |
| **[floor3d-card](https://github.com/adizanni/floor3d-card)** | 元老项目，有大量现成教程和 YAML 配置 | **633★，MIT**；但最后一次代码提交是 **2024-04**，新 HA 版本下可能有编辑器兼容问题，不建议新项目从它开始 |

这个路线的难点不在卡片，而在**制作模型**：通常用 [Sweet Home 3D](https://www.sweethome3d.com/) 建模后导出 OBJ/GLB，再让模型对象名与 HA 实体绑定。愿意自己建模、希望完全掌控外观时，选 **Floor3DX**。

### 3.3 轻量、代码驱动或实验性方案

- **[Three Floorplan Card / ha_3d_floormap](https://github.com/kreinerrs/ha_3d_floormap)**：通过 JSON 定义房间和家具，用 Three.js 渲染；支持灯光、窗帘、门窗传感器、温湿度热图、告警高亮、保存视角等。**0★，MIT**，2026-10 创建。功能强但非常新，需要手写 JSON，没有完整的图形化户型编辑器。
- **[Apartment 3D Card / ha_3Dapartment](https://github.com/utsavkhan/ha_3Dapartment)**：用浏览器工具描摹户型图片，生成 3D 墙体、门窗和家具；支持点击开关灯、门磁驱动开关、导入 GLB 家具。**3★，MIT**，安装简单（复制卡片 JS 和 `floorplan.json`），但社区规模很小。
- **[lovelace-3d](https://github.com/JoelHer/lovelace-3d)**：房间多边形、点击弹窗、浮动物体控制、热图和可视化编辑器。**0★**，作者明确标注仍处于早期开发阶段，适合尝鲜。
- **[ha-floorplan](https://github.com/ExperienceLovelace/ha-floorplan)**：严格来说是 **2D/SVG 平面图**，不是真 3D；可以把 3D 渲染图当底图，配合可点击区域。成熟稳定，**1,672★**。如果目的只是拥有漂亮的交互户型图，“3D 感”要求不高，这个最省心。

### 3.4 特殊形态：桌面/手机原生 3D 界面

**[House Control](https://github.com/0xProbabillity/house-control)**（**约 1,041★，MIT**，最近提交 2026-12-16）把家做成 3D 模型放在 **macOS 菜单栏和 iPhone**，可控 Home Assistant、Smart Life、Philips Hue、Apple Home 的灯光与空调。

- 它不是 HA 仪表盘卡片，而是独立原生客户端。
- 社区有薄 Lovelace 包装 [hass-house-control](https://github.com/wzpan/hass-house-control)。
- 作者选择不购买 Apple 开发者签名，首次运行需要手动放行。

### 3.5 建议的试用顺序

1. **NextFloor / NeonPlan 3D**：打开即可在 HA 编辑器里建房，适合大多数想快速看到效果的人。
2. **Floor3DX**：已有 Sweet Home 3D / GLB 模型，或追求自定义模型精度时选择。
3. **ha-floorplan**：只需要漂亮的 2D 交互户型图、不需要旋转 3D 时选择。

### 3.6 安装入口补充

- 自 Home Assistant **2026.11** 起，HACS 已并入 **设置 → Marketplace**；更早版本仍通过 HACS 安装。
- 安装 NextFloor / NeonPlan 集成后，重启 HA、添加集成，再从侧边栏进入编辑器。
- 对应卡片类型分别是 `custom:nextfloor-card`、`custom:neonplan3d-card`。

---

## 四、如何建立自己家的 3D 模型并导入

### 用户提问

> 怎么建立自己家的 3D 模型来导入到 Home Assistant 或 NextFloor / NeonPlan 3D？

### 回复

先分清两条路线：

- **NextFloor / NeonPlan 3D 不需要先从 Blender 做出整屋模型。** 它们是在 HA 中用编辑器“画户型”，自动生成可交互的 3D 场景。
- **只有使用 Floor3DX 这类 Lovelace 卡片时，才需要自己制作并上传 glTF/OBJ 模型。**

### 4.1 最省事：直接在 NextFloor / NeonPlan 里建

适合没有现成 3D 模型、只想尽快看到可控制效果的情况。以 NextFloor 的官方入门流程为例：

1. **准备**：在 HA 的 **设置 → 区域** 中建好房间（客厅、卧室等），把对应的灯、空调、窗帘分配到区域。
2. **安装并打开编辑器**：在 HACS 中安装 NextFloor → 重启 HA → **设置 → 设备与服务 → 添加集成 → NextFloor** → 从侧边栏进入，切换到 **Editor**。
3. **创建楼层**：点 **Add floor**，可直接选择 HA 里已有楼层，也可创建空楼层。
4. **画房间**：用 **Rectangle** 拖出矩形，或用 **Free shape** 逐点画不规则房间，也可用 **By measure** 输入每段墙的长度。设置房间名称，并选择对应的 **HA Area**，这样设备才能关联到房间。
5. **画门窗和家具**：选择 **Doors & windows** 后点击墙面，设置宽度、位置和高度；再用 **Furniture** 添加沙发、床、灯具。
6. **绑定设备**：打开房间的 **Devices** 列表，对灯点 **Place**，模型里就出现可点击的灯；点击即可开关真实灯光。
7. **查看效果**：打开 **3D beside** 边画边看，或切到 **3D** 标签旋转查看；最后在仪表盘添加 `custom:nextfloor-card` 卡片。

NeonPlan 3D 流程类似：从侧边栏打开 NeonPlan → **Editor**，绘制房间、墙、门窗和家具，在 3D 视图里绑定和控制设备。它内置的编辑器也可直接绘制墙体、房间、楼梯、屋顶和庭院。参考 [NextFloor 快速入门](https://therealmrbk.github.io/NextFloor/docs/en/quickstart/) 与 [NeonPlan 使用手册](https://neonplan.app/manual/)。

### 4.2 有现成户型图、扫描或 CAD：导入

| 你手里的资料 | NextFloor | NeonPlan 3D |
|---|---|---|
| **纸质/PDF 户型图截图** | 编辑器的 **Template (floor plan image)** 将图片垫底，标定比例后描墙；也可用 AI 从图片生成初稿 | 用内置编辑器按图绘制，或先转成 Sweet Home 3D 文件再导入 |
| **Sweet Home 3D 工程 `.sh3d`** | **Backup → Import**，支持 5.3+；楼层、房间和门窗会导入，**家具不会带过去** | 通过[导入页面](https://neonplan3d.mastershort.de/import/)上传，下载生成文件后在 **Backup → Import** 载入 |
| **iPhone/iPad LiDAR 扫描** | 支持 Apple RoomPlan JSON，扫描结果作为房间、墙、门窗导入 | 导入页面支持 RoomPlan JSON |
| **CAD 图纸 `.dxf`** | **Backup → Import**：闭合折线变房间，线变墙 | 导入页面支持 DXF |
| **IFC** | 支持从 Revit、ArchiCAD 等导出的 `.ifc`；楼层和空间成为楼层和房间，NextFloor 再按房间生成墙 | 官方导入列表未列 IFC |
| **Blender / SketchUp 整屋模型** | 不用于整屋导入；NextFloor 只支持把 GLB 作为家具或车辆模型 | 导入页面支持 `.glb`、`.gltf`、`.obj`、`.stl`，转换后导入 |
| **Floorplanner / 扫地机器人地图** | 官方导入列表未列支持 | 导入页面支持 Floorplanner 和 Valetudo 地图 |

NextFloor 的导入入口在 **Editor → Backup → Import**。如果既有户型图又有尺寸，最稳妥的方式是图片垫底、标定一条已知长度的墙，再描出其他墙。参考 [NextFloor 户型工具文档](https://therealmrbk.github.io/NextFloor/docs/en/plan-tools/) 和 [NeonPlan 导入与备份说明](https://neonplan.app/manual/10-backup-and-moving/)。

### 4.3 需要精确测量时：用 Sweet Home 3D 建整屋模型

如果目标是“一套模型能给多个 3D 卡片使用”，推荐先在外部建模：

1. 找到户型图截图，打开 [Sweet Home 3D](https://www.sweethome3d.com/)，把图片作为背景导入，并用一段已知长度的墙（例如实测 4.2 米）标定比例。
2. 沿图片画墙、调整墙厚和层高，再放置门、窗和房间。准确度主要取决于墙长和门窗位置，不需要一开始就摆满家具。
3. 给需要控制的家具或灯具起清晰名称，方便后续映射 HA 实体。
4. 导出模型：
   - **给 NextFloor / NeonPlan 用**：直接保存为 `.sh3d`，按 4.2 节的导入方式处理。
   - **给 Floor3DX / Floor3D Pro 用**：从 Sweet Home 3D 导出 OBJ（包含 `.mtl` 和贴图），或在 Blender 中转换为 GLB。

实测时建议使用卷尺或激光测距仪，至少量房间净尺寸、层高、门窗位置和宽度。比例校错会让整个模型显得像“玩具屋”或“仓库”。

### 4.4 直接把模型显示在 HA：Floor3DX 示例

这条路线适合已经有完整 GLB/OBJ 模型、希望直接在 HA 仪表盘展示的情况。

1. 将 `house.obj`、`.mtl`、贴图等文件放到 HA 的 `/config/www/floor3d/`，访问地址为 `/local/floor3d/house.obj`。
2. 在 HACS 中添加自定义仓库 `https://github.com/FortranFour/floor3dx-card`，类型选 **Dashboard**，安装并刷新浏览器。
3. 添加卡片，例如：

```yaml
type: custom:floor3dx-card
objfile: /local/floor3d/house.obj
entities:
  - entity: light.living_room_ceiling
    type3d: light
    object_id: Ceiling_lamp
```

这里的 `object_id` 必须是模型里的对象名称，可以在卡片的可视化编辑器里点选预览中的模型对象。安装、模型压缩和更多绑定选项见 [Floor3DX README](https://github.com/FortranFour/floor3dx-card)。

### 4.5 常见误区

- **NextFloor / NeonPlan 不是导入一个整屋 GLB 就完成布局**；它们主要保存自己的“户型 + 家具 + 实体绑定”结构，数据存在 HA 的 `.storage` 中，建议先在 HA 做备份。
- **先画一间房测试**：让一个灯能亮、一个窗帘能动，再扩展到整屋，比一次性画完整层更容易排查。
- **检查实体 ID**：可在 **设置 → 设备与服务** 或 **开发者工具 → 状态** 中确认实体 ID；NextFloor 的 **Check the plan** 可以检查缺区域房间、未放置设备、错误实体链接等问题。

---

## 五、附录：快速选型与检查清单

### 5.1 从需求到路线

| 目标 | 推荐路线 |
|---|---|
| 普通家庭使用 Home Assistant，不想写代码 | 预装或 HA OS → 首次向导 → 添加集成 → 创建自动化 |
| 快速在 HA 中得到可点击的 3D 家 | NextFloor 或 NeonPlan 3D，直接在 HA 编辑器绘制并绑定实体 |
| 有 Sweet Home 3D、LiDAR、DXF、IFC 等资料 | 通过 NextFloor / NeonPlan 的导入功能转成户型，再绑定设备 |
| 已有精度高的整屋 GLB/OBJ，想放在 HA 仪表盘 | Floor3DX（或 Floor3D Pro）卡片直接展示并绑定实体 |
| 只需要 2D 交互户型图、不一定真 3D | ha-floorplan |
| 是开发者，想把三维场景作为独立后端并让 AI 客户端操作 | DT3D，但准备处理 HA OS/Supervised、主机名、端口和 TLS |
| 想从桌面或 iPhone 查看 3D 且控制多个平台 | House Control（macOS 13+，首次运行需手动放行） |

### 5.2 建立模型时的最小检查清单

- [ ] 已在 HA 创建楼层和区域，并把设备分配进区域。
- [ ] 户型图中的至少一条已知长度已用于比例标定。
- [ ] 墙厚、层高和门窗位置已设置；房间名称与 HA 区域对应。
- [ ] 先用一盏灯或一个窗帘完成绑定测试，再绑更多设备。
- [ ] 模型文件放在 `/config/www/` 下，并通过 `/local/...` 访问。
- [ ] 实体 ID 已在 HA 开发者工具中确认。
- [ ] 修改前已备份 HA，以及已有三维方案有自己的导出文件。

### 5.3 本文涉及的主要链接

- Home Assistant 核心仓库：<https://github.com/home-assistant/core>
- Home Assistant 集成目录：<https://www.home-assistant.io/integrations/>
- Home Assistant 安装：<https://www.home-assistant.io/installation/>
- Home Assistant 开发环境：<https://contributors.home-assistant.io/core/development/environment/>
- NextFloor：<https://github.com/therealMRBK/NextFloor>
- NextFloor 文档：<https://therealmrbk.github.io/NextFloor/docs/en/>
- NeonPlan 3D：<https://github.com/Mastershort/neonplan3d>
- NeonPlan 手册：<https://neonplan.app/manual/>
- NeonPlan 导入页面：<https://neonplan3d.mastershort.de/import/>
- DT3D：<https://github.com/tentone/dt3d-ha>
- Floor3DX：<https://github.com/FortranFour/floor3dx-card>
- Floor3D Pro：<https://github.com/levonisyas/floor3dpro-card>
- floor3d-card（原始项目）：<https://github.com/adizanni/floor3d-card>
- ha-floorplan：<https://github.com/ExperienceLovelace/ha-floorplan>
- ha_3d_floormap：<https://github.com/kreinerrs/ha_3d_floormap>
- ha_3Dapartment：<https://github.com/utsavkhan/ha_3Dapartment>
- lovelace-3d：<https://github.com/JoelHer/lovelace-3d>
- House Control：<https://github.com/0xProbabillity/house-control>
- Sweet Home 3D：<https://www.sweethome3d.com/>
