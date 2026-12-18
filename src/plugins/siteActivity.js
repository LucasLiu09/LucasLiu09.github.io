import loadSiteActivity from '../utils/siteActivity.js';

/**
 * 首页底部「最近更新」的数据依赖博客和文档的更新时间，需要在构建时计算。
 * loadContent 在构建开始时读一遍，contentLoaded 里 setGlobalData 存进 globalData，
 * 页面用 usePluginData('site-activity') 取。
 */
export default function siteActivityPlugin() {
  return {
    name: 'site-activity',

    async loadContent() {
      return loadSiteActivity();
    },

    async contentLoaded({content, actions}) {
      actions.setGlobalData(content);
    },
  };
}
