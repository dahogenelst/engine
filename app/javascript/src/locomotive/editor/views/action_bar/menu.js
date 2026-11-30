import React, { Component } from 'react';
import classnames from 'classnames';
import i18n from '../../i18n';

// Components
import SectionIcon from '../../components/icons/sections';
import SettingsIcon from '../../components/icons/settings';
import BarChartIcon from '../../components/icons/bar_chart';

// FIXME: Unfortunately, we can't use CSS in that case.
const Style = {
  navTabColor:        '#a6a6a6',
  navTabActiveColor:  '#595959'
}

const linkClassname = (tab, selectedTab) => {
  return classnames('nav-link', tab === selectedTab ? 'active' : false);
}

const Menu = ({ selectedTab, onSelectTab }) => (
  <div className="editor-menu">
    <ul className="nav nav-tabs" role="tablist">
      <li className="nav-item nav-tab">
        <a className={linkClassname('sections', selectedTab)} onClick={() => onSelectTab('sections')}>
          <SectionIcon color={Style.navTabActiveColor} />
          {i18n.t('views.action_bar.menu.content')}
        </a>
      </li>
      <li className="nav-item nav-tab">
        <a className={linkClassname('settings', selectedTab)} onClick={() => onSelectTab('settings')}>
          <SettingsIcon color={Style.navTabColor} />
          {i18n.t('views.action_bar.menu.settings')}
        </a>
      </li>
      <li className="nav-item nav-tab">
        <a className={linkClassname('seo', selectedTab)} onClick={() => onSelectTab('seo')}>
          <BarChartIcon color={Style.navTabColor} />
          {i18n.t('views.action_bar.menu.seo')}
        </a>
      </li>
    </ul>
  </div>
)

export default Menu;
