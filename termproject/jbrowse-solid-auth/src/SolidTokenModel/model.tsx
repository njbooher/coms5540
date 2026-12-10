import { ConfigurationReference, getConf } from '@jbrowse/core/configuration'
import { InternetAccount } from '@jbrowse/core/pluggableElementTypes/models'
import { getRoot, types } from '@jbrowse/mobx-state-tree'
import {  getDefaultSession } from '@inrupt/solid-client-authn-browser'

import type { SolidTokenInternetAccountConfigModel } from './configSchema.ts'
import type { UriLocation } from '@jbrowse/core/util/types'
import type { Instance } from '@jbrowse/mobx-state-tree'

const stateModelFactory = (
  configSchema: SolidTokenInternetAccountConfigModel,
) => {
  
  return InternetAccount.named('SolidTokenInternetAccount')
    .props({
      type: types.literal('SolidTokenInternetAccount'),
      configuration: ConfigurationReference(configSchema),
    })
    .views(self => ({
       /**
       * #getter
       */
      get issuerUrl(): string {
        return getConf(self, 'issuerUrl')
      },
    }))
    .actions(self => {
      let listener: (event: MessageEvent) => undefined
      let session = getDefaultSession()
      return {
        /**
         * #action
         * used to listen to child window for auth code/token
         */
        addMessageChannel(
          resolve: (token: string) => void,
          reject: (error: Error) => void,
        ) {
          listener = event => {
            // this should probably get better handling, but ignored for now
            // eslint-disable-next-line @typescript-eslint/no-floating-promises
            this.finishOAuthWindow(event, resolve, reject)
          }
          window.addEventListener('message', listener)
        },
        /**
         * #action
         */
        deleteMessageChannel() {
          window.removeEventListener('message', listener)
        },
        /**
         * #action
         */
        async finishOAuthWindow(
          event: MessageEvent,
          resolve: (token: string) => void,
          reject: (error: Error) => void,
        ) {
          if (
            event.data.name !== `JBrowseAuthWindow-${self.internetAccountId}`
          ) {
            this.deleteMessageChannel()
            return
          }
          const sessionInfo = await session.handleIncomingRedirect({ url: event.data.redirectUri, restorePreviousSession: true });

          if (sessionInfo && sessionInfo.isLoggedIn) {
            resolve("asdf")
          } else {
            reject(new Error('Error with token endpoint'))
          }

          this.deleteMessageChannel()
        },
        /**
         * #action
         * opens external OAuth flow, popup for web and new browser window for
         * desktop
         */
        async useEndpointForAuthorization(
          resolve: (token: string) => void,
          reject: (error: Error) => void,
        ) {
          const redirectUri = window.location.origin + window.location.pathname

          const eventName = `JBrowseAuthWindow-${self.internetAccountId}`

          session.login({
              oidcIssuer: self.issuerUrl,
              redirectUrl: redirectUri,
              clientName: "JBrowse 2",
              handleRedirect: function(redirectUrl) { window.open(redirectUrl, eventName, 'width=500,height=600,left=0,top=0') }
          });

        },
        /**
         * #action
         * Must be implemented by a model extending or composing this one. Pass the
         * user's token to `resolve`.
         * @param resolve - Pass the token to this function
         * @param reject - If there is an error getting the token, call this function
         */
        getTokenFromUser(
          resolve: (token: string) => void,
          reject: (error: Error) => void,
        ): void {
          this.addMessageChannel(resolve, reject)
          // may want to improve handling
          // eslint-disable-next-line @typescript-eslint/no-floating-promises
          this.useEndpointForAuthorization(resolve, reject)
          //throw new Error('getTokenFromUser must be implemented by extending model')
        },


        /**
         * #action
         * This can be used by an internetAccount to validate a token works before
         * it is used. This is run when preAuthorizationInformation is requested,
         * so it can be used to check that a token is valid before sending it to a
         * worker thread. It expects the token to be returned so that this action
         * can also be used to generate a new token (e.g. by using a refresh token)
         * if the original one was invalid. Should throw an error if a token is
         * invalid.
         *
         * @param token - Auth token
         * @param loc - UriLocation of the resource
         * @returns - Valid auth token
         */
        async validateToken(token: string, _loc: UriLocation) {
          if (session.info.isLoggedIn) {
            return token
          } else {
            return await new Promise((resolve, reject) => {
              self.getTokenFromUser(
                token => {
                  self.storeToken(token)
                  resolve(token)
                },
                error => {
                  self.removeToken()
                  reject(error)
                },
              )
            })
          }
        },
        /**
         * #action
         * Get a fetch method that will add any needed authentication headers to
         * the request before sending it. If location is provided, it will be
         * checked to see if it includes a token in it pre-auth information.
         *
         * @param loc - UriLocation of the resource
         * @returns A function that can be used to fetch
         */
        getFetcher(loc?: UriLocation) {
          return async (input: RequestInfo, init?: RequestInit) => {
            if (loc) {
              await self.validateToken(await self.getToken(loc), loc)
            }
            return session.fetch(input, init)
          }
        },
      }
    })

}

export default stateModelFactory
export type SolidTokenStateModel = ReturnType<typeof stateModelFactory>
export type SolidTokenModel = Instance<SolidTokenStateModel>
