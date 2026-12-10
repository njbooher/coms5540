import Plugin from '@jbrowse/core/Plugin'
import InternetAccountType from '@jbrowse/core/pluggableElementTypes/InternetAccountType'

import {
  configSchema as SolidTokenConfigSchema,
  modelFactory as SolidTokenInternetAccountModelFactory,
} from './SolidTokenModel'
import { version } from './version'

import type PluginManager from '@jbrowse/core/PluginManager'

export default class SolidAuthPlugin extends Plugin {
  name = 'SolidAuthPlugin'
  version = version

  // install() registers types (views, tracks, adapters, renderers) before any session exists.
  install(pluginManager: PluginManager) {

    console.log('installing plugin')

    pluginManager.addInternetAccountType(() => new InternetAccountType({
        name: 'SolidTokenInternetAccount',
        configSchema: SolidTokenConfigSchema,
        stateModel: SolidTokenInternetAccountModelFactory(SolidTokenConfigSchema)
      }
      )
    )
  }

}
