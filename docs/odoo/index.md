---
title: Odoo
sidebar_position: 1
sidebar_label: Odoo
description: Odoo 是一套开源企业管理应用。这里按服务端、视图、字段和 Web 客户端整理开发笔记。
keywords:
  - docs
  - odoo
tags: [odoo]
---

# Odoo

Odoo 是一套开源的企业管理应用，把客户关系、销售、网站与电商、会计、库存、制造、采购、项目和人力资源放在同一个系统里。需要哪一块，就安装哪一个应用；业务变了，再继续往上加。数据存在 PostgreSQL 里，没有专有格式，源代码可以自己持有，也能选择官方托管或本地部署。

官方提供两个版本，核心是同一套：

- **社区版**：开源，可自行部署。覆盖 CRM、销售、网站、电商、采购、库存，以及发票、费用这类基础财务流程。
- **企业版**：在社区版之上增加完整会计、移动端、官方托管、升级和更多业务应用。两个版本可以互相转换。

Odoo 自己维护一批核心应用，社区再贡献大量扩展模块，从一个人的公司到很大的集团都在用。

以上介绍依据 [Odoo 中文官网](https://www.odoo.com/zh_CN)、[关于我们](https://www.odoo.com/zh_CN/page/about-us) 和 [版本对比](https://www.odoo.com/zh_CN/page/editions)。

下面是这份开发笔记的入口。篇目以 Odoo 16 为主；文件预览写到 17 和 18，版本迁移写的是 18 到 20。同一主题通常先是可以照着改的用法，再是把原生实现拆开的源码。完整目录在左侧。

## 先看这几篇

如果是第一次进来，按这个顺序就够用：

1. [权限体系](./dev_notes/models/model_access.md)：先分清组、访问权和记录规则。
2. [Constraints](./dev_notes/models/constraints.md)：模型上怎么挡住不合法的数据。
3. [Kanban](./dev_notes/views/kanban_view.md) 和 [Search](./dev_notes/views/search_view.md)：XML 视图的两种常见写法。
4. [Field 开发指南](./dev_notes/front-end/fields/field_component_dev_guide.md)：从这里进入字段组件。
5. [Owl Component](./dev_notes/source_code_analysis/components/component.md)：Web 客户端的组件从这里看起。

## 部署与配置

安装之后的环境配置，不涉及业务模块怎么写。

- [配置文件](./install/01-config_description.md)
- [发件箱](./install/02-mail_outbox.md)
- [社区版启用会计](./install/03-enable_accounting.md)

## 服务端

模型、权限、邮件、自动化和对外接口。

- [权限体系](./dev_notes/models/model_access.md)、[登录认证](./dev_notes/check_credentials.md)
- [Constraints](./dev_notes/models/constraints.md)、[onchange 上下文](./dev_notes/models/onchange_set_context.md)、[Many2one Domain](./dev_notes/models/many2one_domain_string_resolution.md)、[创建数据库视图](./dev_notes/models/create_database_view.md)
- [ORM flush](./dev_notes/source_code_analysis/common/Odoo16_orm_flush.md)
- [Email Template](./dev_notes/models/model_email_template.md)、[QWeb 构造邮件](./dev_notes/experiences/qweb_build_email_v16.md)、[ir.actions.report(docx)](./dev_notes/custom_module/ir_actions_report_docx.mdx)
- [base_automation](./dev_notes/source_code_analysis/common/Odoo16_base_automation_analysis.md)、[模型钩子](./dev_notes/source_code_analysis/common/Odoo16_register_hook_and_patch_method-analysis.md)
- [xmlrpc](./dev_notes/xml_rpc.md)

## 视图

XML 里怎么声明视图，Web 客户端里表单和列表怎么改，以及对应的源码。

- [Kanban](./dev_notes/views/kanban_view.md)、[Search](./dev_notes/views/search_view.md)、[view/xml的限制](./dev_notes/views/view_and_xml_restrictions.md)、[创建新视图](./dev_notes/views/create_a_new_view_v17.md)
- [Form View的一些玩法](./dev_notes/front-end/views/form_view_usage.mdx)、[离开页面不自动保存](./dev_notes/front-end/views/form_view_do_not_auto_save.md)、[按字段值锁表单](./dev_notes/front-end/views/form_view_record_readonly_domain_thinking_v16.md)
- [ListView扩展](./dev_notes/front-end/views/list_view_extension.mdx)、[列显示与顺序](./dev_notes/front-end/views/list_renderer_columns_sortable.md)、[勾选同组记录](./dev_notes/front-end/views/listview_select_same_group_records.md)
- [FormController](./dev_notes/source_code_analysis/views/form_controller_analysis.md)、[FormRenderer](./dev_notes/source_code_analysis/views/form_renderer_analysis.md)、[ListRenderer](./dev_notes/source_code_analysis/views/list_renderer_analysis.md)、[绑定 Actions](./dev_notes/source_code_analysis/views/views_binding_actions.mdx)

## 字段

每种字段一篇扩展笔记，源码解析在同一组的后面。

从 [Field 开发指南](./dev_notes/front-end/fields/field_component_dev_guide.md) 进入。扩展笔记包括 [Char](./dev_notes/front-end/fields/char_field_extension.md)、[Integer](./dev_notes/front-end/fields/integer_field_extend.md)、[Float](./dev_notes/front-end/fields/float_field_extend.md)、[Boolean](./dev_notes/front-end/fields/boolean_field_extension.md)、[Selection](./dev_notes/front-end/fields/selection_field_extension.md)、[Binary](./dev_notes/front-end/fields/binary_field_extension.md)、[Many2many](./dev_notes/front-end/fields/many2many_field_extension.md)、[Many2manyBinary](./dev_notes/front-end/fields/m2m_binary_field_extension.md)、[X2Many](./dev_notes/front-end/fields/x2many_field_extend.mdx)。

源码从 [SelectionField](./dev_notes/source_code_analysis/fields/selection_field_analysis.mdx)、[BinaryField](./dev_notes/source_code_analysis/fields/binary_field_analysis.mdx)、[X2ManyField](./dev_notes/source_code_analysis/fields/x2many_field_analysis.md) 看起。[x2many 增删改权限](./dev_notes/source_code_analysis/fields/x2many_options.md) 专门讲字段 `options` 与子视图属性如何合成 `activeActions`。[preloadedData](./dev_notes/source_code_analysis/fields/preloadedData.md) 讲字段预加载。

## OWL 与 Web 客户端

组件、对话框、托盘、Service，以及前端调用模型的方式。

- [Owl Component](./dev_notes/source_code_analysis/components/component.md)、[Slots](./dev_notes/front-end/some_owl_usages.md)、[Patch](./dev_notes/front-end/owl_patch.md)、[自定义页面](./dev_notes/front-end/owl_custom_page_simple.md)
- [新建 Dialog](./dev_notes/front-end/owl_create_dialog.md)、[带输入的确认框](./dev_notes/front-end/owl_confirmation_dialog_with_input.md)、[Dropdown](./dev_notes/owl_dropdown.md)
- [Breadcrumb](./dev_notes/source_code_analysis/components/breadcrumb_analyze.mdx)、[导航栏回退](./dev_notes/custom_module/web_breadcrumb_back.mdx)、[系统托盘](./dev_notes/simplest_systray.md)
- [Odoo原生Services](./dev_notes/front-end/service/odoo_services.md)、[orm.call / silent.call](./dev_notes/source_code_analysis/common/Odoo16_orm_call_and_silent.md)、[OWL Registry](./dev_notes/source_code_analysis/common/Odoo16_owl_registry_analysis_1.md)

## 集成、翻译与升级

- [Leaflet](./dev_notes/third_party_integration/leaflet.md)、[SortableJS](./dev_notes/third_party_integration/sortableJS.md)、[SortableJS 接入](./dev_notes/third_party_integration/sortableJS_odoo.md)
- [翻译](./dev_notes/translate.md)、[性能优化](./dev_notes/common/performance_optimization.md)、[Locust 压力测试](./dev_notes/common/odoo_locust_stress_test.md)
- [18 到 20 迁移](./dev_notes/migration/odoo18_to_odoo20_dev_migration.md)
- [代码速查表](./dev_notes/code_quick_reference_table.mdx)、[Web 导出清单](./dev_notes/source_code_analysis/common/addons_web_file_list.md)

侧边栏末尾还有 Python 片段和 Git 备忘，写模块时可以顺手查。
