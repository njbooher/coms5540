import { ConfigurationSchema } from '@jbrowse/core/configuration'
import { BaseInternetAccountConfig } from '@jbrowse/core/pluggableElementTypes/models'

import type { Instance } from '@jbrowse/mobx-state-tree'

/**
 * #config SolidOAuthInternetAccount
 */
function x() {} // eslint-disable-line @typescript-eslint/no-unused-vars

const SolidOAuthConfigSchema = ConfigurationSchema(
  'SolidOAuthInternetAccount',
  {
    /**
     * #slot
     */
    tokenType: {
      description: 'a custom name for a token to include in the header',
      type: 'string',
      defaultValue: 'Bearer',
    },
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

export type SolidOAuthInternetAccountConfigModel = typeof SolidOAuthConfigSchema
export type SolidOAuthInternetAccountConfig =
  Instance<SolidOAuthInternetAccountConfigModel>
export default SolidOAuthConfigSchema
