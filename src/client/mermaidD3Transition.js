// d3 的 package.json 把 sideEffects 标成 false。
// Webpack 因此会丢掉 d3-transition，Mermaid 悬停节点时 selection.transition 不存在。
import 'd3-transition';
