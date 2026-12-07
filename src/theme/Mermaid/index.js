import React, {useEffect, useMemo, useRef} from 'react';
import ErrorBoundary from '@docusaurus/ErrorBoundary';
import {useColorMode} from '@docusaurus/theme-common';
import {ErrorBoundaryErrorMessageFallback} from '@docusaurus/theme-common';
import {
  MermaidContainerClassName,
  useMermaidConfig,
  useMermaidRenderResult,
} from '@docusaurus/theme-mermaid/client';

import styles from './styles.module.css';

const fontFamily = 'Segoe UI, PingFang SC, Microsoft YaHei, sans-serif';

// themeConfig.mermaid.options 浅色和暗色共用。
// 朱砂配色要随主题换，所以在这里按当前模式补上 themeVariables。
const lightVariables = {
  darkMode: false,
  background: 'transparent',
  fontFamily,
  primaryColor: '#fffcf8',
  primaryTextColor: '#1c1917',
  primaryBorderColor: '#9a3f22',
  secondaryColor: '#f3e6dc',
  secondaryTextColor: '#1c1917',
  secondaryBorderColor: '#9a3f22',
  tertiaryColor: '#efe6d8',
  tertiaryTextColor: '#1c1917',
  tertiaryBorderColor: '#c45c2e',
  lineColor: '#6e5648',
  textColor: '#1c1917',
  mainBkg: '#fffcf8',
  nodeBorder: '#9a3f22',
  clusterBkg: '#f7f3ec',
  clusterBorder: '#9a3f22',
  titleColor: '#1c1917',
  edgeLabelBackground: '#f7f3ec',
  nodeTextColor: '#1c1917',
  actorBkg: '#fffcf8',
  actorBorder: '#9a3f22',
  actorTextColor: '#1c1917',
  actorLineColor: '#6e5648',
  signalColor: '#6e5648',
  signalTextColor: '#1c1917',
  labelBoxBkgColor: '#fffcf8',
  labelBoxBorderColor: '#9a3f22',
  labelTextColor: '#1c1917',
  loopTextColor: '#1c1917',
  noteBkgColor: '#f6e7d4',
  noteTextColor: '#1c1917',
  noteBorderColor: '#c45c2e',
  activationBkgColor: '#f3e6dc',
  activationBorderColor: '#9a3f22',
  sequenceNumberColor: '#fffcf8',
};

const darkVariables = {
  darkMode: true,
  background: 'transparent',
  fontFamily,
  primaryColor: '#2c2622',
  primaryTextColor: '#f3efe6',
  primaryBorderColor: '#e7a08a',
  secondaryColor: '#3a302b',
  secondaryTextColor: '#f3efe6',
  secondaryBorderColor: '#e7a08a',
  tertiaryColor: '#241c18',
  tertiaryTextColor: '#f3efe6',
  tertiaryBorderColor: '#c4a090',
  lineColor: '#c4a090',
  textColor: '#f3efe6',
  mainBkg: '#2c2622',
  nodeBorder: '#e7a08a',
  clusterBkg: '#241c18',
  clusterBorder: '#e7a08a',
  titleColor: '#f3efe6',
  edgeLabelBackground: '#1c1917',
  nodeTextColor: '#f3efe6',
  actorBkg: '#2c2622',
  actorBorder: '#e7a08a',
  actorTextColor: '#f3efe6',
  actorLineColor: '#c4a090',
  signalColor: '#e7a08a',
  signalTextColor: '#f3efe6',
  labelBoxBkgColor: '#2c2622',
  labelBoxBorderColor: '#e7a08a',
  labelTextColor: '#f3efe6',
  loopTextColor: '#f3efe6',
  noteBkgColor: '#3a2e28',
  noteTextColor: '#f3efe6',
  noteBorderColor: '#e7a08a',
  activationBkgColor: '#3a302b',
  activationBorderColor: '#e7a08a',
  sequenceNumberColor: '#1c1917',
};

function MermaidRenderResult({renderResult}) {
  const ref = useRef(null);

  useEffect(() => {
    const div = ref.current;
    renderResult.bindFunctions?.(div);
  }, [renderResult]);

  return (
    <div
      ref={ref}
      className={`${MermaidContainerClassName} ${styles.container}`}
      dangerouslySetInnerHTML={{__html: renderResult.svg}}
    />
  );
}

function MermaidRenderer({value}) {
  const {colorMode} = useColorMode();
  const siteConfig = useMermaidConfig();
  const config = useMemo(
    () => ({
      ...siteConfig,
      theme: 'base',
      themeVariables: colorMode === 'dark' ? darkVariables : lightVariables,
    }),
    [siteConfig, colorMode],
  );
  const renderResult = useMermaidRenderResult({text: value, config});
  if (renderResult === null) {
    return null;
  }
  return <MermaidRenderResult renderResult={renderResult} />;
}

export default function Mermaid(props) {
  return (
    <ErrorBoundary
      fallback={(params) => <ErrorBoundaryErrorMessageFallback {...params} />}>
      <MermaidRenderer {...props} />
    </ErrorBoundary>
  );
}
