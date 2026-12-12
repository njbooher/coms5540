(function (global, factory) {
    typeof exports === 'object' && typeof module !== 'undefined' ? factory(exports) :
    typeof define === 'function' && define.amd ? define(['exports'], factory) :
    (global = typeof globalThis !== 'undefined' ? globalThis : global || self, factory(global.JBrowsePluginTemplate = {}));
})(this, (function (exports) { 'use strict';

    class PluggableElementBase {
        name;
        maybeDisplayName;
        constructor(args) {
            this.name = args?.name || 'UNKNOWN';
            this.maybeDisplayName = args?.displayName;
        }
        get displayName() {
            return this.maybeDisplayName || this.name;
        }
    }

    class InternetAccountType extends PluggableElementBase {
        stateModel;
        configSchema;
        constructor(stuff) {
            super(stuff);
            this.stateModel = stuff.stateModel;
            this.configSchema = stuff.configSchema;
        }
    }

    const SolidOAuthConfigSchema = JBrowseExports["@jbrowse/core/configuration"].ConfigurationSchema('SolidOAuthInternetAccount', {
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
    }, {
        /**
         * #baseConfiguration
         */
        baseConfiguration: JBrowseExports["@jbrowse/core/pluggableElementTypes/models"].BaseInternetAccountConfig,
        explicitlyTyped: true,
    });

    async function generateChallenge(val) {
        return JBrowseExports["@jbrowse/core/util"].sha256Base64Url(val);
    }
    // if response is JSON, checks if it needs to remove tokens in error, or just plain throw
    function processError(text, invalidErrorCb) {
        var _a;
        try {
            const obj = JSON.parse(text);
            if (obj.error === 'invalid_grant') {
                invalidErrorCb();
            }
            return (_a = obj === null || obj === void 0 ? void 0 : obj.error_description) !== null && _a !== void 0 ? _a : text;
        }
        catch (e) {
            /* response text is not json, just use original text as error */
        }
        return text;
    }
    function processTokenResponse(data, storeRefreshTokenCb) {
        if (data.refresh_token) {
            storeRefreshTokenCb(data.refresh_token);
        }
        return data.access_token;
    }
    var _global_JBrowseExports___jbrowse_core_util___toBase64Url = JBrowseExports["@jbrowse/core/util"].toBase64Url;
    async function getResponseError({ response, reason, statusText, }) {
        return [
            `HTTP ${response.status}`,
            reason,
            statusText !== null && statusText !== void 0 ? statusText : (await getError(response)),
        ]
            .filter(f => !!f)
            .join(' - ');
    }
    async function getError(response) {
        try {
            return await response.text();
        }
        catch (e) {
            return response.statusText;
        }
    }

    /**
     * #stateModel SolidOAuthInternetAccount
     */
    const stateModelFactory = (configSchema) => {
        return JBrowseExports["@jbrowse/core/pluggableElementTypes/models"].InternetAccount.named('SolidOAuthInternetAccount')
            .props({
            /**
             * #property
             */
            type: JBrowseExports["mobx-state-tree"].types.literal('SolidOAuthInternetAccount'),
            /**
             * #property
             */
            configuration: JBrowseExports["@jbrowse/core/configuration"].ConfigurationReference(configSchema),
        })
            .views((self) => {
            let codeVerifier = undefined;
            return {
                /**
                 * #getter
                 */
                get codeVerifierPKCE() {
                    if (!codeVerifier) {
                        const array = new Uint8Array(32);
                        globalThis.crypto.getRandomValues(array);
                        codeVerifier = _global_JBrowseExports___jbrowse_core_util___toBase64Url(array);
                    }
                    return codeVerifier;
                },
                /**
                 * #getter
                 */
                get issuerUrl() {
                    return JBrowseExports["@jbrowse/core/configuration"].getConf(self, 'issuerUrl');
                },
                /**
                 * #getter
                 */
                get redirectUri() {
                    return window.location.origin + window.location.pathname;
                },
                /**
                 * #getter
                 */
                get refreshTokenKey() {
                    return `${self.internetAccountId}-refreshToken`;
                },
            };
        })
            .actions((self) => {
            let listener;
            let exchangedTokenPromise = undefined;
            const superGetFetcher = self.getFetcher;
            let oauthOpenidConfig = { authorization_endpoint: '', registration_endpoint: '', token_endpoint: '' };
            let oauthClientInfo = { client_id: '', client_secret: '' };
            return {
                /**
                 * #action
                 */
                storeRefreshToken(refreshToken) {
                    localStorage.setItem(self.refreshTokenKey, refreshToken);
                },
                /**
                 * #action
                 */
                removeRefreshToken() {
                    localStorage.removeItem(self.refreshTokenKey);
                },
                /**
                 * #method
                 */
                retrieveRefreshToken() {
                    return localStorage.getItem(self.refreshTokenKey);
                },
                /**
                 * #action
                 */
                async initOIDC() {
                    if (oauthOpenidConfig.token_endpoint) {
                        // Don't fetch config if we already have it
                        return;
                    }
                    const configResponse = await fetch(self.issuerUrl + ".well-known/openid-configuration");
                    if (!configResponse.ok) {
                        throw new Error(await getResponseError({
                            response: configResponse,
                            reason: 'Failed to obtain Solid OpenID config',
                        }));
                    }
                    oauthOpenidConfig = await configResponse.json();
                    // oauthData.authorization_endpoint = data.authorization_endpoint
                    // oauthData.registration_endpoint = data.registration_endpoint
                    // oauthData.token_endpoint = data.token_endpoint
                    if (oauthClientInfo.client_id) {
                        // Don't re-register if we already have client info
                        return;
                    }
                    const registrationData = {
                        "client_name": "JBrowse 2",
                        "application_type": "web",
                        "redirect_uris": [self.redirectUri],
                        "subject_type": "public",
                        "token_endpoint_auth_method": "client_secret_basic",
                        "id_token_signed_response_alg": "ES256",
                        "grant_types": ["authorization_code", "refresh_token"]
                    };
                    const registrationResponse = await fetch(oauthOpenidConfig.registration_endpoint, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(registrationData),
                    });
                    if (!registrationResponse.ok) {
                        throw new Error(await getResponseError({
                            response: registrationResponse,
                            reason: 'Failed to register Solid OpenID client',
                        }));
                    }
                    oauthClientInfo = await registrationResponse.json();
                },
                /**
                 * #action
                 */
                async exchangeAuthorizationForAccessToken(token, redirectUri) {
                    const params = new URLSearchParams(Object.entries({
                        code: token,
                        grant_type: 'authorization_code',
                        client_id: oauthClientInfo.client_id,
                        redirect_uri: redirectUri,
                        code_verifier: self.codeVerifierPKCE,
                    }));
                    let encoder = new TextEncoder();
                    const response = await fetch(oauthOpenidConfig.token_endpoint, {
                        method: 'POST',
                        headers: {
                            'Authorization': 'Basic ' + _global_JBrowseExports___jbrowse_core_util___toBase64Url(encoder.encode(oauthClientInfo.client_id + ':' + oauthClientInfo.client_secret)),
                            'Content-Type': 'application/x-www-form-urlencoded'
                        },
                        body: params.toString(),
                    });
                    if (!response.ok) {
                        throw new Error(await getResponseError({
                            response,
                            reason: 'Failed to obtain token',
                        }));
                    }
                    const data = await response.json();
                    return processTokenResponse(data, token => {
                        this.storeRefreshToken(token);
                    });
                },
                /**
                 * #action
                 */
                async exchangeRefreshForAccessToken(refreshToken) {
                    let encoder = new TextEncoder();
                    const response = await fetch(oauthOpenidConfig.token_endpoint, {
                        method: 'POST',
                        headers: {
                            'Authorization': 'Basic ' + _global_JBrowseExports___jbrowse_core_util___toBase64Url(encoder.encode(oauthClientInfo.client_id + ':' + oauthClientInfo.client_secret)),
                            'Content-Type': 'application/x-www-form-urlencoded'
                        },
                        body: new URLSearchParams(Object.entries({
                            grant_type: 'refresh_token',
                            refresh_token: refreshToken,
                            client_id: oauthClientInfo.client_id,
                        })).toString(),
                    });
                    if (!response.ok) {
                        self.removeToken();
                        const text = await response.text();
                        throw new Error(await getResponseError({
                            response,
                            statusText: processError(text, () => {
                                this.removeRefreshToken();
                            }),
                        }));
                    }
                    const data = await response.json();
                    return processTokenResponse(data, token => {
                        this.storeRefreshToken(token);
                    });
                },
                /**
                 * #action
                 * used to listen to child window for auth code/token
                 */
                addMessageChannel(resolve, reject) {
                    listener = event => {
                        // this should probably get better handling, but ignored for now
                        // eslint-disable-next-line @typescript-eslint/no-floating-promises
                        this.finishSolidOAuthWindow(event, resolve, reject);
                    };
                    window.addEventListener('message', listener);
                },
                /**
                 * #action
                 */
                deleteMessageChannel() {
                    window.removeEventListener('message', listener);
                },
                /**
                 * #action
                 */
                async finishSolidOAuthWindow(event, resolve, reject) {
                    if (event.data.name !== `JBrowseAuthWindow-${self.internetAccountId}`) {
                        this.deleteMessageChannel();
                        return;
                    }
                    const redirectUriWithInfo = event.data.redirectUri;
                    this.deleteMessageChannel();
                    const fixedQueryString = redirectUriWithInfo.replace('#', '?');
                    const redirectUrl = new URL(fixedQueryString);
                    const queryStringSearch = redirectUrl.search;
                    const urlParams = new URLSearchParams(queryStringSearch);
                    if (redirectUriWithInfo.includes('access_denied')) {
                        reject(new Error('SolidOAuth flow was cancelled'));
                        return;
                    }
                    if (redirectUriWithInfo.includes('error')) {
                        reject(new Error(`SolidOAuth flow error: ${queryStringSearch}`));
                        return;
                    }
                    const code = urlParams.get('code');
                    if (!code) {
                        reject(new Error('Error with authorization endpoint'));
                        return;
                    }
                    try {
                        const token = await self.exchangeAuthorizationForAccessToken(code, redirectUrl.origin + redirectUrl.pathname);
                        self.storeToken(token);
                        resolve(token);
                        return;
                    }
                    catch (e) {
                        if (e instanceof Error) {
                            reject(e);
                        }
                        else {
                            reject(new Error(String(e)));
                        }
                        return;
                    }
                },
                /**
                 * #action
                 * opens external SolidOAuth flow in popup
                 */
                async useEndpointForAuthorization(resolve, reject) {
                    const data = {
                        client_id: oauthClientInfo.client_id,
                        redirect_uri: self.redirectUri,
                        response_type: 'code',
                        token_access_type: 'offline',
                        scope: 'openid offline_access webid',
                        prompt: 'consent'
                    };
                    data.code_challenge = await generateChallenge(self.codeVerifierPKCE);
                    data.code_challenge_method = 'S256';
                    const params = new URLSearchParams(Object.entries(data));
                    const url = new URL(oauthOpenidConfig.authorization_endpoint);
                    url.search = params.toString();
                    const eventName = `JBrowseAuthWindow-${self.internetAccountId}`;
                    window.open(url, eventName, 'width=500,height=600,left=0,top=0');
                },
                /**
                 * #action
                 */
                async getTokenFromUser(resolve, reject) {
                    await self.initOIDC();
                    const refreshToken = self.retrieveRefreshToken();
                    let doUserFlow = true;
                    // if there is a refresh token, then try it out, and only if that
                    // refresh token succeeds, set doUserFlow to false
                    if (refreshToken) {
                        try {
                            const token = await self.exchangeRefreshForAccessToken(refreshToken);
                            resolve(token);
                            doUserFlow = false;
                        }
                        catch (e) {
                            console.error(e);
                            self.removeRefreshToken();
                        }
                    }
                    if (doUserFlow) {
                        this.addMessageChannel(resolve, reject);
                        // may want to improve handling
                        // eslint-disable-next-line @typescript-eslint/no-floating-promises
                        this.useEndpointForAuthorization(resolve, reject);
                    }
                },
                /**
                 * #action
                 */
                async validateToken(token, location) {
                    const newInit = self.addAuthHeaderToInit({ method: 'HEAD' }, token);
                    const response = await fetch(location.uri, newInit);
                    if (!response.ok) {
                        self.removeToken();
                        await self.initOIDC();
                        const refreshToken = self.retrieveRefreshToken();
                        if (refreshToken) {
                            try {
                                if (!exchangedTokenPromise) {
                                    exchangedTokenPromise =
                                        self.exchangeRefreshForAccessToken(refreshToken);
                                }
                                const newToken = await exchangedTokenPromise;
                                exchangedTokenPromise = undefined;
                                return newToken;
                            }
                            catch (err) {
                                console.error('Token could not be refreshed', err);
                                // let original error be thrown
                            }
                        }
                        throw new Error(await getResponseError({
                            response,
                            reason: 'Error validating token',
                        }));
                    }
                    return token;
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
                getFetcher(loc) {
                    const fetcher = superGetFetcher(loc);
                    return async (input, init) => {
                        if (loc) {
                            await self.validateToken(await self.getToken(loc), loc);
                            // if (!loc.internetAccountPreAuthorization) {
                            //   debugger;
                            //   loc.internetAccountPreAuthorization = await self.getPreAuthorizationInformation(loc)
                            // }
                        }
                        return fetcher(input, init);
                    };
                },
            };
        });
    };

    const version = '0.0.1';

    class SolidAuthPlugin extends JBrowseExports["@jbrowse/core/Plugin"] {
        constructor() {
            super(...arguments);
            this.name = 'SolidAuthPlugin';
            this.version = version;
        }
        // install() registers types (views, tracks, adapters, renderers) before any session exists.
        install(pluginManager) {
            console.log('installing plugin');
            pluginManager.addInternetAccountType(() => new InternetAccountType({
                name: 'SolidOAuthInternetAccount',
                configSchema: SolidOAuthConfigSchema,
                stateModel: stateModelFactory(SolidOAuthConfigSchema)
            }));
        }
    }

    exports.default = SolidAuthPlugin;

    Object.defineProperty(exports, '__esModule', { value: true });

}));
//# sourceMappingURL=out.js.map
