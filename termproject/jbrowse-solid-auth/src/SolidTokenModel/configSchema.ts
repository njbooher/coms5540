import { ConfigurationSchema } from '@jbrowse/core/configuration'
import { BaseInternetAccountConfig } from '@jbrowse/core/pluggableElementTypes/models'

import type { Instance } from '@jbrowse/mobx-state-tree'

/**
 * #config SolidTokenInternetAccount
 */
function x() {} // eslint-disable-line @typescript-eslint/no-unused-vars

const SolidTokenConfigSchema = ConfigurationSchema(
  'SolidTokenInternetAccount',
  {
    /**
     * #slot
     */
    issuerUrl: {
      description: 'Solid server providing OIDC',
      type: 'string',
      defaultValue: '',
    },
  },
  {
    /**
     * #baseConfiguration
     */
    baseConfiguration: BaseInternetAccountConfig,
    explicitlyTyped: true,
  },
)

export type SolidTokenInternetAccountConfigModel = typeof SolidTokenConfigSchema

export type SolidTokenInternetAccountConfig =
  Instance<SolidTokenInternetAccountConfigModel>
export default SolidTokenConfigSchema
