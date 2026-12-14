---
title: Odoo 16 x2many options 权限控制
description: 说明 one2many/many2many 字段如何通过 options 与子视图属性控制创建、修改、删除，以及自定义开发的接入点。
sidebar_label: x2many 增删改权限
keyword:
    - odoo
    - odoo development
    - x2many
tags:
    - odoo
    - odoo-field
    - odoo16
    - source-code
last_update:
  date: 2026/12/14
  author: Lucas
---

# Odoo 16 x2many options 权限控制

:::tip[备注]
此篇文档由AI输出。
:::

one2many 和 many2many 字段共用一个 OWL 组件 `X2ManyField`，它的「添加一行」「打开记录」「删除」等入口由一份 `activeActions` 布尔集合控制。这份集合由 `useActiveActions` 在前端计算，合并三个来源：字段 `options`、子视图根节点的 `create/edit/delete` 属性、字段自身的 `readonly` 状态。服务端不解析这些 options，只在视图下发时按模型权限给视图根节点补 `create/edit/delete="false"`。读完本文应能定位「添加一行」或垃圾桶图标为什么消失，并知道在自定义模块里从哪一层接入。

组件本身的结构、渲染器传参和行内新增，见 [X2ManyField](./x2many_field_analysis.md)。

## 定位

| 项 | 内容 |
| :--- | :--- |
| 源码 | `addons/web/static/src/views/fields/x2many/x2many_field.js`（组件）；`addons/web/static/src/views/fields/relational_utils.js`（权限计算） |
| 角色 | web client 前端。纯界面控制，不产生 RPC，也不改变 ORM 权限 |
| 入口 | fields registry 中的 `one2many` 与 `many2many`（同一组件）；核心函数 `useActiveActions` |
| 相关层 | OWL 新框架是事实来源；`addons/web/static/src/legacy/js/fields/relational_fields.js` 是 legacy 适配层，使用 `no_create` 等反向键，两者键名不同 |

## 机制

`activeActions` 要同时响应三类输入：XML 写死的开关、随记录数据变化的表达式、表单整体的只读状态。所以 Odoo 把它做成一个随 props 重算的计算结果，而不是解析一次的静态值。计算时先为每个动作（`create`、`createEdit`、`delete`、`link`、`unlink`、`write`）生成一个求值函数，默认值、options 表达式、子视图属性三层按 AND 合并，最后再与 `!readonly` 合并。结果交给列表渲染器、选择对话框和记录对话框分别消费，界面各处表现因此保持一致。

## 组成

| 对象 | 位置 | 职责 | 关系 |
| :--- | :--- | :--- | :--- |
| `X2ManyField` | `x2many/x2many_field.js` | one2many/many2many 组件 | 注册进 fields registry；`setup()` 调用 `useActiveActions` |
| `useActiveActions` | `relational_utils.js` L81 | 计算 `activeActions` | 被 `X2ManyField`、`many2one`、`many2many_tags` 调用 |
| `useX2ManyCrud` | `relational_utils.js` L658 | 保存/更新/移除行 | one2many 用 `DELETE`、many2many 用 `FORGET` 操作 |
| `useOpenX2ManyRecord` | `relational_utils.js` L570 | 打开 `X2ManyFieldDialog` | 按 `activeActions.delete` 决定是否给删除按钮 |
| `useSelectCreate` | `relational_utils.js` L49 | 打开 `SelectCreateDialog` | `noCreate: !activeActions.create` |
| `Field.parseFieldNode` | `fields/field.js` L200 | 解析字段节点 | L222 把 `options` 属性 `evaluateExpr` 进 `activeFields` |
| `getActiveActions` | `views/utils.js` L121 | 解析子视图 `create/edit/delete/duplicate` 属性 | 被 list/kanban/form 的 arch parser 调用 |
| `_postprocess_access_rights` | `odoo/addons/base/models/ir_ui_view.py` L1039 | 服务端按模型权限补属性 | 用户无权限时在视图节点上写 `create/edit/delete="false"` |

| 依赖 | 级别 | 作用 |
| :--- | :--- | :--- |
| `@web/core/registry` | 一级 | `one2many`/`many2many` 指向同一组件，自定义 widget 从这里注册 |
| `evalDomain`（`views/utils.js`） | 一级 | options 的值作为 domain 表达式按当前记录 `evalContext` 求值 |
| `X2ManyFieldDialog` / `SelectCreateDialog` | 二级 | 消费 `activeActions` 决定对话框按钮 |

## useActiveActions

- 入口：`useActiveActions({ fieldType, subViewActiveActions, crudOptions, getEvalParams })`，`crudOptions` 即 XML 字段节点的 `options`，`subViewActiveActions` 即内嵌 `<tree>`/`<kanban>` 根节点属性。
- 条件：`crudOptions[actionName]` 存在时，该动作改由表达式求值；`subViewActiveActions` 含同名键时再做一次 AND。
- 结果：返回响应式 `activeActions`，`props` 更新时经 `onWillUpdateProps` 重算，界面按钮随记录数据变化。
- 失败：表达式求值走 `Domain.contains`，键不存在时回退默认值，不抛错——写错键名（如 `no_create`）会被静默忽略。

动作全集是常量 `STANDARD_ACTIVE_ACTIONS`：

```javascript
// addons/web/static/src/views/fields/relational_utils.js L68
const STANDARD_ACTIVE_ACTIONS = ["create", "createEdit", "delete", "link", "unlink", "write"];
```

每个动作先建求值函数，再叠加子视图属性：

```javascript
// addons/web/static/src/views/fields/relational_utils.js L113-127
const evals = {};
for (const actionName of STANDARD_ACTIVE_ACTIONS) {
    let evalFn = () => actionName !== "write";
    if (!isNull(crudOptions[actionName])) {
        const action = crudOptions[actionName];
        evalFn = (evalContext) => evalDomain(action, evalContext);
    }

    if (actionName in subViewActiveActions) {
        const viewActiveAction = subViewActiveActions[actionName];
        evals[actionName] = (evalContext) => viewActiveAction && evalFn(evalContext);
    } else {
        evals[actionName] = evalFn;
    }
}
```

最后与 `readonly` 合并，并补 m2m 专属动作：

```javascript
// addons/web/static/src/views/fields/relational_utils.js L92-105
result.create = !readonly && evalAction("create");
result.createEdit = !readonly && result.create && crudOptions.createEdit; // always a boolean
result.delete = !readonly && evalAction("delete");

if (isMany2Many) {
    result.link = !readonly && evalAction("link");
    result.unlink = !readonly && evalAction("unlink");
    result.write = evalAction("write");
}

if (result.unlink || (!isMany2Many && result.delete)) {
    result.onDelete = crudOptions.onDelete;
}
```

### X2ManyField 的接入点

`X2ManyField.setup()` 把字段 `options` 原样作为 `crudOptions` 传入，并注入删除回调：

```javascript
// addons/web/static/src/views/fields/x2many/x2many_field.js L46-58
this.activeActions = useActiveActions({
    crudOptions: Object.assign({}, this.activeField.options, {
        onDelete: removeRecord,
    }),
    fieldType: this.isMany2Many ? "many2many" : "one2many",
    subViewActiveActions,
```

算出的 `activeActions` 经 `rendererProps` 传给 `ListRenderer`/`KanbanRenderer`。列表模板按它渲染垃圾桶图标，`list_renderer.xml` L264-274 判断 `activeActions.delete`（m2m 时看 `activeActions.unlink`）；「添加一行」入口在 `list_renderer.js` L748 和 `x2many_field.js` 的 `displayAddButton`（L98-105）判断 `activeActions.create`（m2m 时看 `link`）。

## 调用链

1. 浏览器请求视图，服务端 `ir.ui.view._postprocess_access_rights`（`ir_ui_view.py` L1039-1098）按 `ir.model.access` 给视图根节点补 `create/edit/delete="false"`。
2. `FormArchParser` 解析 arch；`Field.parseFieldNode`（`field.js` L222）把 `options` 属性求值进 `activeFields[name].options`。
3. 内嵌 `<tree>` 由 `list_arch_parser.js` L188-192 经 `getActiveActions` 解析出 `archInfo.activeActions`，成为 `subViewActiveActions`。
4. `X2ManyField.setup()` 调用 `useActiveActions`，三层输入合并成 `activeActions`。
5. `activeActions` 分发给三个消费端：`ListRenderer`（行内增删）、`SelectCreateDialog`（m2m 选择对话框的创建按钮）、`X2ManyFieldDialog`（打开记录的表单对话框，kanban 模式下才给删除按钮，见 `relational_utils.js` L607）。

## 场景

### stock.picking 行内按字段动态开关创建

`addons/stock/views/stock_picking_views.xml` L294-300：调拨单明细行里的 `lot_ids`（many2many_tags）写 `options="{'create': [('parent.use_create_lots', '=', True)]}"`。用户在行上选择产品后，`useActiveActions` 随 props 更新用当前行数据重算表达式，能否快速创建批次号随该行的 `parent.use_create_lots` 即时切换，不需要任何 JS。

### stock.immediate.transfer 向导只允许勾选

`addons/stock/wizard/stock_immediate_transfer_views.xml` L21-26：`immediate_transfer_line_ids` 的内嵌 `<tree create="0" delete="0" editable="top">`。子视图属性进入 `subViewActiveActions`，与 options 默认允许做 AND 后，`create`/`delete` 恒为 false。界面上「添加一行」和垃圾桶消失，只保留行内编辑勾选框。

### stock.picking 行内 m2o 禁止打开与创建

同文件 L293：`product_uom`（many2one）写 `options="{'no_open': True, 'no_create': True}"`。这条走 `many2one_field.js` L284-289 的独立解析，不经过 `useActiveActions` 的正向键——同一张视图里 m2o 与 x2many 的 options 键名规则不同。

## 自定义开发

按改动成本从低到高有四层接入点，自定义代码统一放 `hh_addons/` 模块内，不修改 `addons/` 源码。

### 1. XML：子视图属性（首选）

在内嵌 `<tree>`/`<kanban>` 根节点写 `create="0"`、`edit="0"`、`delete="0"`。语义直观、可被视图继承叠加，大多数「只读明细行」需求用它即可。

### 2. XML：options 正向键

需要随记录数据变化时，用正向键加 domain 表达式：

```xml
<field name="order_line"
       options="{'create': [('parent.state', '=', 'draft')], 'delete': [('parent.state', '=', 'draft')]}">
```

表达式在 `evalDomain` 下按当前 `evalContext` 求值，`parent.xxx` 引用主记录字段。props 每次更新都会重算（`onWillUpdateProps`），不需要手动触发刷新。

### 3. JS：子类化 X2ManyField 注册新 widget

需要复用的固定规则（如某类单据的明细永远禁止删除）适合做成自定义 widget。在 `hh_addons/<module>/static/src/fields/` 下新建文件，改写 options 后再走原逻辑：

```js
/** @odoo-module **/

import { registry } from "@web/core/registry";
import { X2ManyField } from "@web/views/fields/x2many/x2many_field";

export class DraftOnlyLineField extends X2ManyField {
    setup() {
        // 克隆 activeField，避免污染同一视图里其他实例共享的 options 对象
        const record = this.props.record;
        const original = record.activeFields[this.props.name];
        record.activeFields[this.props.name] = {
            ...original,
            options: {
                ...original.options,
                delete: [["parent.state", "=", "draft"]],
            },
        };
        super.setup();
    }
}
registry.category("fields").add("draft_only_one2many", DraftOnlyLineField);
```

在视图里用 `widget="draft_only_one2many"` 引用。改 options 而不是事后改 `this.activeActions`：`useActiveActions` 内部挂了 `onWillUpdateProps`，props 更新时会从 options 重算，事后赋的值会被覆盖；改 options 则重算结果仍然受控。

### 4. JS：patch 全局行为

确实要改变所有 x2many 的行为时才 `patch(X2ManyField.prototype, ...)` 或 `patch` `useActiveActions` 的调用方。影响面是整个 web client，先用第 2、3 层排除掉再考虑。

### 与服务端权限配合

前端四层都只是界面控制。真实的权限事实来源是 `ir.model.access`（`security/ir.model.access.csv`）和 `ir.rule`：用户无 create/unlink 权限时，服务端 `_postprocess_access_rights` 会在视图根节点补 `create="false"` 等属性，与前端 options 取 AND；即使前端被绕过，ORM 的 `check_access_rights` 仍会拒绝写入。自定义模块应同时维护 CSV 规则，而不是只藏按钮。

## 边界

- **注意** 新框架 x2many 只认正向键（`create`/`delete`/`link`/`unlink`/`write`），写 `no_create` 会被静默忽略，按钮照常显示。`no_create`/`no_open` 只在 many2one、many2many_tags 和 legacy 框架中解析。
- **注意** `create`/`delete` 最终都与 `!readonly` 做 AND，options 无法让只读表单里的 x2many 变得可编辑。
- **注意** many2many 的 `write` 默认 false（`evalFn` 默认值 `actionName !== "write"`），即 m2m 关联的记录默认不在原位编辑。
- **注意** `createEdit` 在 x2many 中基本没有消费端，它实际作用于 many2one 自动补全（`relational_utils.js` L265-266）。给 x2many 写 `createEdit` 不会改变界面。
- **警告** 第 3 层子类化时务必克隆 `activeField` 再改 options；直接改原对象会污染同一视图共享的 `activeFields`，影响其他同名字段实例。
- **警告** 隐藏按钮不等于权限。绕过前端直接发 RPC 时，只有 `ir.model.access` 和 `ir.rule` 能拦截。

## 对照

| 维度 | OWL `X2ManyField` | legacy `FieldOne2Many` | `many2one`（OWL） | `many2many_tags`（OWL） |
| :--- | :--- | :--- | :--- | :--- |
| 代码路径 | `x2many/x2many_field.js` + `relational_utils.js` | `legacy/js/fields/relational_fields.js` | `many2one/many2one_field.js` | `many2many_tags/many2many_tags_field.js` |
| options 键名 | 正向：`create`/`delete`/`link`/`unlink`/`write` | 反向：`no_create`/`no_open`（L118、L124） | 反向：`no_open`/`no_create`/`no_create_edit`（L284-289） | 两者混用：`no_create`（L251）与 `create` 表达式（L42-43） |
| 表达式求值 | 支持，`evalDomain` 按记录重算 | 不支持，取布尔 | 不支持，取布尔 | `create` 键支持表达式 |
| 子视图属性 | 参与 AND（`create="0"` 等） | 参与 | 不适用 | 不适用 |
| 删除语义 | one2many `DELETE`，many2many `FORGET` | 同左 | 不适用 | `FORGET` |
| 适用 | 明细行列表/看板 | legacy 视图桥接 | 行内单值选择 | 标签式多选 |

## 参考阅读

- [X2ManyField](./x2many_field_analysis.md)：组件结构、渲染器传参、行内新增
- `addons/web/static/src/views/fields/relational_utils.js`：`useActiveActions`、`useX2ManyCrud`、`useOpenX2ManyRecord` 全文
- `addons/web/static/src/views/fields/x2many/x2many_field.js`：组件如何把 `activeActions` 分发给渲染器
- `addons/web/static/src/views/fields/field.js` L200-260：`Field.parseFieldNode` 的 options 解析与 `extractProps`
- `odoo/addons/base/models/ir_ui_view.py` L1039-1098：`_postprocess_access_rights` 的服务端属性注入
- [View architectures](https://www.odoo.com/documentation/16.0/developer/reference/user_interface/view_architectures.html)：field 节点的 `options` 属性官方定义
