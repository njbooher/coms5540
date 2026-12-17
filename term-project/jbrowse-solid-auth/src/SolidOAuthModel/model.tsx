import { ConfigurationReference, getConf } from '@jbrowse/core/configuration'
import { InternetAccount } from '@jbrowse/core/pluggableElementTypes/models'
import { types } from '@jbrowse/mobx-state-tree'

import {
  generateChallenge,
  processError,
  processTokenResponse,
  toBase64Url,
  getResponseError
} from './util'

import type { SolidOAuthInternetAccountConfigModel } from './configSchema.ts'
import type { UriLocation } from '@jbrowse/core/util'
import type { Instance } from '@jbrowse/mobx-state-tree'

interface SolidOAuthTokenRequestData {
  client_id: string
  redirect_uri: string
  response_type: 'code'
  scope: 'openid offline_access webid'
  code_challenge?: string
  code_challenge_method?: string
  token_access_type?: string
  prompt?: string
}

interface SolidOAuthRegistrationData {
  authorization_endpoint: string | ''
  registration_endpoint: string | ''
  token_endpoint: string | ''
}

interface SolidOAuthClientData {
  client_id: string | ''
  client_secret: string | ''
}

/**
 * #stateModel SolidOAuthInternetAccount
 */
const stateModelFactory = (configSchema: SolidOAuthInternetAccountConfigModel) => {
  return InternetAccount.named('SolidOAuthInternetAccount')
    .props({
      /**
       * #property
       */
      type: types.literal('SolidOAuthInternetAccount'),
      /**
       * #property
       */
      configuration: ConfigurationReference(configSchema),
    })
    .views((self) => {
      let codeVerifier: string | undefined = undefined
      return {
        /**
         * #getter
         */
        get codeVerifierPKCE() {
          if (!codeVerifier) {
            const array = new Uint8Array(32)
            globalThis.crypto.getRandomValues(array)
            codeVerifier = toBase64Url(array)
          }
          return codeVerifier
        },
        /**
         * #getter
         */
        get issuerUrl(): string {
          return getConf(self, 'issuerUrl')
        },
        /**
         * #getter
         */
        get redirectUri(): string {
          return window.location.origin + window.location.pathname
        },
        /**
         * #getter
         */
        get refreshTokenKey() {
          return `${self.internetAccountId}-refreshToken`
        },
      }
    })

    .actions((self) => {
      let listener: (event: MessageEvent) => undefined
      let exchangedTokenPromise: Promise<string> | undefined = undefined
      const superGetFetcher = self.getFetcher
      let oauthOpenidConfig : SolidOAuthRegistrationData = { authorization_endpoint: '', registration_endpoint: '', token_endpoint: '' }
      let oauthClientInfo : SolidOAuthClientData = { client_id: '', client_secret: '' }

      return {
        /**
         * #action
         */
        storeRefreshToken(refreshToken: string) {
          localStorage.setItem(self.refreshTokenKey, refreshToken)
        },
        /**
         * #action
         */
        removeRefreshToken() {
          localStorage.removeItem(self.refreshTokenKey)
        },
        /**
         * #method
         */
        retrieveRefreshToken() {
          return localStorage.getItem(self.refreshTokenKey)
        },
        /**
         * #action
         */
        async initOIDC() {

          if (oauthOpenidConfig.token_endpoint) {
            // Don't fetch config if we already have it
            return
          }

          const configResponse = await fetch(self.issuerUrl + ".well-known/openid-configuration")

          if (!configResponse.ok) {
            throw new Error(
              await getResponseError({
                response: configResponse,
                reason: 'Failed to obtain Solid OpenID config',
              }),
            )
          }

          oauthOpenidConfig = await configResponse.json()

          // oauthData.authorization_endpoint = data.authorization_endpoint
          // oauthData.registration_endpoint = data.registration_endpoint
          // oauthData.token_endpoint = data.token_endpoint

          if (oauthClientInfo.client_id) {
            // Don't re-register if we already have client info
            return
          }

          const registrationData = { 
            "client_name": "JBrowse 2",
            "application_type": "web", 
            "redirect_uris": [self.redirectUri], 
            "subject_type": "public",
            "token_endpoint_auth_method": "client_secret_basic",
            "id_token_signed_response_alg": "ES256",
            "grant_types": ["authorization_code", "refresh_token"]
          }

          const registrationResponse = await fetch(oauthOpenidConfig.registration_endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(registrationData),
          })

          if (!registrationResponse.ok) {
            throw new Error(
              await getResponseError({
                response: registrationResponse,
                reason: 'Failed to register Solid OpenID client',
              }),
            )
          }

          oauthClientInfo = await registrationResponse.json()

        },
        /**
         * #action
         */
        async exchangeAuthorizationForAccessToken(
          token: string,
          redirectUri: string,
        ) {
          const params = new URLSearchParams(
            Object.entries({
              code: token,
              grant_type: 'authorization_code',
              client_id: oauthClientInfo.client_id,
              redirect_uri: redirectUri,
              code_verifier: self.codeVerifierPKCE,
            }),
          )

          let encoder = new TextEncoder()
          const response = await fetch(oauthOpenidConfig.token_endpoint, {
            method: 'POST',
            headers: { 
              'Authorization': 'Basic ' + toBase64Url(encoder.encode(oauthClientInfo.client_id + ':' + oauthClientInfo.client_secret)),
              'Content-Type': 'application/x-www-form-urlencoded' 
            },
            body: params.toString(),
          })

          if (!response.ok) {
            throw new Error(
              await getResponseError({
                response,
                reason: 'Failed to obtain token',
              }),
            )
          }

          const data = await response.json()
          return processTokenResponse(data, token => {
            this.storeRefreshToken(token)
          })
        },
        /**
         * #action
         */
        async exchangeRefreshForAccessToken(refreshToken: string) {
          let encoder = new TextEncoder()
          const response = await fetch(oauthOpenidConfig.token_endpoint, {
            method: 'POST',
            headers: { 
              'Authorization': 'Basic ' + toBase64Url(encoder.encode(oauthClientInfo.client_id + ':' + oauthClientInfo.client_secret)),
              'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: new URLSearchParams(
              Object.entries({
                grant_type: 'refresh_token',
                refresh_token: refreshToken,
                client_id: oauthClientInfo.client_id,
              }),
            ).toString(),
          })

          if (!response.ok) {
            self.removeToken()
            const text = await response.text()
            throw new Error(
              await getResponseError({
                response,
                statusText: processError(text, () => {
                  this.removeRefreshToken()
                }),
              }),
            )
          }
          const data = await response.json()
          return processTokenResponse(data, token => {
            this.storeRefreshToken(token)
          })
        },

      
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
            this.finishSolidOAuthWindow(event, resolve, reject)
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
        async finishSolidOAuthWindow(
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
          const redirectUriWithInfo = event.data.redirectUri
          this.deleteMessageChannel()

          const fixedQueryString = redirectUriWithInfo.replace('#', '?')
          const redirectUrl = new URL(fixedQueryString)
          const queryStringSearch = redirectUrl.search
          const urlParams = new URLSearchParams(queryStringSearch)

          if (redirectUriWithInfo.includes('access_denied')) {
            reject(new Error('SolidOAuth flow was cancelled'))
            return
          }
          if (redirectUriWithInfo.includes('error')) {
            reject(new Error(`SolidOAuth flow error: ${queryStringSearch}`))
            return
          }

          const code = urlParams.get('code')
          if (!code) {
            reject(new Error('Error with authorization endpoint'))
            return
          }
          try {
            const token = await self.exchangeAuthorizationForAccessToken(
              code,
              redirectUrl.origin + redirectUrl.pathname,
            )
            self.storeToken(token)
            resolve(token)
            return
          } catch (e) {
            if (e instanceof Error) {
              reject(e)
            } else {
              reject(new Error(String(e)))
            }
            return
          }
          
        },
        /**
         * #action
         * opens external SolidOAuth flow in popup
         */
        async useEndpointForAuthorization(
          resolve: (token: string) => void,
          reject: (error: Error) => void,
        ) {

          const data: SolidOAuthTokenRequestData = {
            client_id: oauthClientInfo.client_id,
            redirect_uri: self.redirectUri,
            response_type: 'code',
            token_access_type: 'offline',
            scope: 'openid offline_access webid',
            prompt: 'consent'
          }

          data.code_challenge = await generateChallenge(self.codeVerifierPKCE)
          data.code_challenge_method = 'S256'

          const params = new URLSearchParams(Object.entries(data))

          const url = new URL(oauthOpenidConfig.authorization_endpoint)
          url.search = params.toString()

          const eventName = `JBrowseAuthWindow-${self.internetAccountId}`

          window.open(url, eventName, 'width=500,height=600,left=0,top=0')
        },
        /**
         * #action
         */
        async getTokenFromUser(
          resolve: (token: string) => void,
          reject: (error: Error) => void,
        ) {
          
          await self.initOIDC()

          const refreshToken = self.retrieveRefreshToken()
          let doUserFlow = true

          // if there is a refresh token, then try it out, and only if that
          // refresh token succeeds, set doUserFlow to false
          if (refreshToken) {
            try {
              const token =
                await self.exchangeRefreshForAccessToken(refreshToken)
              resolve(token)
              doUserFlow = false
            } catch (e) {
              console.error(e)
              self.removeRefreshToken()
            }
          }
          if (doUserFlow) {
            this.addMessageChannel(resolve, reject)
            // may want to improve handling
            // eslint-disable-next-line @typescript-eslint/no-floating-promises
            this.useEndpointForAuthorization(resolve, reject)
          }
        },
        /**
         * #action
         */
        async validateToken(token: string, location: UriLocation) {
          const newInit = self.addAuthHeaderToInit({ method: 'HEAD' }, token)
          const response = await fetch(location.uri, newInit)
          if (!response.ok) {
            self.removeToken()
            await self.initOIDC()
            const refreshToken = self.retrieveRefreshToken()
            if (refreshToken) {
              try {
                if (!exchangedTokenPromise) {
                  exchangedTokenPromise =
                    self.exchangeRefreshForAccessToken(refreshToken)
                }
                const newToken = await exchangedTokenPromise
                exchangedTokenPromise = undefined
                return newToken
              } catch (err) {
                console.error('Token could not be refreshed', err)
                // let original error be thrown
              }
            }

            throw new Error(
              await getResponseError({
                response,
                reason: 'Error validating token',
              }),
            )
          }
          return token
        },
        /**
         * #action
         * Get a fetch method that will add any needed authentication headers
         * to the request before sending it. If location is provided, it will
         * be checked to see if it includes a token in it's pre-auth
         * information.
         *
         * @param loc - UriLocation of the resource
         * @returns A function that can be used to fetch
         */
        getFetcher(loc?: UriLocation) {
          const fetcher = superGetFetcher(loc)
          return async (input: RequestInfo, init?: RequestInit) => {
            if (loc) {
              await self.validateToken(await self.getToken(loc), loc)
              // if (!loc.internetAccountPreAuthorization) {
              //   debugger;
              //   loc.internetAccountPreAuthorization = await self.getPreAuthorizationInformation(loc)
              // }
            }
            return fetcher(input, init)
          }
        },
      }
    })
}

export default stateModelFactory
export type SolidOAuthStateModel = ReturnType<typeof stateModelFactory>
export type SolidOAuthModel = Instance<SolidOAuthStateModel>
